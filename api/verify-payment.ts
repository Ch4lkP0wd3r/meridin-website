import {
  getPaymentErrorResponse,
  verifyPayment,
} from '../payment-service.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    await verifyPayment(req.body);
    return res.status(200).json({ success: true });
  } catch (error) {
    const response = getPaymentErrorResponse(error, 'payment verification');
    return res.status(response.statusCode).json({ error: response.message });
  }
}
