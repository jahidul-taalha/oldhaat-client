# OldHaat Client

Frontend for **OldHaat**, a community marketplace for buying and selling pre-owned goods.

- Live Client: https://oldhaat-client.vercel.app
- Live Server: https://oldhaat-server.onrender.com
- Client Repository: https://github.com/jahidul-taalha/oldhaat-client
- Server Repository: https://github.com/jahidul-taalha/oldhaat-server

## Overview

OldHaat is a Next.js marketplace UI where buyers can browse listings, sellers can manage listings and orders, and admins can moderate the platform. It connects to the OldHaat Express/MongoDB backend.

## Features

### Buyer
- Register/login (email/password and Google sign-in)
- Browse/search/filter listings
- View listing details and stock
- Save/remove listings in wishlist
- Checkout with Stripe
- View orders, order details, and payment status
- Confirm delivery for shipped paid orders
- Leave reviews for purchased listings
- AI shopping assistant (real marketplace listings)

### Seller
- Apply as seller and view application/profile status
- Create/edit/delete listings with images and quantity
- View listing moderation/stock status
- View seller dashboard and orders
- Update fulfillment status for paid orders (confirmed/shipped/delivered)

### Admin
- Admin dashboard
- Approve/reject seller applications
- Moderate listings (approve/reject)
- Manage categories
- View/manage orders and transaction references
- Manage users (block/unblock)
- Remove inappropriate reviews

### Shared UX
- Role-based protected routes
- Loading/empty/error states
- Toast notifications for key actions
- Custom 404 page
- Responsive layout

## Tech Stack

- Next.js (App Router)
- React
- Tailwind CSS
- Sonner (toast notifications)
- Stripe Checkout (redirect via backend-created session)
- Google Identity Services (client-side sign-in button; verified by backend)

## Folder Structure (relevant)

```text
client/
  src/
    app/            # App Router pages (marketplace, auth, dashboard, admin, seller, orders, wishlist)
    components/     # Reusable UI components
    context/        # Auth context
    lib/            # API helper
  public/
```

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `client/.env.local` with required variables (names below).
3. Start development server:
   ```bash
   npm run dev
   ```
4. Open http://localhost:3000

## Environment Variables (names only)

### Required
- `NEXT_PUBLIC_API_URL` — backend API base URL (e.g. `http://localhost:5000/api` locally, production API `/api` URL in deployment)

### Required for specific features
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` — Google OAuth Web Client ID for Google sign-in

No secret server keys should be placed in the frontend.

## Scripts

- `npm run dev` — start dev server
- `npm run lint` — run ESLint
- `npm run build` — production build
- `npm run start` — start production server

## Stripe / Payment Notes

- Checkout is started from the backend (`/api/payments/checkout-session`).
- Payment success is confirmed by backend-verified Stripe webhook.
- The frontend does not mark orders paid.

## Deployment

- Deployed frontend: https://oldhaat-client.vercel.app
- Set environment variables in Vercel Project Settings.
- Redeploy after environment variable changes so Next.js rebuilds with them.

## Notes

- Do not commit `.env.local` or secrets.
- Backend must allow the deployed frontend origin via `CLIENT_URL` (server config).
- Production role-flow/Stripe/Google behavior should be verified in the deployed environment.
