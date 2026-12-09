import {
  createPaymentOrder,
  getPaymentErrorResponse,
} from '../payment-service.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    const order = await createPaymentOrder(req.body?.plan_id);
    return res.status(200).json(order);
  } catch (error) {
    const response = getPaymentErrorResponse(error, 'order creation');
    return res.status(response.statusCode).json({ error: response.message });
  }
}
