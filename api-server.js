import crypto from 'node:crypto';
import { createServer as createHttpServer } from 'node:http';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import Razorpay from 'razorpay';
import 'dotenv/config';

const app = express();
const projectDirectory = path.dirname(fileURLToPath(import.meta.url));
const paymentCatalog = JSON.parse(readFileSync(new URL('./payment-catalog.json', import.meta.url), 'utf8'));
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

let razorpay;
const getRazorpay = () => {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) {
    throw new Error('Razorpay is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.');
  }

  razorpay ??= new Razorpay({ key_id: keyId, key_secret: keySecret });
  return razorpay;
};

const getFixedPricePlan = (planId) => {
  if (typeof planId !== 'string') return undefined;
  const plan = paymentCatalog[planId];
  return plan && Number.isSafeInteger(plan.checkoutDepositPaise) && plan.checkoutDepositPaise >= 100
    ? plan
    : undefined;
};

app.post('/api/create-order', async (req, res) => {
  const planId = req.body?.plan_id;
  const plan = getFixedPricePlan(planId);
  if (!plan) {
    return res.status(400).json({ error: 'Choose a supported fixed-price service.' });
  }

  try {
    const client = getRazorpay();
    const order = await client.orders.create({
      amount: plan.checkoutDepositPaise,
      currency: 'INR',
      receipt: `meridin_${crypto.randomUUID().replaceAll('-', '').slice(0, 20)}`,
      notes: { plan_id: planId },
    });

    return res.json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: process.env.RAZORPAY_KEY_ID.trim(),
      plan_name: plan.name,
    });
  } catch (error) {
    console.error('Razorpay order creation failed:', error instanceof Error ? error.message : 'Unknown error');
    const notConfigured = error instanceof Error && error.message.startsWith('Razorpay is not configured');
    return res.status(notConfigured ? 503 : 502).json({
      error: notConfigured
        ? 'Online payments are not configured yet. Please contact us to arrange payment.'
        : 'Could not start payment checkout. Please try again or contact us.',
    });
  }
});

app.post('/api/verify-payment', async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, plan_id } = req.body ?? {};
  if (
    typeof razorpay_order_id !== 'string' ||
    typeof razorpay_payment_id !== 'string' ||
    typeof razorpay_signature !== 'string' ||
    !/^[a-f\d]{64}$/i.test(razorpay_signature)
  ) {
    return res.status(400).json({ error: 'Payment verification details are invalid.' });
  }

  const plan = getFixedPricePlan(plan_id);
  if (!plan) {
    return res.status(400).json({ error: 'The service for this payment could not be verified.' });
  }

  try {
    const client = getRazorpay();
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET.trim())
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest();
    const receivedSignature = Buffer.from(razorpay_signature, 'hex');

    if (
      receivedSignature.length !== expectedSignature.length ||
      !crypto.timingSafeEqual(expectedSignature, receivedSignature)
    ) {
      return res.status(400).json({ error: 'Payment signature verification failed.' });
    }

    const [order, payment] = await Promise.all([
      client.orders.fetch(razorpay_order_id),
      client.payments.fetch(razorpay_payment_id),
    ]);

    const validPayment =
      order.id === razorpay_order_id &&
      order.notes?.plan_id === plan_id &&
      order.amount === plan.checkoutDepositPaise &&
      order.currency === 'INR' &&
      payment.order_id === order.id &&
      payment.amount === order.amount &&
      payment.currency === order.currency &&
      payment.status === 'captured';

    if (!validPayment) {
      return res.status(400).json({ error: 'Payment is not captured or does not match this service.' });
    }

    return res.json({ success: true });
  } catch (error) {
    console.error('Razorpay payment verification failed:', error instanceof Error ? error.message : 'Unknown error');
    const notConfigured = error instanceof Error && error.message.startsWith('Razorpay is not configured');
    return res.status(notConfigured ? 503 : 502).json({
      error: notConfigured
        ? 'Online payments are not configured yet. Please contact us to arrange payment.'
        : 'Could not verify payment with Razorpay. Please contact us before retrying.',
    });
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
