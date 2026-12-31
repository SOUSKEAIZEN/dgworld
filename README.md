# DG World — Software Storefront

Premium editorial software storefront for India built with Next.js App Router, React, TypeScript (strict mode), Tailwind CSS, Motion, Lucide React, and Zustand.

## Technology Stack

- **Framework:** Next.js 16 (App Router, Server Components by default)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 + CSS Custom Properties (golden-angle warm cream & emerald palette, Apple-inspired liquid glass surfaces)
- **Typography:** Self-hosted `Fraunces`, `Manrope`, and `IBM Plex Mono` via `next/font/google`
- **Motion:** Motion for React (`prefers-reduced-motion` compliant)
- **State:** Zustand with `localStorage` persistence for basket, wishlist, recent searches, and demo session
- **Testing:** Vitest (unit tests) + Playwright (multi-browser E2E)

## Required Node.js Version

Node.js **22 LTS or 24 LTS** (pinned in `.nvmrc` as `24`). Use `npm` exclusively.

## Installation & Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local development server on port 3000 |
| `npm run build` | Create production Next.js build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint across project files |
| `npm run typecheck` | Run TypeScript strict compiler checks |
| `npm run test` | Run Vitest unit tests |
| `npm run test:e2e` | Run Playwright end-to-end tests |
| `npm run import:products` | Re-run asset import & WebP optimization from local folders |

## Product Asset Import

Original product folders are never modified or committed directly. Running `npm run import:products` reads from `./web site image` (or `DGW_IMAGE_SOURCE=/path/to/folders`), filters out sensitive images exposing partial/unscratched COA product keys, optimizes assets to WebP in `public/images/products/`, and writes an audit report to `src/data/inventory-report.json`.

## Storefront Customization Guide

- **Store info & contacts:** Edit `src/config/site.ts`.
- **Demo / Pricing / Indexing flags:** Configure environment variables documented in `.env.example` or update `src/config/features.ts`.
  - Set `NEXT_PUBLIC_DEMO_PRICING=false` in non-demo mode to display `"Price coming soon"` for unpriced items and prevent purchase of incomplete listings.
  - Keep `NEXT_PUBLIC_INDEXING_ENABLED=false` until commercial policies and verified pricing are ready for search engines.
- **Add or edit products & prices:** Update `src/data/products.ts` (all prices are integer INR paise, e.g. `449900` = ₹4,499).
- **Change colours:** Update CSS custom properties in `src/app/globals.css`. Note that orange (`--accent: #F27949`) is restricted strictly to interactive controls.

## Replacing Demo Authentication & Integrating Payments

- **Authentication:** `src/lib/auth/auth-service.ts` defines the `AuthService` interface currently implemented by `demoAuthProvider`. Replace it with a production session provider (e.g. NextAuth, Clerk, or Supabase Auth) issuing HttpOnly cookies and update `src/stores/auth-store.ts`.
- **Payments:** `src/lib/payments/payment-provider.ts` defines `PaymentProvider` with live payments disabled (`NEXT_PUBLIC_PAYMENTS_ENABLED=false`). Prior to accepting payments:
  1. Compute prices and order totals strictly on the server from verified catalogue SKU prices (never trust client-submitted totals).
  2. Create orders in a persistent database before redirecting to payment.
  3. Verify Razorpay / Stripe signatures via backend webhooks.
  4. Issue verified software entitlements only after confirmed capture.

## Deploying to Vercel

1. Push this repository to GitHub (`web site image/` is excluded via `.gitignore`, while optimized assets in `public/images/` are committed).
2. Import the repository in Vercel.
3. Configure `.env.example` environment variables in Vercel Project Settings (`NEXT_PUBLIC_DEMO_MODE=true` for preview deployments, `NEXT_PUBLIC_PAYMENTS_ENABLED=false`).
4. Deploy directly using `npm run build`.

## Remaining Business Information Required Before Commercial Launch

1. Verified commercial INR pricing per SKU (`commercialPriceInPaise`).
2. Official support email, phone/WhatsApp contact details, and support hours in `src/config/site.ts`.
3. Store-owner review and legal sign-off on draft Privacy Policy, Terms & Conditions, Refund Policy, and Delivery Policy.
4. Redacted product imagery for the four OEM COA Sticker variants whose source photos exposed partial key strips.
5. Production authentication provider, order database, and live payment gateway credentials.
