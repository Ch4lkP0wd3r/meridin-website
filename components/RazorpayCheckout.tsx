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
      const orderData = await orderResponse.json() as RazorpayOrder | { error?: string };
      if (!orderResponse.ok) {
        const message = 'error' in orderData && orderData.error
          ? orderData.error
          : 'Could not create payment order.';
        throw new Error(message);
      }

      await loadRazorpayScript();
      if (!window.Razorpay) {
        throw new Error('Razorpay Checkout could not be loaded. Please try again.');
      }

      const order = orderData as RazorpayOrder;
      const checkout = new window.Razorpay({
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        name: 'Meridin & Co.',
        description: `${order.plan_name} — 50% upfront deposit`,
        order_id: order.order_id,
        handler: async (paymentDetails) => {
          try {
            const verificationResponse = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...paymentDetails, plan_id: planId }),
            });
            const verification = await verificationResponse.json() as { success?: boolean; error?: string };
            if (!verificationResponse.ok || !verification.success) {
              throw new Error(verification.error || 'Payment could not be verified. Please contact us before retrying.');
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
