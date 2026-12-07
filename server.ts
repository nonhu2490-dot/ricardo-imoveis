import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import authLoginHandler from './api/auth/login.js';
import authVerifyHandler from './api/auth/verify.js';
import imoveisHandler from './api/imoveis.js';
import empreendimentosHandler from './api/empreendimentos.js';
import configuracaoHandler from './api/configuracao.js';
import uploadHandler from './api/upload.js';
import blobHandler from './api/blob.js';
import leadsHandler from './api/leads.js';
import analyticsHandler from './api/analytics.js';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  // Raw body for /api/upload before JSON parser
  app.use('/api/upload', express.raw({ type: '*/*', limit: '125mb' }));
  app.use(express.json({ limit: '10mb' }));

  // Serve local uploaded media when running without BLOB_READ_WRITE_TOKEN
  const uploadsDir = path.resolve(process.cwd(), 'data', 'uploads');
  app.get('/api/uploads/:filename', (req, res) => {
    const filename = path.basename(String(req.params.filename || ''));
    const filePath = path.resolve(uploadsDir, filename);
    if (!filePath.startsWith(uploadsDir + path.sep) || !fs.existsSync(filePath)) {
      return res.status(404).end();
    }
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.sendFile(filePath);
  });

  // Mount API routes matching Vercel serverless functions
  app.all('/api/auth/login', (req, res) => authLoginHandler(req, res));
  app.all('/api/auth/verify', (req, res) => authVerifyHandler(req, res));
  app.all('/api/imoveis', (req, res) => imoveisHandler(req, res));
  app.all('/api/empreendimentos', (req, res) => empreendimentosHandler(req, res));
  app.all('/api/configuracao', (req, res) => configuracaoHandler(req, res));
  app.all('/api/upload', (req, res) => uploadHandler(req, res));
  app.all('/api/blob', (req, res) => blobHandler(req, res));
  app.all('/api/leads', (req, res) => leadsHandler(req, res));
  app.all('/api/analytics', (req, res) => analyticsHandler(req, res));

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
