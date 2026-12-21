# Shiva Sai Baba Temple – Next.js full-stack application

Original temple theme with the public site and administration in a modular Next.js App Router project. This is the Phase 1 scope (no booking, automated receipts or live payment processing).

## Run locally

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000 or /admin. Without Firebase configuration the website displays labeled sample content and the admin editor refuses login.

## Configure the actual backend

1. Create a client-owned Google Cloud/Firebase project, enable Firestore (Native mode), Firebase Authentication (Email/Password), and a private Google Cloud Storage bucket. Register a Firebase web app.
2. Set values in .env.local (see .env.example). For local development use Google Application Default Credentials, for Cloud Run use an attached least-privilege runtime service account, and for Netlify use a securely managed service credential if ADC is not available. Never commit credentials. Keep private key secrets server-only.
3. Configure IAM to permit the server to access Firestore, Firebase Auth session/user operations and the specific Storage bucket. Apply firestore.rules and storage.rules in the correct Firebase project (deny all direct browser reads/writes; Admin SDK is subject to IAM). Do not apply these rules to an unrelated existing project.
4. Create the first administrator account in Firebase Authentication. With approved owner credentials, run `node --env-file=.env.local scripts/bootstrap-admin.mjs <existing-auth-email> --confirm`. It assigns super_admin to that existing Auth UID. Use the admin panel to assign content_editor roles to other approved existing accounts. There is no public admin registration or default password.
5. Sign in at /admin, replace the sample content with client-approved information, upload official photos and publish. Publishing edits writes versioned records and an audit log atomically.
6. If the Trust has an approved Razorpay hosted donation page, set RAZORPAY_HOSTED_DONATION_URL to the Trust's own Razorpay URL. The user chooses the transaction amount on the hosted payment page; there are no in-app charges, receipts or payment records.

## API routes

| Method | Path | Access |
|---|---|---|
| GET | /api/content | Published public content |
| GET | /api/config | Public Firebase web config |
| GET | /api/health | Configuration flags only (not an external connection test) |
| GET, POST, DELETE | /api/session | Session check, ID token exchange, logout |
| GET, PATCH | /api/admin/content | Active content editor or super admin |
| POST | /api/admin/media | Active administrator; draft upload |
| GET | /api/media/:id | Published photo, or authorized admin preview |
| POST | /api/contact | Public enquiry with rate limiting and honeypot |
| GET | /api/admin/enquiries | Super admin |
| GET, PUT | /api/admin/administrators | Super admin; existing Auth users only |

## Data model and security

Firestore collections: homepage, announcements, schedules, events, sevas, facilities, projects, galleryAlbums, templeSettings, websiteState, media, administrators, auditLogs, enquiries, contactRateLimits. Content partitions each have a current document; publishing is an optimistic version-checked transaction. When an uploaded photo is added to the gallery and published, the private GCS object's public read route becomes available. Images are validated and resized using Sharp; uploads are capped at 4 MB. Unpublished photos are served only to active administrators. Admin permissions are checked server-side on each request. Session cookies are HttpOnly, SameSite=Strict and Secure in production; ID tokens must be recent and verified. Mutating requests require the configured origin. Zod validates inputs. For enquiry rate-limit document cleanup, configure Firestore TTL on expireAt. Review spam protection, backups, IAM, privacy/retention, and security tests before production.

## Existing Netlify frontend / future Cloud Run

The project uses Next.js server Route Handlers, not a static export. On Netlify set secure runtime environment variables and APP_ORIGIN=https://saibabatemple.netlify.app (use the verified real deployment URL); redeploy from the repository. No credentials or Netlify environment changes are included in Git. The Dockerfile uses standalone output for Cloud Run, with Node 22, port 8080 and no build-time secret requirements. Configure Firebase Hosting rewrites separately if using Cloud Run with Firebase Hosting.

## Verification

```bash
npm run typecheck
npm run build
npm test
npm run test:smoke
```

The remote Google Cloud resources, actual authentication, payment merchant onboarding, deployment and real image persistence need a client-owned Firebase project and credentials. Live integration tests should be run after provisioning.
