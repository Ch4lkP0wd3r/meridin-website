import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import Razorpay from 'razorpay';

const paymentCatalog = JSON.parse(
  readFileSync(new URL('./payment-catalog.json', import.meta.url), 'utf8'),
);

export class PaymentServiceError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

let razorpay;

const getFixedPricePlan = (planId) => {
  if (typeof planId !== 'string') return undefined;
  const plan = paymentCatalog[planId];
  return plan && Number.isSafeInteger(plan.checkoutDepositPaise) && plan.checkoutDepositPaise >= 100
    ? plan
    : undefined;
};

const getRazorpay = () => {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) {
    throw new PaymentServiceError(
      503,
      'Online payments are not configured yet. Please contact us to arrange payment.',
    );
  }

  razorpay ??= new Razorpay({ key_id: keyId, key_secret: keySecret });
  return { client: razorpay, keyId };
};

export const createPaymentOrder = async (planId) => {
  const plan = getFixedPricePlan(planId);
  if (!plan) {
    throw new PaymentServiceError(400, 'Choose a supported fixed-price service.');
  }

  const { client, keyId } = getRazorpay();
  const order = await client.orders.create({
    amount: plan.checkoutDepositPaise,
    currency: 'INR',
    receipt: `meridin_${crypto.randomUUID().replaceAll('-', '').slice(0, 20)}`,
    notes: { plan_id: planId },
  });

  return {
    order_id: order.id,
    amount: order.amount,
    currency: order.currency,
    key_id: keyId,
    plan_name: plan.name,
  };
};

export const verifyPayment = async (body) => {
  const request = typeof body === 'object' && body !== null ? body : {};
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, plan_id } = request;
  if (
    typeof razorpay_order_id !== 'string' ||
    typeof razorpay_payment_id !== 'string' ||
    typeof razorpay_signature !== 'string' ||
    !/^[a-f\d]{64}$/i.test(razorpay_signature)
  ) {
    throw new PaymentServiceError(400, 'Payment verification details are invalid.');
  }

  const plan = getFixedPricePlan(plan_id);
  if (!plan) {
    throw new PaymentServiceError(400, 'The service for this payment could not be verified.');
  }

  const { client } = getRazorpay();
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET.trim())
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest();
  const receivedSignature = Buffer.from(razorpay_signature, 'hex');

  if (
    receivedSignature.length !== expectedSignature.length ||
    !crypto.timingSafeEqual(expectedSignature, receivedSignature)
  ) {
    throw new PaymentServiceError(400, 'Payment signature verification failed.');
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
    throw new PaymentServiceError(400, 'Payment is not captured or does not match this service.');
  }
};

const getSafeRazorpayErrorDetails = (error) => {
  if (error instanceof Error) return error.message;
  if (typeof error !== 'object' || error === null) return 'Unknown error';

  const providerError =
    'error' in error && typeof error.error === 'object' && error.error !== null
      ? error.error
      : undefined;
  const details = [
    'statusCode' in error && typeof error.statusCode === 'number'
      ? `status=${error.statusCode}`
      : undefined,
    providerError && 'code' in providerError && typeof providerError.code === 'string'
      ? `code=${providerError.code}`
      : undefined,
    providerError && 'description' in providerError && typeof providerError.description === 'string'
      ? `description=${providerError.description.slice(0, 240)}`
      : undefined,
    providerError && 'source' in providerError && typeof providerError.source === 'string'
      ? `source=${providerError.source}`
      : undefined,
    providerError && 'step' in providerError && typeof providerError.step === 'string'
      ? `step=${providerError.step}`
      : undefined,
    providerError && 'reason' in providerError && typeof providerError.reason === 'string'
      ? `reason=${providerError.reason}`
      : undefined,
  ].filter(Boolean);

  return details.length > 0 ? details.join(' ') : 'Unknown error';
};

export const getPaymentErrorResponse = (error, operation) => {
  if (error instanceof PaymentServiceError) {
    return { statusCode: error.statusCode, message: error.message };
  }

  console.error(`Razorpay ${operation} failed:`, getSafeRazorpayErrorDetails(error));
  return {
    statusCode: 502,
    message: operation === 'order creation'
      ? 'Could not start payment checkout. Please try again or contact us.'
      : 'Could not verify payment with Razorpay. Please contact us before retrying.',
  };
};
