<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

## Local setup

1. Add your Razorpay **Key ID** and **Key Secret** to the root `.env` file. Use test-mode credentials while validating checkout:

   ```dotenv
   RAZORPAY_KEY_ID=rzp_test_your_key_id
   RAZORPAY_KEY_SECRET=your_key_secret
   PORT=6767
   ```

   `.env` is ignored by Git. Never add the Key Secret to a `VITE_` variable or browser code.
2. Run `npm run dev`. The website and its `/api` payment endpoints run together at `http://localhost:6767`.
3. For a production-style local preview, run `npm run build` and then `npm run preview`.

The checkout accepts only the fixed-price India Scan and Audit + Fix plans. It collects a 50% deposit; the balance is due on delivery. Scope-dependent and monthly services remain quote-based. Prices and deposit amounts live in [payment-catalog.json](./payment-catalog.json). The server creates orders from this catalog and verifies the Razorpay signature and captured payment before showing confirmation.

Deploy the Node server together with the built `dist/` directory, and configure `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `PORT` in the hosting provider's server-side environment. Do not deploy the static bundle without the `/api` server. Enable automatic payment capture in the Razorpay dashboard before accepting live payments.