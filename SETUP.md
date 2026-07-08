# Setup and Handover Guide

This document is for the next developer or project owner who receives the booking system.

## 1. Run Locally

Use Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

This is a Next.js app. Do not run it with VS Code Live Server.

## 2. Firebase Project

The Firebase config is in:

```text
src/lib/firebase.ts
```

The current project ID is:

```text
booking-system-proto
```

Required Firebase products:

- Authentication
- Email/Password sign-in
- Google sign-in
- Firestore Database
- Firebase Storage

Google OAuth also needs the app domain in:

```text
Firebase Console > Authentication > Settings > Authorized domains
```

Add:

- `localhost`
- Vercel preview/production domain
- custom domain, if used

## 3. First Admin Account

Use this when setting up the system for the first time.

1. Open `/auth`.
2. Register or sign in.
3. Open `/cms/setup`.
4. Click `Make my account admin`.
5. Click `Add sample events`.
6. Open `/cms`.

After setup, manage roles in:

```text
/cms/users
```

Roles:

- `attendee`: can book events and manage pending bookings
- `admin`: can access the CMS, approve payments, release QR codes, and manage users
- `scanner`: can access QR scanning/check-in only

## 4. Sample Events

The app includes two sample events:

- Aurora Nights Music Fest
- Founders Summit 2026

They appear automatically if Firestore has no events yet. The `/cms/setup` page can also seed them into Firestore.

## 5. Booking and Payment Flow

Attendee flow:

1. Open `/events`.
2. Choose an event.
3. Click `Book now`.
4. The system generates a payment reference.
5. Copy the GCash/bank details.
6. Pay externally.
7. Upload payment proof.
8. Booking goes to admin review.

Admin flow:

1. Open `/cms/bookings`.
2. Review the payment reference and uploaded proof.
3. Click `Approve / release QR`.
4. The QR appears in the attendee dashboard.

Scanner flow:

1. Open `/scanner`.
2. Scan the QR code or paste the QR token.
3. Confirm attendee details.
4. Mark checked in.

## 6. Booking Edits and Deletes

Attendees can open booking details from:

```text
/dashboard
```

Pending bookings can be edited or deleted before approval.

Once a booking is approved, rejected, or checked in, attendee editing is disabled.

## 7. CMS Areas

- `/cms`: overview
- `/cms/events`: create, edit, publish, archive events
- `/cms/bookings`: review payments and release QR codes
- `/cms/payments`: global payment settings
- `/cms/design`: homepage and branding settings
- `/cms/users`: role management
- `/cms/setup`: first admin and sample data setup

## 8. Email Notifications

The app calls:

```text
/api/notifications
```

when:

- a booking is submitted for review
- a booking is approved and QR is released

For real email delivery, configure Resend in Vercel:

```env
RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=Booking System <your_verified_sender@yourdomain.com>
```

Without `RESEND_API_KEY`, email sending is skipped safely.

## 9. Vercel Deployment

1. Push the repo to GitHub.
2. In Vercel, create/import project from GitHub.
3. Vercel detects Next.js automatically.
4. Add environment variables if email is needed.
5. Deploy.
6. Copy the Vercel domain.
7. Add the Vercel domain to Firebase Auth authorized domains.

## 10. Firebase Rules

Starter rule files are included:

```text
firestore.rules
storage.rules
```

Deploy or copy these rules into Firebase Console before production.

Review them before launch, especially for:

- admin creation
- booking deletion
- storage uploads
- scanner access

## 11. Common Issues

If the site looks like plain links:

- stop duplicate `npm run dev` processes
- run only one dev server
- hard refresh the browser with `Ctrl + F5`

If login works but CMS is blocked:

- go to `/cms/setup`
- make the current account admin
- check Firestore rules

If Google login fails:

- enable Google sign-in in Firebase Auth
- add the current domain to Firebase authorized domains

If bookings do not appear in CMS:

- confirm the attendee clicked `Book now`
- confirm Firestore rules allow booking creation
- check `/cms/bookings` for an error message

If payment proof gets stuck on saving:

- enable Firebase Storage in Firebase Console
- deploy or copy `storage.rules` into Firebase Storage rules
- use a small image under 700KB for local testing; the app can inline small images if Storage fails
- avoid large PDFs until Storage is configured

If email is not sent:

- configure `RESEND_API_KEY`
- configure `RESEND_FROM_EMAIL`
- confirm the sender is verified in Resend
