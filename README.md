# Bhavana Sweets & Namakeen

The public storefront now uses the Bhavana Sweets & Namakeen frontend at the site root. Its pages are `/`, `/about`, `/contact`, `/products/[slug]`, `/sweets/[slug]`, and `/namkeen/[slug]`.

The Bhavana admin panel and API routes are under `src/app/admin` and `src/app/api`. The Redux/Saga setup, shared helpers, models, and integrations remain in place. The storefront uses the local catalog files in `src/bhavana/data` as fallback data and loads sweets and namkeen from the backend API when it is available. CMS products appear in category listings, navigation, the home page, and product detail pages.

## Run the app

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Run the separate backend in another terminal with `cd backend && npm run dev` so the storefront can load CMS products from port 4000. Set `NEXT_PUBLIC_BACKEND_URL` if the backend runs at another address.

Set `MONGODB_URI` and optionally `MONGODB_DB` in `.env` before using database-backed API routes. `npm run db:setup` connects and creates configured MongoDB indexes. SQL data is not copied automatically; migrate/import it before production cutover.

## Razorpay test checkout

The product detail page's **Buy now** button creates a server-side Razorpay order using the selected live product pack and quantity. The checkout callback is verified by the server, and `POST /api/webhooks/razorpay` verifies Razorpay webhook signatures and marks captured storefront orders paid. Keep all credentials server-only in the root `.env`; either `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` or `Razorpay_Key_ID` / `Razorpay_Key_Secret` are accepted. Use Razorpay Test Mode keys for local testing. Configure a separate `RAZORPAY_WEBHOOK_SECRET` in the Razorpay Dashboard and `.env` for webhook delivery; it is not the API key secret. Subscribe to `payment.captured` (and optionally `order.paid`) and point the webhook at the publicly reachable `/api/webhooks/razorpay` URL. Razorpay cannot deliver directly to `localhost`, so local webhook delivery needs a reachable staging URL or a supported tunnel.

Storefront checkout requires mobile OTP sign-in. In development, the backend creates a random six-digit OTP and displays it in the sign-in dialog for testing; it expires after 5 minutes and allows 5 attempts. In production, configure `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_VERIFY_SID` in the root `.env` for SMS delivery. A verified phone number creates or signs in a storefront customer; payment order and verification endpoints validate the resulting JWT server-side. The `/account` page provides profile editing and order history.

Customers can save up to three delivery addresses from `/account/addresses`. Manual address entry and browser location lookup work without Google Maps. For Google Places autocomplete and reverse geocoding, set `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` and enable Maps JavaScript API, Places API (New), and Geocoding API for that Google Cloud key.

## Separate backend starter

`backend/` contains the independent API starter. The application APIs under `src/app/api` remain the backend used by the CMS.
