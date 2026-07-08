# Booking System

A mobile-first event booking system built with Next.js, Firebase, and Vercel.

The system lets attendees book events, receive a generated payment reference, view copyable GCash/bank details, upload payment proof, and receive a QR code after admin approval. Admins manage events, payment methods, bookings, branding, users, and QR release from the CMS.

## Tech Stack

- Next.js 14
- React
- Firebase Authentication
- Firestore
- Firebase Storage
- Vercel deployment
- Optional Resend email notifications

## Main Pages

- `/` - public homepage
- `/events` - public event listing
- `/events/[id]` - event details and booking flow
- `/auth` - login/register
- `/dashboard` - attendee bookings
- `/dashboard/bookings/[id]` - attendee booking details, edit pending booking, delete pending booking
- `/cms/setup` - first admin setup and sample data
- `/cms` - admin overview
- `/cms/events` - event management
- `/cms/bookings` - payment review and QR release
- `/cms/payments` - global payment settings
- `/cms/design` - homepage/branding settings
- `/cms/users` - user role management
- `/scanner` - QR scanner/check-in page

## Local Development

Use Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

Do not use VS Code Live Server. This is a Next.js app and must run through `npm run dev`.

## Firebase Setup

The Firebase web config is centralized in:

```text
src/lib/firebase.ts
```

Enable these Firebase products:

- Authentication
- Email/Password sign-in
- Google sign-in
- Firestore Database
- Firebase Storage

For Google login, add your local and deployed domains in Firebase:

```text
Authentication > Settings > Authorized domains
```

Typical domains:

- `localhost`
- your Vercel domain
- your custom domain, if any

## Admin Setup

1. Go to `/auth`.
2. Register or sign in.
3. Go to `/cms/setup`.
4. Click `Make my account admin`.
5. Click `Add sample events`.
6. Go to `/cms`.

After this, the admin can add other admin or scanner users in:

```text
/cms/users
```

Available roles:

- `attendee` - can book events and manage their own pending bookings
- `admin` - can manage CMS, approve payments, release QR codes, and manage users
- `scanner` - can access QR scanning/check-in only

## Booking Flow

1. Attendee opens an event.
2. Attendee clicks `Book now`.
3. The system creates a pending booking and generates a payment reference.
4. Attendee copies payment details and pays through GCash/bank.
5. Attendee uploads payment proof.
6. Booking becomes `For review`.
7. Admin reviews it in `/cms/bookings`.
8. Admin clicks `Approve / release QR`.
9. Attendee sees the QR code in `/dashboard`.
10. Scanner validates the QR in `/scanner`.

Pending bookings can be edited or deleted by the attendee before approval.

Payment proof uploads try Firebase Storage first. For local testing, small image files can fall back to an inline booking preview if Storage is not configured yet. For production, enable Firebase Storage and deploy/review `storage.rules`.

## Payment Settings

Global payment details are managed in:

```text
/cms/payments
```

Events can either:

- use the global payment method
- define custom payment details per event

Each payment field is copyable on mobile and desktop.

## Email Notifications

The app calls:

```text
/api/notifications
```

on booking submission and approval.

For real emails, add these environment variables in Vercel:

```env
RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=Booking System <your_verified_sender@yourdomain.com>
```

Without `RESEND_API_KEY`, email sending is skipped and the app still works.

## Deployment

1. Push this repo to GitHub.
2. Import the repo in Vercel.
3. Vercel should auto-detect Next.js.
4. Add email environment variables if needed.
5. Deploy.
6. Add the deployed domain to Firebase authorized domains.

## Firebase Rules

Starter rule files are included:

- `firestore.rules`
- `storage.rules`

Review and deploy them before production.

## Handover Checklist

- Confirm Firebase project access is transferred.
- Confirm Vercel project access is transferred.
- Confirm GitHub repo access is transferred.
- Confirm first admin account is known.
- Confirm Firebase Auth providers are enabled.
- Confirm Firestore and Storage are enabled.
- Confirm deployed domain is authorized in Firebase Auth.
- Confirm email provider credentials are configured if real email is required.
