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
  app.use(express.json({ limit: '1mb' }));

  // Health & API routes
  app.get('/api/health', (_req, res) => {
    res.status(200).json({ ok: true, timestamp: new Date().toISOString() });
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
        const directHtml = path.join(distDir, `${cleanPath}.html`);
        if (fs.existsSync(directHtml)) {
          res.sendFile(directHtml);
          return;
        }
        const nestedIndex = path.join(distDir, cleanPath, 'index.html');
        if (fs.existsSync(nestedIndex)) {
          res.sendFile(nestedIndex);
          return;
        }
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`ToolStack server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ToolStack server:', err);
  process.exit(1);
});
