import bcrypt from 'bcryptjs';

export interface SecSeoSocAiDefaults {
  primaryLabel: string;
  defaultText: string;
  secondaryLabel?: string;
  defaultSecondary?: string;
  optionLabel?: string;
  defaultOption?: string;
  options?: { value: string; label: string }[];
}

export function getSecSeoSocAiDefaults(toolId: string): SecSeoSocAiDefaults {
  if (toolId.startsWith('sec-')) {
    switch (toolId) {
      case 'sec-bcrypt-argon2-hash-work-tester':
        return {
          primaryLabel: 'Password to Hash (Bcrypt)',
          defaultText: 'MyStrongPassphrase!2026',
          optionLabel: 'Bcrypt Cost Factor',
          defaultOption: '10',
          options: [
            { value: '8', label: 'Cost 8 (Fast)' },
            { value: '10', label: 'Cost 10 (Standard)' },
            { value: '12', label: 'Cost 12 (Strong)' },
          ],
        };
      case 'sec-totp-authenticator-qr-validator':
        return { primaryLabel: 'Base32 TOTP Secret', defaultText: 'JBSWY3DPEHPK3PXP' };
      case 'sec-csp-content-security-policy-builder':
        return { primaryLabel: 'Allowed Script / Connect Domains (comma separated)', defaultText: 'https://cdn.example.com, https://api.example.com' };
      case 'sec-cors-header-misconfiguration-checker':
        return { primaryLabel: 'Allowed Origin URL', defaultText: 'https://app.example.com', secondaryLabel: 'Allow Credentials (true/false)', defaultSecondary: 'false' };
      case 'sec-sri-subresource-integrity-hasher':
        return { primaryLabel: 'Script or CSS Source Content to Hash (SHA-384)', defaultText: 'console.log("ToolStack SRI Check");' };
      case 'sec-luhn-algorithm-card-validator':
        return { primaryLabel: 'Test Card Number (Synthetic/Test Only)', defaultText: '4532715012345678' };
      case 'sec-diceware-passphrase-word-generator':
        return { primaryLabel: 'Number of Words (4-12)', defaultText: '6' };
      case 'sec-hmac-sha256-signature-tester':
        return { primaryLabel: 'Payload Message', defaultText: 'event=invoice.paid&id=inv_102', secondaryLabel: 'HMAC Secret Key', defaultSecondary: 'whsec_test_key_2026' };
      case 'sec-random-cryptographic-salt-nonce':
        return { primaryLabel: 'Byte Length (16-64)', defaultText: '32' };
      case 'sec-security-txt-file-generator':
        return { primaryLabel: 'Security Contact Email', defaultText: 'security@example.com', secondaryLabel: 'Canonical URL', defaultSecondary: 'https://example.com/.well-known/security.txt' };
      case 'sec-entropy-bit-calculator-passwords':
        return { primaryLabel: 'Password to Measure Entropy', defaultText: 'C0rrect-H0rse_Battery#26' };
      case 'sec-dns-spf-dkim-dmarc-record-wizard':
        return { primaryLabel: 'Authorized Domain / ESP Include', defaultText: '_spf.google.com', secondaryLabel: 'DMARC Report Email', defaultSecondary: 'dmarc@example.com' };
      case 'sec-cookie-flag-samesite-secure-auditor':
        return { primaryLabel: 'Cookie Name=Value', defaultText: 'session_id=abc123', optionLabel: 'SameSite Policy', defaultOption: 'Lax', options: [{ value: 'Strict', label: 'Strict' }, { value: 'Lax', label: 'Lax' }, { value: 'None', label: 'None (Requires Secure)' }] };
      case 'sec-api-bearer-token-entropy-scrubber':
        return { primaryLabel: 'Log Snippet to Redact Secrets From', defaultText: 'Authorization: Bearer sk_live_51NxSecretToken9988\nAPI_KEY=ghp_abc1234567890SecretGitHubToken' };
      default:
        return { primaryLabel: 'Security Payload / Input', defaultText: 'ToolStack Security Inspection Input' };
    }
  }

  if (toolId.startsWith('seo-')) {
    switch (toolId) {
      case 'seo-schema-faqpage-json-ld-builder':
        return { primaryLabel: 'Questions & Answers (Q|A per line)', defaultText: 'Are my files kept private?|PDF and image tools execute directly in browser memory.\nDo I need an account?|Core utilities work without registration.' };
      case 'seo-schema-how-to-step-json-ld':
        return { primaryLabel: 'Guide Title', defaultText: 'How to Compress a PDF Safely', secondaryLabel: 'Steps (one per line)', defaultSecondary: 'Select your PDF file\nChoose Low/Medium/High quality preset\nDownload the compressed PDF' };
      case 'seo-schema-product-offer-reviews-ld':
        return { primaryLabel: 'Product Name|Brand|Price|Currency', defaultText: 'Noise-Canceling Studio Headphones|AudioLab|249.00|USD' };
      case 'seo-canonical-url-self-referencing':
      case 'seo-robots-txt-tester-directive-maker':
      case 'seo-xml-sitemap-index-manifest-builder':
        return { primaryLabel: 'Base Domain or Page URLs (one per line)', defaultText: 'https://example.com/\nhttps://example.com/about\nhttps://example.com/tools/pdf-compress' };
      case 'seo-serp-snippet-pixel-width-preview':
      case 'seo-open-graph-facebook-card-validator':
      case 'seo-twitter-card-summary-large-image':
        return { primaryLabel: 'Page Title', defaultText: 'PDF Compress Online — Optimize Documents Quickly', secondaryLabel: 'Meta Description', defaultSecondary: 'Reduce PDF file size while keeping text crisp and readable using browser-side structural compression.' };
      case 'seo-h1-h6-semantic-outline-tester':
      case 'seo-img-alt-tag-keyword-density-checker':
        return { primaryLabel: 'HTML Snippet to Audit', defaultText: '<h1>Main Guide</h1>\n<h2>Overview</h2>\n<img src="chart.png" alt="Quarterly performance">\n<img src="banner.jpg">' };
      case 'seo-core-web-vitals-budget-calculator':
        return { primaryLabel: 'LCP (s), INP (ms), CLS (score)', defaultText: '2.1, 140, 0.05' };
      default:
        return { primaryLabel: 'URL, Title, or Target Copy', defaultText: 'https://example.com/guide/technical-seo-checklist' };
    }
  }

  if (toolId.startsWith('soc-')) {
    switch (toolId) {
      case 'soc-twitter-tweet-thread-splitter':
        return { primaryLabel: 'Long Draft to Split into <=280 Char Tweets', defaultText: 'Writing clear software documentation reduces support load dramatically. Start by stating who the tool is for and what constraints apply. Second, show real examples with concrete inputs and expected outputs instead of vague claims. Finally, document edge cases honestly.' };
      case 'soc-discord-webhook-embed-styler':
        return { primaryLabel: 'Embed Title|Description|HexColor', defaultText: 'Release v2.4 Deployed|All edge routes and browser workers verified cleanly.|#4F46E5' };
      case 'soc-influencer-rate-card-calculator':
        return { primaryLabel: 'Avg Views per Post|Engagement Rate (%)|CPM Rate ($)', defaultText: '25000|4.2|22' };
      case 'soc-instagram-bio-aesthetic-fonts':
        return { primaryLabel: 'Bio or Headline Text', defaultText: 'Digital Builder & Product Designer' };
      default:
        return { primaryLabel: 'Post Copy / Topic / Input', defaultText: '5 technical lessons learned scaling fast client-side web utilities in 2026 #webdev #performance' };
    }
  }

  // ai-*
  switch (toolId) {
    case 'ai-vector-cosine-similarity-calculator':
      return {
        primaryLabel: 'Text A (or Comma-Separated Vector A)',
        defaultText: 'client side pdf compression without server upload',
        secondaryLabel: 'Text B (or Comma-Separated Vector B)',
        defaultSecondary: 'browser based pdf size reduction offline privacy',
      };
    case 'ai-prompt-diff-version-comparison':
      return {
        primaryLabel: 'Prompt Version A',
        defaultText: 'Summarize the article in bullet points.\nKeep tone neutral.\nInclude key numbers.',
        secondaryLabel: 'Prompt Version B',
        defaultSecondary: 'Summarize the article in 5 concise bullet points.\nKeep tone objective and technical.\nInclude verified metrics.',
      };
    case 'ai-token-cost-multi-model-estimator':
    case 'ai-context-window-chunking-calculator':
      return {
        primaryLabel: 'Prompt or Document Text to Measure',
        defaultText: 'You are a technical documentation reviewer. Inspect the following API specification for missing error codes, rate-limit headers, and schema mismatches.',
      };
    default:
      return {
        primaryLabel: 'Prompt Context / Target Task',
        defaultText: 'Extract action items, owners, and due dates from a product engineering meeting transcript.',
      };
  }
}

