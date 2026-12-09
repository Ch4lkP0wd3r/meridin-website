import React, { useState } from 'react';

interface RazorpayPaymentDetails {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayCheckoutProps {
  planId: string;
  buttonText?: string;
  onPaymentSuccess?: (paymentDetails: RazorpayPaymentDetails) => void;
  onPaymentError?: (error: string) => void;
  onPaymentCancel?: () => void;
}

interface RazorpayOrder {
  order_id: string;
  amount: number;
  currency: string;
  key_id: string;
  plan_name: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayPaymentDetails) => void;
  config: {
    display: {
      blocks: {
        cards: {
          name: string;
          instruments: { method: 'card' }[];
        };
      };
      sequence: string[];
      preferences: { show_default_blocks: boolean };
    };
  };
  theme: { color: string };
  modal: { ondismiss: () => void };
}

const isRazorpayOrder = (value: unknown): value is RazorpayOrder =>
  typeof value === 'object' &&
  value !== null &&
  'order_id' in value &&
  typeof value.order_id === 'string' &&
  'amount' in value &&
  typeof value.amount === 'number' &&
  'currency' in value &&
  typeof value.currency === 'string' &&
  'key_id' in value &&
  typeof value.key_id === 'string' &&
  'plan_name' in value &&
  typeof value.plan_name === 'string';

const getApiError = (value: unknown, fallback: string) =>
  typeof value === 'object' &&
  value !== null &&
  'error' in value &&
  typeof value.error === 'string'
    ? value.error
    : fallback;

const readApiResponse = async (response: Response): Promise<unknown> => {
  const body = await response.text();
  try {
    return JSON.parse(body) as unknown;
  } catch {
    throw new Error(`Payment service returned an unexpected response (HTTP ${response.status}). Please try again later.`);
  }
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => {
      open: () => void;
      on: (event: 'payment.failed', callback: (response: { error?: { description?: string } }) => void) => void;
    };
  }
}

export const RazorpayCheckout: React.FC<RazorpayCheckoutProps> = ({
  planId,
  onPaymentSuccess,
  onPaymentError,
  onPaymentCancel,
  buttonText = 'Pay 50% deposit',
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handlePayment = async () => {
    setIsLoading(true);
    setStatus('');
    setIsSuccess(false);

    try {
      const orderResponse = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan_id: planId }),
      });
      const orderData: unknown = await readApiResponse(orderResponse);
      if (!orderResponse.ok) {
        throw new Error(getApiError(orderData, 'Could not create payment order.'));
      }
      if (!isRazorpayOrder(orderData)) {
        throw new Error('Payment service returned invalid order details. Please try again later.');
      }

      await loadRazorpayScript();
      if (!window.Razorpay) {
        throw new Error('Razorpay Checkout could not be loaded. Please try again.');
      }

      const checkout = new window.Razorpay({
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Meridin & Co.',
        description: `${orderData.plan_name} — 50% upfront deposit`,
        order_id: orderData.order_id,
        handler: async (paymentDetails) => {
          try {
            const verificationResponse = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...paymentDetails, plan_id: planId }),
            });
            const verification: unknown = await readApiResponse(verificationResponse);
            const succeeded =
              typeof verification === 'object' &&
              verification !== null &&
              'success' in verification &&
              verification.success === true;
            if (!verificationResponse.ok || !succeeded) {
              throw new Error(getApiError(
                verification,
                'Payment could not be verified. Please contact us before retrying.',
              ));
            }

            setIsSuccess(true);
            setStatus('Payment verified. We will confirm your written scope before work begins.');
            onPaymentSuccess?.(paymentDetails);
          } catch (error) {
            const message = error instanceof Error ? error.message : 'Payment verification failed.';
            setStatus(message);
            onPaymentError?.(message);
          } finally {
            setIsLoading(false);
          }
        },
        config: {
          display: {
            blocks: {
              cards: {
                name: 'Pay by Card',
                instruments: [{ method: 'card' }],
              },
            },
            sequence: ['block.cards'],
            preferences: { show_default_blocks: true },
          },
        },
        theme: { color: '#ffffff' },
        modal: {
          ondismiss: () => {
            setIsLoading(false);
            setStatus('Checkout closed. No payment confirmation was received.');
            onPaymentCancel?.();
          },
        },
      });

      checkout.on('payment.failed', (response) => {
        const message = response.error?.description || 'Payment failed. Please try again.';
        setIsLoading(false);
        setStatus(message);
        onPaymentError?.(message);
      });
      checkout.open();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not start checkout.';
      setIsLoading(false);
      setStatus(message);
      onPaymentError?.(message);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={handlePayment}
        disabled={isLoading}
        className={`w-full rounded-full py-3 text-[9px] font-bold uppercase tracking-[0.2em] transition-colors ${
          isLoading
            ? 'cursor-wait bg-white/20 text-white/50'
            : 'border border-white/15 text-white hover:bg-white/10'
        }`}
      >
        {isLoading ? 'Processing…' : buttonText}
      </button>
      {status && (
        <p role="status" className={`mt-3 text-xs leading-relaxed ${isSuccess ? 'text-emerald-300' : 'text-zinc-400'}`}>
          {status}
        </p>
      )}
    </div>
  );
};

const loadRazorpayScript = (): Promise<void> => new Promise((resolve, reject) => {
  if (window.Razorpay) {
    resolve();
    return;
  }

  const existingScript = document.getElementById('razorpay-checkout-script') as HTMLScriptElement | null;
  if (existingScript) {
    existingScript.addEventListener('load', () => resolve(), { once: true });
    existingScript.addEventListener('error', () => reject(new Error('Razorpay Checkout could not be loaded.')), { once: true });
    return;
  }

  const script = document.createElement('script');
  script.id = 'razorpay-checkout-script';
  script.src = 'https://checkout.razorpay.com/v1/checkout.js';
  script.async = true;
  script.onload = () => resolve();
  script.onerror = () => reject(new Error('Razorpay Checkout could not be loaded.'));
  document.body.appendChild(script);
});
