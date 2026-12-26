# Serenity Meditation & Wellness Centre

Serenity is a responsive React and Tailwind website with Supabase Auth, PostgreSQL and Supabase Storage. The preview runs the services locally in the Cloud workspace. Bookings, accounts, messages and subscriptions persist in Docker volumes.

## Run locally

Use Node.js 24, npm, Docker Compose v2 and curl.

```sh
npm ci
bash scripts/start-local.sh
```

Open http://localhost:3000. On the first run, the script generates private local credentials, initializes database roles, applies migrations, seeds sample content and uploads the licensed photographs. Further runs preserve existing records. The preview uses UTC and automatically confirms demo registrations. A member can see and cancel bookings made while signed in. Guests can book without registering and receive a reference for contacting reception.

For frontend development, run the local server above and use `npm run dev` in a second terminal. Vite proxies API requests to the local server.

## Use hosted Supabase

1. Apply the SQL files in `supabase/migrations` in filename order to a new Supabase project, then apply `supabase/seed.sql` if sample data is wanted. The migrations create the public catalog, member profiles, bookings, events, contact inbox, newsletter list and the public centre-images bucket.
2. Copy `.env.example` to `.env.local` and set the project URL and browser publishable key. Supply the service-role credential only to the upload process through the server-side environment variables `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Run `node scripts/upload-images.mjs`.
3. Set the production site URL and allowed redirect URLs in Supabase Auth. Configure email delivery and enable email confirmation for production registrations.
4. Run `npm run build` and `npm start`. The Node server serves the built site with route-specific titles and descriptions. A static host can also serve `dist` with a fallback to index.html.
5. Replace the sample centre information and sample profiles before accepting real bookings. Replace the demo labels in Home.jsx, Pages.jsx, Booking.jsx and main.jsx alongside the sample copy. The contact form stores messages in the private contact_messages inbox. The newsletter form stores subscriptions for an email service to use.

## Edit the centre

- **Centre details and gallery** live in `src/content.js`. Replace the address, contact details, hours, social profile URLs and Google Maps embed URL there.
- **Programs and instructors** load from Supabase. Edit the database catalog directly, or update the sample arrays in `src/content.js`, run `npm run seed` and apply the resulting seed SQL. The seed upserts named sample rows. Store only verified professional information in the instructor qualifications field.
- **Events** have explicit dates and times in the database. Initial seed dates are relative to installation. Update those rows to publish a real schedule.
- **Imagery** lives in the public centre-images bucket. Bundled WebP copies provide a fallback. The stock photography and attribution details are in ASSETS.md.
- **Presentation** uses shared colors, display type and layout rules in `src/style.css`. Page components hold editorial copy. Sample testimonials and biographies are labeled.
- **Availability** is checked in PostgreSQL. Group capacity is 12, private sessions have one place and a guide can lead one program per time slot. Upcoming events reserve the guide for the corresponding program. The database serializes competing reservations and recognises retried requests by booking ID. Adjust the migration and booking form together when changing hours or capacity.
- **Privacy** is enforced by table permissions and row-level security. Members read their own bookings. Write functions validate submissions. Private inboxes and subscriber addresses are accessible to authorized centre administrators through Supabase.

## Verification

With the local preview running, `npm run test:flow` exercises registration, login, booking, cancellation, forms, filters, gallery navigation and responsive layouts. It creates synthetic sample data. Set CHROME_PATH to an installed Chromium executable if necessary.