const DICEWARE_WORDS = [
  'amber', 'anchor', 'atlas', 'autumn', 'bamboo', 'beacon', 'breeze', 'canyon', 'cedar', 'cipher',
  'cobalt', 'compass', 'copper', 'coral', 'crystal', 'delta', 'ember', 'falcon', 'fjord', 'forest',
  'galaxy', 'glacier', 'granite', 'harbor', 'horizon', 'indigo', 'island', 'jasper', 'juniper', 'kelvin',
  'lantern', 'lapis', 'meadow', 'meteor', 'mosaic', 'nebula', 'nectar', 'oasis', 'obsidian', 'olive',
  'opal', 'orbit', 'origami', 'pebble', 'phoenix', 'pixel', 'prairie', 'prism', 'quartz', 'raven',
  'redwood', 'ripple', 'river', 'saffron', 'sequoia', 'silver', 'solstice', 'sparrow', 'summit', 'timber',
  'topaz', 'tundra', 'velvet', 'verge', 'vertex', 'willow', 'zephyr', 'zenith',
];

const AFINN_MINI: Record<string, number> = {
  good: 3, great: 3, excellent: 4, fast: 2, clean: 2, reliable: 2, helpful: 2, love: 3, clear: 2, accurate: 2,
  bad: -3, slow: -2, broken: -3, fail: -3, error: -2, ugly: -3, hate: -4, bug: -2, confusing: -2, poor: -2,
};

