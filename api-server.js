import { createServer as createHttpServer } from 'node:http';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import 'dotenv/config';
import {
  createPaymentOrder,
  getPaymentErrorResponse,
  verifyPayment,
} from './payment-service.js';

const app = express();
const projectDirectory = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === 'production' || process.argv.includes('--production');
const port = Number(process.env.PORT) || 6767;

app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));

app.get('/api/geo', (req, res) => {
  const countryCode = req.get('x-vercel-ip-country')?.trim().toUpperCase();
  res.set('Cache-Control', 'private, no-store');

  if (!countryCode || !/^[A-Z]{2}$/.test(countryCode)) {
    return res.status(503).json({ error: 'Could not determine visitor country.' });
  }

  return res.json({ countryCode });
});

app.post('/api/create-order', async (req, res) => {
  try {
    const order = await createPaymentOrder(req.body?.plan_id);
    return res.json(order);
  } catch (error) {
    const response = getPaymentErrorResponse(error, 'order creation');
    return res.status(response.statusCode).json({ error: response.message });
  }
});

app.post('/api/verify-payment', async (req, res) => {
  try {
    await verifyPayment(req.body);
    return res.json({ success: true });
  } catch (error) {
    const response = getPaymentErrorResponse(error, 'payment verification');
    return res.status(response.statusCode).json({ error: response.message });
  }
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found.' }));

const httpServer = createHttpServer(app);

if (isProduction) {
  const distributionDirectory = path.join(projectDirectory, 'dist');
  app.use(express.static(distributionDirectory));
  app.get('/{*path}', (_req, res) => res.sendFile(path.join(distributionDirectory, 'index.html')));
} else {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    configFile: path.join(projectDirectory, 'vite.config.ts'),
    server: { middlewareMode: true, hmr: { server: httpServer } },
    appType: 'custom',
  });
  app.use(vite.middlewares);
  app.use(async (req, res, next) => {
    try {
      const template = readFileSync(path.join(projectDirectory, 'index.html'), 'utf8');
      const html = await vite.transformIndexHtml(req.originalUrl, template);
      res.status(200).type('html').send(html);
    } catch (error) {
      vite.ssrFixStacktrace(error);
      next(error);
    }
  });
}

app.use((error, _req, res, _next) => {
  console.error('Request failed:', error instanceof Error ? error.message : 'Unknown error');
  if (res.headersSent) return;
  return res.status(error.status === 400 ? 400 : 500).json({ error: 'The request could not be processed.' });
});

httpServer.listen(port, '0.0.0.0', () => {
  console.log(`Meridin website and payment API listening on port ${port}`);
});
