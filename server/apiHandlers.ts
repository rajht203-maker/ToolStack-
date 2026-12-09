import type { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import dns from 'node:dns/promises';
import net from 'node:net';
import tls from 'node:tls';

const GEMINI_MODEL = 'gemini-4-hydrogen';

// Simple per-IP sliding window rate limiter with bounded memory pruning
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function pruneRateBuckets(now: number): void {
  for (const [key, entry] of rateBuckets.entries()) {
    if (now > entry.resetAt) {
      rateBuckets.delete(key);
    }
  }
}

setInterval(() => pruneRateBuckets(Date.now()), 5 * 60_000).unref();

function checkRateLimit(req: Request, maxRequests = 40, windowMs = 60_000): boolean {
  const forwarded = req.headers['x-forwarded-for'];
  const clientIp =
    (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : undefined) ||
    req.socket?.remoteAddress ||
    'unknown';
  const now = Date.now();
  if (rateBuckets.size > 1000) {
    pruneRateBuckets(now);
  }
  const bucket = rateBuckets.get(clientIp);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(clientIp, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) {
    return false;
  }
  bucket.count += 1;
  return true;
}

function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

function isPrivateOrReservedIp(ip: string): boolean {
  const clean = ip.trim().toLowerCase();
  if (net.isIPv4(clean)) return isPrivateOrReservedIpv4(clean);
  if (net.isIPv6(clean)) {
    if (
      clean === '::1' ||
      clean === '::' ||
      clean.startsWith('fc') ||
      clean.startsWith('fd') ||
      clean.startsWith('fe8') ||
      clean.startsWith('fe9') ||
      clean.startsWith('fea') ||
      clean.startsWith('feb')
    ) {
      return true;
    }
    if (clean.startsWith('::ffff:')) {
      return isPrivateOrReservedIpv4(clean.slice(7));
    }
    return false;
  }
  return true;
}

async function assertSafePublicHost(hostname: string): Promise<string> {
  const cleanHost = hostname.trim().toLowerCase().replace(/\.$/, '');
  if (
    !cleanHost ||
    cleanHost === 'localhost' ||
    cleanHost.endsWith('.localhost') ||
    cleanHost.endsWith('.local') ||
    cleanHost.endsWith('.internal') ||
    cleanHost.length > 253
  ) {
    throw new Error('Private, local, or invalid hostnames are not permitted.');
  }

  if (net.isIP(cleanHost)) {
    if (isPrivateOrReservedIp(cleanHost)) {
      throw new Error('Private or reserved IP addresses cannot be inspected.');
    }
    return cleanHost;
  }

  const records = await dns.lookup(cleanHost, { all: true });
  if (!records || records.length === 0) {
    throw new Error(`Could not resolve DNS address for ${cleanHost}.`);
  }
  for (const rec of records) {
    if (isPrivateOrReservedIp(rec.address)) {
      throw new Error('Resolved IP belongs to a private or reserved network.');
    }
  }
  return cleanHost;
}

export async function handleGeminiGenerate(req: Request, res: Response): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');
  if (!checkRateLimit(req, 30, 60_000)) {
    res.status(429).json({ error: 'Rate limit exceeded. Please wait a minute and try again.' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    res.status(503).json({
      error: 'Gemini AI backend is not configured. Set GEMINI_API_KEY in the server environment to enable live AI execution.',
    });
    return;
  }

  try {
    const body = (req.body || {}) as {
      action?: string;
      toolName?: string;
      prompt?: string;
      systemInstruction?: string;
      payload?: Record<string, unknown>;
    };

    const action = String(body.action || 'ai-tool').slice(0, 64);
    const toolName = String(body.toolName || 'ToolStack AI Utility').slice(0, 120);
    const userPrompt = String(body.prompt || '').trim();
    const systemInstruction = body.systemInstruction ? String(body.systemInstruction).slice(0, 4000) : undefined;

    if (!userPrompt || userPrompt.length > 16_000) {
      res.status(400).json({ error: 'Please provide a valid prompt between 1 and 16,000 characters.' });
      return;
    }

    let finalPrompt = userPrompt;
    let finalSystem = systemInstruction;

    if (action === 'prompt-builder') {
      const p = body.payload;
      finalSystem =
        systemInstruction ||
        'You are an expert prompt engineer. Produce a crisp, production-ready structured prompt with Role, Objective, Guardrails, Input Variables, and Output Format sections. Do not include filler.';
      if (p && Object.keys(p).length > 0) {
        finalPrompt = `Create a refined, high-precision LLM prompt for:
- Role: ${String(p.role || 'Specialist')}
- Task: ${userPrompt}
- Tone: ${String(p.tone || 'Technical & Rigorous')}
- Output Format: ${String(p.format || 'Markdown')}
- Constraints: ${String(p.constraints || 'None')}
- Variables: ${String(p.variables || 'None')}`;
      } else {
        finalPrompt = userPrompt;
      }
    } else if (action === 'system-prompt') {
      const p = body.payload;
      finalSystem =
        systemInstruction ||
        'You are an AI systems architect. Return a rigorous XML-wrapped <system_instructions> block tailored to the agent identity, domain, strictness level, and output schema.';
      if (p && Object.keys(p).length > 0) {
        finalPrompt = `Architect production <system_instructions> for:
- Identity: ${String(p.identity || 'AI Specialist')}
- Domain: ${String(p.domain || 'General Engineering')}
- Strictness: ${String(p.strictness || 'strict')}
- Output Rule: ${String(p.outputRule || 'Structured JSON')}
- Focus Context: ${userPrompt}`;
      } else {
        finalPrompt = userPrompt;
      }
    } else if (action === 'text-analysis') {
      finalSystem =
        'You are an editorial clarity and readability editor. Analyze the supplied text concisely for clarity, tone, passive voice, and concrete rewrite suggestions.';
      finalPrompt = `Provide a focused editorial & clarity critique (bullet points + one tightened rewrite example) for:\n\n${userPrompt}`;
    } else {
      finalSystem =
        finalSystem ||
        `You are executing the "${toolName}" utility inside ToolStack. Provide direct, accurate, structured output without conversational filler.`;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 18_000);

    let response;
    try {
      response = await Promise.race([
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: finalPrompt,
          config: {
            systemInstruction: finalSystem,
            abortSignal: controller.signal,
          },
        }),
        new Promise<never>((_, reject) => {
          controller.signal.addEventListener('abort', () => {
            reject(new Error('AI request timed out after 18 seconds. Please try a shorter prompt.'));
          });
        }),
      ]);
    } finally {
      clearTimeout(timeoutId);
    }

    const text = response.text?.trim();
    if (!text) {
      res.status(502).json({ error: 'Gemini returned an empty response. Please refine your prompt and try again.' });
      return;
    }

    res.status(200).json({
      result: text,
      model: GEMINI_MODEL,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to generate AI response.';
    console.error('Gemini API route error:', message);
    const statusCode = message.toLowerCase().includes('timed out') ? 504 : 502;
    res.status(statusCode).json({ error: message });
  }
}

export async function handleSslCheck(req: Request, res: Response): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');
  if (!checkRateLimit(req, 30, 60_000)) {
    res.status(429).json({ error: 'Rate limit exceeded. Please wait before running more SSL checks.' });
    return;
  }

  try {
    const body = (req.body || {}) as { domain?: string; port?: number | string };
    const rawDomain = String(body.domain || '')
      .trim()
      .replace(/^https?:\/\//i, '')
      .replace(/\/.*$/, '')
      .replace(/:\d+$/, '');
    const portNum = Number(body.port || 443);

    if (!rawDomain) {
      res.status(400).json({ error: 'Please provide a valid domain name (e.g. github.com).' });
      return;
    }
    if (!Number.isInteger(portNum) || portNum < 1 || portNum > 65535) {
      res.status(400).json({ error: 'Port must be an integer between 1 and 65535.' });
      return;
    }

    const safeHost = await assertSafePublicHost(rawDomain);

    const certInfo = await new Promise<{
      domain: string;
      port: number;
      valid: boolean;
      issuer: string;
      subject: string;
      issuedDate: string;
      expiryDate: string;
      daysRemaining: number;
      protocol: string;
      cipher: string;
      fingerprint256: string;
      san: string[];
    }>((resolve, reject) => {
      const socket = tls.connect(
        {
          host: safeHost,
          port: portNum,
          servername: net.isIP(safeHost) ? undefined : safeHost,
          rejectUnauthorized: false,
          timeout: 8000,
        },
        () => {
          try {
            const cert = socket.getPeerCertificate(false);
            if (!cert || Object.keys(cert).length === 0) {
              socket.destroy();
              reject(new Error('No peer TLS certificate was returned by the host.'));
              return;
            }

            const validFrom = cert.valid_from ? new Date(cert.valid_from) : new Date();
            const validTo = cert.valid_to ? new Date(cert.valid_to) : new Date();
            const daysRemaining = Math.ceil((validTo.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
            const cipher = socket.getCipher();
            const protocol = socket.getProtocol() || 'TLS';
            const issuerObj = cert.issuer || {};
            const issuerName =
              [issuerObj.O, issuerObj.CN]
                .flatMap((v) => (Array.isArray(v) ? v : [v]))
                .filter(Boolean)
                .join(' — ') || 'Unknown Certificate Authority';
            const subjectObj = cert.subject || {};
            const rawCn = Array.isArray(subjectObj.CN) ? subjectObj.CN[0] : subjectObj.CN;
            const subjectName = typeof rawCn === 'string' && rawCn.trim() ? rawCn : safeHost;
            const sanRaw = typeof cert.subjectaltname === 'string' ? cert.subjectaltname : '';
            const san = sanRaw
              .split(',')
              .map((entry) => entry.replace(/^\s*DNS:/i, '').trim())
              .filter(Boolean);

            const result = {
              domain: safeHost,
              port: portNum,
              valid: Boolean(socket.authorized) && daysRemaining > 0,
              issuer: issuerName,
              subject: subjectName,
              issuedDate: Number.isNaN(validFrom.getTime()) ? 'Unknown' : validFrom.toISOString().slice(0, 10),
              expiryDate: Number.isNaN(validTo.getTime()) ? 'Unknown' : validTo.toISOString().slice(0, 10),
              daysRemaining,
              protocol: cipher?.name ? `${protocol} / ${cipher.name}` : protocol,
              cipher: cipher?.standardName || cipher?.name || 'Unknown',
              fingerprint256: cert.fingerprint256 || '',
              san: san.length > 0 ? san : [safeHost],
            };
            socket.end();
            resolve(result);
          } catch (innerErr) {
            socket.destroy();
            reject(innerErr);
          }
        }
      );

      socket.setTimeout(8000, () => {
        socket.destroy();
        reject(new Error(`TLS handshake to ${safeHost}:${portNum} timed out.`));
      });

      socket.on('error', (socketErr) => {
        socket.destroy();
        reject(socketErr);
      });
    });

    res.status(200).json(certInfo);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to inspect SSL certificate.';
    res.status(400).json({ error: message });
  }
}

export async function handleHttpHeaders(req: Request, res: Response): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');
  if (!checkRateLimit(req, 30, 60_000)) {
    res.status(429).json({ error: 'Rate limit exceeded. Please wait before running more header audits.' });
    return;
  }

  try {
    const body = (req.body || {}) as { url?: string };
    const rawUrl = String(body.url || '').trim();
    if (!rawUrl) {
      res.status(400).json({ error: 'Please enter a valid HTTP or HTTPS URL.' });
      return;
    }

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      res.status(400).json({ error: 'Invalid URL format. Include https:// or http://.' });
      return;
    }

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      res.status(400).json({ error: 'Only HTTP and HTTPS protocols are permitted.' });
      return;
    }

    await assertSafePublicHost(parsed.hostname);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    try {
      let response = await fetch(parsed.toString(), {
        method: 'HEAD',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'ToolStack-Header-Inspector/1.0',
        },
      });

      if (response.status === 405 || response.status === 501) {
        response = await fetch(parsed.toString(), {
          method: 'GET',
          redirect: 'manual',
          signal: controller.signal,
          headers: {
            'User-Agent': 'ToolStack-Header-Inspector/1.0',
          },
        });
      }

      const headers: Record<string, string> = {};
      response.headers.forEach((value, key) => {
        headers[key] = value;
      });

      res.status(200).json({
        url: parsed.toString(),
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    } finally {
      clearTimeout(timer);
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unable to fetch remote HTTP headers.';
    res.status(400).json({ error: message });
  }
}