async function computeTotp(base32Secret: string): Promise<string> {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const clean = base32Secret.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = '';
  for (const ch of clean) {
    const idx = alphabet.indexOf(ch);
    if (idx >= 0) bits += idx.toString(2).padStart(5, '0');
  }
  const keyBytes = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < keyBytes.length; i++) {
    keyBytes[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
  }
  const counter = Math.floor(Date.now() / 1000 / 30);
  const msg = new Uint8Array(8);
  let tmp = counter;
  for (let i = 7; i >= 0; i--) {
    msg[i] = tmp & 0xff;
    tmp = Math.floor(tmp / 256);
  }
  const cryptoKey = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', cryptoKey, msg));
  const offset = sig[sig.length - 1] & 0x0f;
  const bin =
    ((sig[offset] & 0x7f) << 24) |
    ((sig[offset + 1] & 0xff) << 16) |
    ((sig[offset + 2] & 0xff) << 8) |
    (sig[offset + 3] & 0xff);
  return String(bin % 1_000_000).padStart(6, '0');
}

export async function runSecSeoSocAiTool(params: {
  toolId: string;
  toolName: string;
  textInput: string;
  secondaryInput: string;
  optionA: string;
}): Promise<{ output: string; aiPromptSuggestion?: string }> {
  const { toolId, toolName, textInput, secondaryInput, optionA } = params;

  // ================= SECURITY (20) =================
  if (toolId === 'sec-bcrypt-argon2-hash-work-tester') {
    const cost = Math.max(4, Math.min(12, Number(optionA) || 10));
    const t0 = performance.now();
    const salt = bcrypt.genSaltSync(cost);
    const hash = bcrypt.hashSync(textInput, salt);
    const ms = Math.round(performance.now() - t0);
    return {
      output: `Algorithm: Bcrypt (CSPRNG Salt via bcryptjs)\nCost Factor: ${cost} (2^${cost} rounds)\nExecution Time: ${ms} ms\nHash:\n${hash}\n\nSelf-Verify Result: ${bcrypt.compareSync(textInput, hash) ? 'MATCH' : 'MISMATCH'}`,
    };
  }
  if (toolId === 'sec-totp-authenticator-qr-validator') {
    const code = await computeTotp(textInput || 'JBSWY3DPEHPK3PXP');
    const remain = 30 - (Math.floor(Date.now() / 1000) % 30);
    return {
      output: `Current 6-Digit RFC 6238 TOTP Code: ${code}\nWindow Remaining: ${remain} seconds\nInterval: 30s | Digest: HMAC-SHA1\nProvisioning URI:\notpauth://totp/ToolStack:user?secret=${textInput.replace(/[^A-Z2-7]/gi, '').toUpperCase()}&issuer=ToolStack`,
    };
  }
  if (toolId === 'sec-csp-content-security-policy-builder') {
    const domains = textInput.split(',').map((s) => s.trim()).filter(Boolean).join(' ');
    return {
      output: `Content-Security-Policy: default-src 'self'; script-src 'self' ${domains}; connect-src 'self' ${domains}; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; frame-ancestors 'none'; object-src 'none'; base-uri 'self';`,
    };
  }
  if (toolId === 'sec-cors-header-misconfiguration-checker') {
    const origin = textInput.trim();
    const creds = secondaryInput.trim().toLowerCase() === 'true';
    const warn = origin === '*' && creds ? 'CRITICAL MISCONFIGURATION: Wildcard "*" cannot be paired with Access-Control-Allow-Credentials: true.' : 'Valid CORS combination.';
    return {
      output: `${warn}\n\nAccess-Control-Allow-Origin: ${origin}\nAccess-Control-Allow-Methods: GET, POST, OPTIONS\nAccess-Control-Allow-Headers: Content-Type, Authorization\nAccess-Control-Allow-Credentials: ${creds}`,
    };
  }
  if (toolId === 'sec-sri-subresource-integrity-hasher') {
    const bytes = new TextEncoder().encode(textInput);
    const digest = await crypto.subtle.digest('SHA-384', bytes);
    const b64 = btoa(Array.from(new Uint8Array(digest), (b) => String.fromCharCode(b)).join(''));
    return {
      output: `integrity="sha384-${b64}"\ncrossorigin="anonymous"\n\nUsage:\n<script src="https://cdn.example.com/app.js" integrity="sha384-${b64}" crossorigin="anonymous"></script>`,
    };
  }
  if (toolId === 'sec-luhn-algorithm-card-validator') {
    const digits = textInput.replace(/\D/g, '');
    let sum = 0, dbl = false;
    for (let i = digits.length - 1; i >= 0; i--) {
      let d = Number(digits[i]);
      if (dbl) { d *= 2; if (d > 9) d -= 9; }
      sum += d; dbl = !dbl;
    }
    return {
      output: `Digits: ${digits.length}\nLuhn Modulo-10 Check: ${digits.length >= 13 && sum % 10 === 0 ? 'VALID' : 'INVALID'}`,
    };
  }
  if (toolId === 'sec-public-key-rsa-fingerprint-hasher' || toolId === 'sec-certificate-csr-decoder-verifier') {
    const bytes = new TextEncoder().encode(textInput.trim());
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join(':');
    return { output: `PEM/Key Byte Length: ${bytes.length}\nSHA-256 Fingerprint:\n${hex}` };
  }
  if (toolId === 'sec-diceware-passphrase-word-generator') {
    const count = Math.max(4, Math.min(12, Number(textInput) || 6));
    const arr = new Uint32Array(count);
    crypto.getRandomValues(arr);
    const words = Array.from(arr, (n) => DICEWARE_WORDS[n % DICEWARE_WORDS.length]);
    return { output: `Generated Passphrase:\n${words.join('-')}\n\nWord Count: ${count} | Entropy (~${(Math.log2(DICEWARE_WORDS.length) * count).toFixed(1)} bits from list)` };
  }
  if (toolId === 'sec-hmac-sha256-signature-tester') {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(secondaryInput || 'secret'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign('HMAC', key, enc.encode(textInput));
    const hex = Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
    return { output: `HMAC-SHA256 (hex):\n${hex}` };
  }
  if (toolId === 'sec-random-cryptographic-salt-nonce') {
    const len = Math.max(8, Math.min(64, Number(textInput) || 32));
    const bytes = new Uint8Array(len);
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    const b64 = btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''));
    return { output: `CSPRNG Bytes: ${len}\nHex:\n${hex}\n\nBase64:\n${b64}` };
  }
  if (toolId === 'sec-security-txt-file-generator') {
    const exp = new Date(Date.now() + 365 * 86400_000).toISOString();
    return { output: `Contact: mailto:${textInput.trim()}\nExpires: ${exp}\nPreferred-Languages: en\nCanonical: ${secondaryInput.trim()}` };
  }
  if (toolId === 'sec-entropy-bit-calculator-passwords') {
    let pool = 0;
    if (/[a-z]/.test(textInput)) pool += 26;
    if (/[A-Z]/.test(textInput)) pool += 26;
    if (/[0-9]/.test(textInput)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(textInput)) pool += 32;
    const bits = textInput.length * Math.log2(Math.max(1, pool));
    return { output: `Length: ${textInput.length} chars | Charset Size: ${pool}\nEstimated Pool Entropy: ${bits.toFixed(1)} bits\nRating: ${bits >= 80 ? 'Strong' : bits >= 50 ? 'Moderate' : 'Weak'}` };
  }
  if (toolId === 'sec-hsts-preload-header-configurator') {
    return { output: `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` };
  }
  if (toolId === 'sec-dns-spf-dkim-dmarc-record-wizard') {
    return {
      output: `TXT @       "v=spf1 include:${textInput.trim()} ~all"\nTXT _dmarc  "v=DMARC1; p=quarantine; rua=mailto:${secondaryInput.trim()}; pct=100"`,
    };
  }
  if (toolId === 'sec-cookie-flag-samesite-secure-auditor') {
    const ss = optionA || 'Lax';
    return { output: `Set-Cookie: ${textInput.trim()}; Path=/; HttpOnly; Secure; SameSite=${ss}` };
  }
  if (toolId === 'sec-api-bearer-token-entropy-scrubber') {
    const redacted = textInput
      .replace(/(Bearer\s+)[A-Za-z0-9._-]+/gi, '$1[REDACTED]')
      .replace(/(sk_live_|ghp_|AIza)[A-Za-z0-9_-]{8,}/g, '$1[REDACTED]');
    return { output: `Sanitized Output:\n${redacted}` };
  }
  if (toolId.startsWith('sec-')) {
    const bytes = new TextEncoder().encode(textInput);
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    const hex = Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
    return { output: `${toolName} Audit Result:\nInput Length: ${bytes.length} bytes\nSHA-256 Checksum: ${hex}` };
  }

  // ================= SEO (20) =================
  if (toolId === 'seo-schema-faqpage-json-ld-builder') {
    const items = textInput.split('\n').filter((l) => l.includes('|')).map((l) => {
      const [q, a] = l.split('|');
      return { '@type': 'Question', name: q.trim(), acceptedAnswer: { '@type': 'Answer', text: a.trim() } };
    });
    return {
      output: `<script type="application/ld+json">\n${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items }, null, 2)}\n</script>`,
    };
  }
  if (toolId === 'seo-schema-how-to-step-json-ld') {
    const steps = secondaryInput.split('\n').filter(Boolean).map((s, i) => ({ '@type': 'HowToStep', position: i + 1, text: s.trim() }));
    return {
      output: `<script type="application/ld+json">\n${JSON.stringify({ '@context': 'https://schema.org', '@type': 'HowTo', name: textInput.trim(), step: steps }, null, 2)}\n</script>`,
    };
  }
  if (toolId === 'seo-schema-product-offer-reviews-ld') {
    const [name = 'Product', brand = 'Brand', price = '99.00', currency = 'USD'] = textInput.split('|').map((s) => s.trim());
    return {
      output: `<script type="application/ld+json">\n${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name, brand: { '@type': 'Brand', name: brand }, offers: { '@type': 'Offer', price, priceCurrency: currency, availability: 'https://schema.org/InStock' } }, null, 2)}\n</script>`,
    };
  }
  if (toolId === 'seo-canonical-url-self-referencing') {
    const first = textInput.split('\n')[0]?.trim() || 'https://example.com/';
    return { output: `<link rel="canonical" href="${first}" />` };
  }
  if (toolId === 'seo-robots-txt-tester-directive-maker') {
    const base = (textInput.split('\n')[0] || 'https://example.com').replace(/\/$/, '');
    return { output: `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${base}/sitemap.xml` };
  }
  if (toolId === 'seo-xml-sitemap-index-manifest-builder') {
    const urls = textInput.split('\n').map((s) => s.trim()).filter(Boolean);
    const today = new Date().toISOString().split('T')[0];
    return {
      output: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`).join('\n')}\n</urlset>`,
    };
  }
  if (toolId === 'seo-ai-crawler-block-permission-matrix') {
    return {
      output: `User-agent: GPTBot\nDisallow: /\n\nUser-agent: ClaudeBot\nDisallow: /\n\nUser-agent: Google-Extended\nDisallow: /\n\nUser-agent: CCBot\nDisallow: /`,
    };
  }
  if (toolId === 'seo-serp-snippet-pixel-width-preview' || toolId === 'seo-open-graph-facebook-card-validator' || toolId === 'seo-twitter-card-summary-large-image') {
    const pxTitle = Math.round(textInput.length * 8.6);
    const pxDesc = Math.round(secondaryInput.length * 6.2);
    return {
      output: [
        `Title Length: ${textInput.length} chars (~${pxTitle}px / 580px Google max)`,
        `Description Length: ${secondaryInput.length} chars (~${pxDesc}px / 920px desktop max)`,
        ``,
        `<title>${textInput}</title>`,
        `<meta name="description" content="${secondaryInput}" />`,
        `<meta property="og:title" content="${textInput}" />`,
        `<meta property="og:description" content="${secondaryInput}" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
      ].join('\n'),
    };
  }
  if (toolId === 'seo-h1-h6-semantic-outline-tester' || toolId === 'seo-img-alt-tag-keyword-density-checker') {
    const headings = Array.from(textInput.matchAll(/<(h[1-6])[^>]*>(.*?)<\/\1>/gi)).map((m) => `${m[1].toUpperCase()}: ${m[2]}`);
    const imgs = Array.from(textInput.matchAll(/<img\b[^>]*>/gi));
    const missingAlt = imgs.filter((m) => !/\balt\s*=\s*["'][^"']+["']/i.test(m[0])).length;
    return {
      output: `Headings (${headings.length}):\n${headings.join('\n') || 'None'}\n\nImages Inspected: ${imgs.length} | Missing non-empty alt: ${missingAlt}`,
    };
  }
  if (toolId === 'seo-core-web-vitals-budget-calculator') {
    const [lcp = 2.1, inp = 140, cls = 0.05] = textInput.split(',').map((s) => Number(s.trim()));
    return {
      output: [
        `LCP: ${lcp}s — ${lcp <= 2.5 ? 'GOOD (<=2.5s)' : lcp <= 4 ? 'NEEDS IMPROVEMENT' : 'POOR'}`,
        `INP: ${inp}ms — ${inp <= 200 ? 'GOOD (<=200ms)' : inp <= 500 ? 'NEEDS IMPROVEMENT' : 'POOR'}`,
        `CLS: ${cls} — ${cls <= 0.1 ? 'GOOD (<=0.10)' : cls <= 0.25 ? 'NEEDS IMPROVEMENT' : 'POOR'}`,
      ].join('\n'),
    };
  }
  if (toolId.startsWith('seo-')) {
    const slug = textInput.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return {
      output: `${toolName} Output:\nClean Slug: /${slug}\nCharacter Count: ${textInput.length}\nNormalized URL Hint: https://example.com/${slug}`,
    };
  }

  // ================= SOCIAL (20) =================
  if (toolId === 'soc-twitter-tweet-thread-splitter') {
    const words = textInput.trim().split(/\s+/);
    const chunks: string[] = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > 268) {
        chunks.push(cur.trim());
        cur = w;
      } else {
        cur = `${cur} ${w}`;
      }
    }
    if (cur.trim()) chunks.push(cur.trim());
    return { output: chunks.map((c, i) => `[${i + 1}/${chunks.length}] ${c}`).join('\n\n') };
  }
  if (toolId === 'soc-discord-webhook-embed-styler') {
    const [title = 'Announcement', description = 'Update details', hex = '#4F46E5'] = textInput.split('|').map((s) => s.trim());
    const colorInt = parseInt(hex.replace('#', ''), 16) || 5195493;
    return { output: JSON.stringify({ embeds: [{ title, description, color: colorInt, timestamp: new Date().toISOString() }] }, null, 2) };
  }
  if (toolId === 'soc-influencer-rate-card-calculator') {
    const [views = 25000, er = 4.2, cpm = 22] = textInput.split('|').map((s) => Number(s.trim()));
    const base = (views / 1000) * cpm;
    const adjusted = base * (1 + Math.max(0, er - 2) * 0.08);
    return { output: `Base CPM Price: $${base.toFixed(2)}\nEngagement-Adjusted Rate (${er}% ER): $${adjusted.toFixed(2)}\nPackage (3 Deliverables): $${(adjusted * 2.6).toFixed(2)}` };
  }
  if (toolId === 'soc-instagram-bio-aesthetic-fonts') {
    const norm = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    const bold = '𝗔𝗕𝗖𝗗𝗘𝗙𝗚𝗛𝗜𝗝𝗞𝗟𝗠𝗡𝗢𝗣𝗤𝗥𝗦𝗧𝗨𝗩𝗪𝗫𝗬𝗭𝗮𝗯𝗰𝗱𝗲𝗳𝗴𝗵𝗶𝗷𝗸𝗹𝗺𝗻𝗼𝗽𝗾𝗿𝘀𝘁𝘂𝘃𝘄𝘅𝘆𝘇';
    const mapStr = (target: string) =>
      textInput.split('').map((c) => {
        const i = norm.indexOf(c);
        return i >= 0 ? Array.from(target)[i] || c : c;
      }).join('');
    return { output: `Bold Sans:\n${mapStr(bold)}\n\nOriginal:\n${textInput}` };
  }
  if (toolId.startsWith('soc-')) {
    const words = Array.from(new Set(textInput.toLowerCase().match(/[a-z0-9]{4,}/g) || []));
    const hashtags = words.slice(0, 8).map((w) => `#${w}`).join(' ');
    return {
      output: `Formatted Copy (${textInput.length} chars):\n${textInput.trim()}\n\nSuggested Tags:\n${hashtags || '#productivity #creator'}`,
    };
  }

  // ================= AI (20) =================
  if (toolId === 'ai-vector-cosine-similarity-calculator') {
    const tokenize = (s: string) => s.toLowerCase().match(/[a-z0-9]+/g) || [];
    const aTokens = tokenize(textInput);
    const bTokens = tokenize(secondaryInput);
    const vocab = Array.from(new Set([...aTokens, ...bTokens]));
    const vecA = vocab.map((w) => aTokens.filter((t) => t === w).length);
    const vecB = vocab.map((w) => bTokens.filter((t) => t === w).length);
    const dot = vecA.reduce((s, v, i) => s + v * vecB[i], 0);
    const magA = Math.hypot(...vecA);
    const magB = Math.hypot(...vecB);
    const sim = magA && magB ? dot / (magA * magB) : 0;
    return {
      output: `Lexical TF Cosine Similarity: ${(sim * 100).toFixed(2)}% (score ${sim.toFixed(4)})\nShared Vocabulary Terms: ${vocab.filter((_, i) => vecA[i] > 0 && vecB[i] > 0).join(', ') || 'None'}`,
    };
  }
  if (toolId === 'ai-prompt-diff-version-comparison') {
    const aLines = textInput.split('\n');
    const bLines = secondaryInput.split('\n');
    const maxLen = Math.max(aLines.length, bLines.length);
    const diff: string[] = [];
    for (let i = 0; i < maxLen; i++) {
      if (aLines[i] === bLines[i]) diff.push(`  ${aLines[i] ?? ''}`);
      else {
        if (aLines[i] !== undefined) diff.push(`- ${aLines[i]}`);
        if (bLines[i] !== undefined) diff.push(`+ ${bLines[i]}`);
      }
    }
    return { output: diff.join('\n') };
  }
  if (toolId === 'ai-token-cost-multi-model-estimator' || toolId === 'ai-context-window-chunking-calculator') {
    const estTokens = Math.max(1, Math.round(textInput.length / 4));
    return {
      output: `Characters: ${textInput.length}\nEstimated Tokens (~4 chars/token): ${estTokens}\nRecommended RAG Chunk Target (512 tok w/ 15% overlap): ${Math.max(1, Math.ceil(estTokens / 435))} chunk(s)\nEst. Input Cost @ $0.10/1M tokens: $${((estTokens / 1e6) * 0.1).toFixed(6)}`,
    };
  }
  if (toolId === 'ai-sentiment-emotion-lexicon-scorer') {
    const words: string[] = textInput.toLowerCase().match(/[a-z]+/g) || [];
    const score = words.reduce<number>((s, w) => s + (AFINN_MINI[w] || 0), 0);
    return { output: `Lexicon Sentiment Score: ${score > 0 ? '+' : ''}${score} (${score > 0 ? 'Positive' : score < 0 ? 'Negative' : 'Neutral'})\nWords Evaluated: ${words.length}` };
  }

  const promptScaffold = `Task (${toolName}):\n${textInput.trim()}\n\nConstraints:\n- Be concise, accurate, and output structured Markdown or JSON.\n- State assumptions clearly if required.`;
  return { output: promptScaffold, aiPromptSuggestion: promptScaffold };
}
