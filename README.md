# Shiva Sai Baba Temple – Frontend

Original responsive temple website concept for Mrora, with a devotional visual direction. Functionality follows the initial temple website scope; advanced booking, registrations and automated donation receipts are out of scope.

## Run locally

```bash
npm ci
npm run dev
```

Open http://localhost:3000 (public website) or http://localhost:3000/admin (local admin editor preview).

## Stack

Next.js App Router, React, TypeScript, Tailwind CSS, Lucide icons.

## Current milestone

- Responsive public website and section-based navigation
- About, timings, sevas, facilities, announcements, events, projects, donations, gallery and contact sections
- Browser-local prototype admin Content editor (announcement, About, contact, schedule and events)
- Donation amount/purpose UI; no transactions
- Illustrative generated shrine artwork; replace with client-approved photos before launch
- Sample content / schedule and missing official contact details explicitly marked

## Next milestone

Confirm official contents, approved design, timings, facilities, sevas, event details, photographs and contact/map location. Implement Firebase Authentication, server-side authorization, Firestore, Cloud Storage, Razorpay hosted donations, content APIs, forms validation and Cloud Run deployment. The admin preview is NOT production authentication and must not be exposed as an active CMS before secure integration.

```bash
npm run typecheck
npm run build
```
