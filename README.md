# SmartTutor MVP starter

This is a deployable application starter, not a production-ready marketplace yet. It replaces the static HTML demo with a Next.js application, Firebase Authentication, Firestore tutor directory/booking requests, and a server-side Paystack initialization endpoint.

## Included
- Email/password account creation and login with Firebase Auth.
- Student, parent/guardian and tutor account roles.
- Tutor directory backed by Firestore.
- Booking request records.
- Paystack transaction initialization route (server-side secret only).
- Firestore security rules starter.
- Responsive blue-and-white SmartTutor interface.

## Run locally
1. Install Node.js 20 or later.
2. Create a Firebase project and enable Email/Password Authentication.
3. Create a Firestore database.
4. Copy `.env.example` to `.env.local` and fill in the Firebase web app values.
5. Run `npm install`, then `npm run dev`.
6. Deploy `firestore.rules` from the Firebase console or Firebase CLI.

## Add a tutor profile for testing
Tutor profiles are intentionally admin-managed. After creating an account, an administrator must add a document to the `tutors` collection with fields like:
```json
{
  "name": "Example Tutor",
  "subjects": ["Mathematics", "Physics"],
  "bio": "Qualified secondary school mathematics teacher.",
  "hourlyRate": 8000,
  "level": "Secondary",
  "status": "approved",
  "verified": true
}
```
The directory only reads approved profiles.

## Paystack setup
Set `PAYSTACK_SECRET_KEY` and `NEXT_PUBLIC_APP_URL` in your hosting provider's server environment. The API route `/api/paystack/initialize` initializes a transaction. Before accepting real payments, implement:
- authenticated booking ownership checks;
- tutor acceptance and server-calculated price checks;
- a Paystack webhook with signature verification;
- server-side transaction verification before marking a booking paid;
- refunds, cancellation and dispute handling.
Never trust a browser-supplied amount or mark a booking paid based only on a redirect.

## Before public launch — required work
This code is a foundation, not a completed commercial service. A production launch still needs:
- admin dashboard and role-based admin claims;
- tutor identity/credential verification and moderation workflow;
- full booking acceptance, rescheduling, cancellation and payout ledger;
- payment webhook + verification + tutor payouts;
- live classroom provider integration (e.g. Daily, Zoom Video SDK or another provider);
- secure recorded-video storage and access controls;
- email/SMS notifications and customer support;
- privacy policy, terms, child-safety/parental consent process, reporting/blocking;
- backups, logging, rate limiting, monitoring and security review;
- Nigerian business, tax, consumer-protection and data-protection compliance review.

## Suggested launch policy
Start in Nigeria, support NGN pricing, and launch with a small verified tutor cohort. Initially sell scheduled one-to-one lessons. Add group classes, recorded content marketplace and international currencies after the core booking/payment/refund workflow is stable.
