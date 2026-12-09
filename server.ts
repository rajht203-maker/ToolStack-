import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { handleGeminiGenerate, handleHttpHeaders, handleSslCheck } from './server/apiHandlers.ts';

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });
  app.use(express.json({ limit: '1mb' }));

  // Health & API routes
  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      ok: true,
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/ads.txt', (_req, res) => {
    const candidates = [
      path.resolve(process.cwd(), 'dist', 'ads.txt'),
      path.resolve(process.cwd(), 'public', 'ads.txt'),
      path.resolve(process.cwd(), 'ads.txt'),
    ];
    const existing = candidates.find((filePath) => fs.existsSync(filePath));
    const body = existing
      ? fs.readFileSync(existing, 'utf-8')
      : 'google.com, pub-9951412841260181, DIRECT, f08c47fec0942fa0\n';
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.status(200).send(body);
  });

  app.post('/api/gemini/generate', handleGeminiGenerate);
  app.post('/api/tools/ssl-check', handleSslCheck);
  app.post('/api/tools/headers', handleHttpHeaders);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const distPrefix = distDir + path.sep;
    app.use(
      express.static(distDir, {
        extensions: ['html'],
        index: 'index.html',
      })
    );

    app.get('/{*splat}', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      const cleanPath = req.path.replace(/^\/+|\/+$/g, '');
      if (cleanPath) {
        const directHtml = path.resolve(distDir, `${cleanPath}.html`);
        if (directHtml.startsWith(distPrefix) && fs.existsSync(directHtml)) {
          res.sendFile(directHtml);
          return;
        }
        const nestedIndex = path.resolve(distDir, cleanPath, 'index.html');
        if (nestedIndex.startsWith(distPrefix) && fs.existsSync(nestedIndex)) {
          res.sendFile(nestedIndex);
          return;
        }
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Centralized Express error middleware (e.g., malformed JSON body or oversized payload)
  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (err?.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    if (err?.type === 'entity.too.large') {
      res.status(413).json({ error: 'Request payload exceeds the 1 MB limit.' });
      return;
    }
    console.error('Unhandled server error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  });

  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`ToolStack server listening on http://0.0.0.0:${port}`);
  });

  const shutdown = (signal: string) => {
    console.log(`Received ${signal}, closing HTTP server gracefully...`);
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 5000).unref();
  };

  process.once('SIGTERM', () => shutdown('SIGTERM'));
  process.once('SIGINT', () => shutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('Failed to start ToolStack server:', err);
  process.exit(1);
});
