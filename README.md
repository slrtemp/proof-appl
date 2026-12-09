# Proof

Proof is a Next.js App Router application for logging one thing you shipped each day. It includes Supabase email/OAuth auth and Postgres persistence, public builder pages, share-card image generation, and Stripe-powered Pro billing.

## Stack

- Next.js App Router, React, TypeScript
- Tailwind CSS and shadcn/ui-compatible components
- Supabase Auth, Postgres, and row-level security
- Stripe Checkout, Billing Portal, and signed webhooks
- `next/og` (`ImageResponse`) for share images
- Framer Motion for restrained transitions

## Run the preview

1. Install Node.js 20.9 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add your Supabase project URL and anon/publishable key. Set `NEXT_PUBLIC_SITE_URL` to your local origin for local billing tests; leave it empty for browser-origin auth redirects.
4. Run `npm run dev` and open [http://localhost:3000](http://localhost:3000).

Signed-out visitors see the landing page and a small illustrative preview. Enter Proof opens sign-in or account creation. The old demo link redirects to that preview; browser-only demo entries are not imported or deleted.

The landing-page test ship is a separate, replaceable draft stored in the current browser and origin. After signing in on that same origin, visitors can review and explicitly save it in their daily log. If a ship already exists today, the draft never replaces the saved ship automatically.

## Configure Supabase Auth and Postgres

1. Create a Supabase project.
2. Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor. It creates the profile/ship/subscription tables, RLS policies, timezone-aware ship/rest-day RPCs, reporting/reminder tables, and the public `avatars` storage bucket with per-user upload rules. For an existing installation, run [`supabase/migrations/20261025_part1_pro_billing.sql`](./supabase/migrations/20261025_part1_pro_billing.sql) and then [`supabase/migrations/20261025_part2_trust_timezone.sql`](./supabase/migrations/20261025_part2_trust_timezone.sql).
   Run [`supabase/migrations/20261128_project_stories.sql`](./supabase/migrations/20261128_project_stories.sql) after the Pro billing migration to add private-by-default projects and updates.
   Run [`supabase/migrations/20261201_community.sql`](./supabase/migrations/20261201_community.sql) after the project migration to add community and collaboration. Test the migration against a separate Supabase project first; coordinate applying it before releasing the corresponding app version. It is not a standalone or repeatable SQL script. It stops if an existing username is `community` or `community-preview`, since those profiles would otherwise be hidden by the new routes; resolve any conflict with the affected account owner before release.
3. Add the project URL and anon/publishable key to `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Add the service role key to `SUPABASE_SERVICE_ROLE_KEY`. Keep this key server-only; never prefix it with `NEXT_PUBLIC_`.
5. Configure Auth redirects as described in [Auth setup](#auth-setup). The canonical production origin is `https://www.tryproof.net`; the apex host permanently redirects to it.
6. Enable email in **Authentication → Providers**. Proof uses passwordless magic links; the first successful email sign-in automatically creates an account and public profile.
7. For GitHub, create a GitHub OAuth App. Set its callback URL to `https://<project-ref>.supabase.co/auth/v1/callback`, then paste the app's client ID and client secret into Supabase's GitHub provider settings.
8. For Google, create a Web OAuth client in Google Cloud. Add `https://<project-ref>.supabase.co/auth/v1/callback` as an authorized redirect URI, then paste the client ID and secret into Supabase's Google provider settings. Publish/configure the OAuth consent screen for the users you intend to allow.
9. Set `NEXT_PUBLIC_SITE_URL` to `https://www.tryproof.net` in production and to the local origin when testing billing locally.

The GitHub and Google buttons work after the corresponding provider credentials and redirect URLs are configured. New social/email sign-ins create a profile automatically. People can personalize their display name, username, one-line intro, bio, location, website, and profile photo in Settings; profile photos accept JPG/PNG/WebP up to 5 MB. Email/OAuth routes require Supabase configuration. Authenticated profile and ship writes are owner-scoped by RLS; public profile and avatar reads are intentional.

### Auth setup

Set the canonical URL and provider redirects consistently; a mismatch between apex and `www` can prevent the auth cookie from being set on the callback host.

- **Production URL:** `NEXT_PUBLIC_SITE_URL=https://www.tryproof.net`. The app permanently redirects `tryproof.net` to `www.tryproof.net`.
- **Supabase → Authentication → URL Configuration:** set **Site URL** to `https://www.tryproof.net` and allow `https://www.tryproof.net/auth/callback?next=**` under **Redirect URLs**. Proof includes a `next` query parameter in sign-in callbacks; allowing only the exact callback without it can send users to the Site URL instead. For local testing on port 3000, allow `http://localhost:3000/auth/callback?next=**` as well. If `NEXT_PUBLIC_SITE_URL` is set locally, it must match the local origin.
- **GitHub OAuth App:** set its authorization callback URL to `https://<project-ref>.supabase.co/auth/v1/callback`, then configure the matching client ID and secret in Supabase’s GitHub provider.
- **Google OAuth client:** add `https://<project-ref>.supabase.co/auth/v1/callback` as an authorized redirect URI, then configure the matching client ID and secret in Supabase’s Google provider.
- **Email sign-in/confirmation:** Supabase email links return to `/auth/callback` on `NEXT_PUBLIC_SITE_URL`; allow that callback in the redirect URL list.
- Keep `SUPABASE_SERVICE_ROLE_KEY` server-only. It must not use a `NEXT_PUBLIC_` prefix.

The migration adds timezone-aware daily ship logging, up to two rest days per calendar month, public-profile visibility controls, report storage, and reminder preferences. The ship and rest-day RPCs serialize changes against the account profile so a ship and rest day cannot both be recorded for the same local date. Profile reports are rate-limited in the database by an HMAC of the request IP; set the hosting platform to supply a trustworthy `x-forwarded-for` header.

## Configure Stripe

1. Create recurring monthly ($8) and yearly ($60) Proof Pro prices in Stripe. For local testing, use Stripe test-mode prices.
2. Set `STRIPE_SECRET_KEY`, `STRIPE_PRICE_MONTHLY`, and `STRIPE_PRICE_YEARLY` in the server environment. Keep the secret key server-side.
3. Register `https://www.tryproof.net/api/stripe/webhook` for `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, and `invoice.payment_failed`.
4. Set the endpoint signing secret as `STRIPE_WEBHOOK_SECRET`. The webhook verifies signatures and stores processed event IDs; subscription plan/status data is written only by its server-side service-role client.
5. Configure Stripe's customer portal to allow payment-method updates, plan changes, cancellations, and invoice history.
6. To test locally, use Stripe test keys and prices, set `NEXT_PUBLIC_SITE_URL` to your local app origin, then run `stripe listen --forward-to localhost:3000/api/stripe/webhook`. Put the signing secret printed by the CLI in `STRIPE_WEBHOOK_SECRET`.

Checkout and the billing portal require an authenticated Supabase user. A past-due subscription retains Pro access for up to seven days after its current period ends, with a billing notice and portal link. Webhook requests are verified against the raw request body. Pro state is synchronized only by the server-side Stripe webhook.

## Production notes

- Create a Vercel project from this folder and configure the same environment variables in each deployment environment.
- Set the Supabase project's site URL to your production origin and add production/local callback URLs to its redirect allow-list.
- The public share image is `/api/cards/<username>?format=landscape` (1200×630) or `?format=portrait` (1080×1350). Public profiles expose a canonical `/[username]` URL and an Open Graph image.
- Share cards use the included Proof theme by default. Pro accounts can select the mono/grid themes and remove Proof branding with the card controls.
- Review the generated [`/privacy`](./app/privacy/page.tsx), [`/terms`](./app/terms/page.tsx), and [`/support`](./app/support/page.tsx) content with qualified counsel and replace the support contact address before production.
- The Proof Tree grows category-colored leaves from the shipping log and appears on the dashboard and public profile. Pro adds a monthly canopy report with month-over-month growth, strongest work lane, and next milestone alongside 30, 90, and 365-day shipping analytics, builder XP, levels, and milestone badges. Analytics do not track profile visitors.
- A signed-in account starts with its own database-backed log; the landing-page example is illustrative, not an account.
- Projects and updates are separate from daily ships. Publishing exposes the project and all its updates on a public profile. Pro members can feature projects, choose presentation styles, and print or save a project as a PDF; exports can include private work.
- Community search makes usernames discoverable to signed-in users even when a profile is private; private profile details remain hidden. All signed-in users can join groups, and only current members can read their posts (members may export their own posts after leaving). Custom group creation requires Pro. Group owners can remove posts and members, but removal does not prevent someone from joining again. Deleting a group owner's account also deletes that owner's group and its posts.
- Project owners can invite accepted connections to collaborate. Acceptance gives access to project content and updates; collaborators can edit them, but only the owner can publish, delete or manage invitations. Removing a connection does not automatically remove an existing collaborator: remove project access separately.
- For safety review, authorized Proof staff should regularly inspect `public.community_reports` in the Supabase dashboard, investigate the stored post snapshot and reason, and set `reviewed_at` when handled. The table is inaccessible to normal users. Reports retain the reported username and post text after deletion; define and follow a retention schedule before launch. The app does not yet support banning members or automatically notify staff of reports.
- Pro members can create a shareable portfolio from up to 20 published projects. The selection and order are encoded in the link, so changing them creates a new link rather than updating an existing one. Links only show projects that remain public while the profile and Pro access are active.
- Pro analytics compare project-update counts in adjacent 30, 90, or 365-day UTC windows. Project updates are counted separately from daily ships.

### Optional email reminders

1. Set `RESEND_API_KEY` and a verified sender in `REMINDER_FROM_EMAIL`.
2. Set a long random `CRON_SECRET` in the deployment environment.
3. Schedule an hourly `POST` request to `/api/reminders/send` with the header `Authorization: Bearer <CRON_SECRET>`. The endpoint only sends during each opted-in user's 9 a.m. local hour and skips dates already shipped or marked as rest days.
4. Users opt in from Settings and can unsubscribe through the one-click link included with each message. Reminder delivery requires a verified Resend sender and the scheduler; it is disabled by default.

### Account data controls

Signed-in users can export account data, including owned projects and updates, community connections, memberships, authored posts and submitted reports, as JSON or export ships as CSV, and request account deletion from Settings. Shared project updates are stored with the project, without individual authorship. Deletion cancels an associated Stripe subscription before removing the Stripe customer, avatar files, and Supabase Auth account (related profile/log data cascade); report snapshots remain for safety review. Verify billing and retention requirements before enabling this workflow in production.

## Check the app

```bash
npm run typecheck
npm run build
```

The focused Pro feature tests require Node.js 22.18 or later: `node --test tests/pro-features.test.mjs`.

Run the isolated community authorization tests with `node --test tests/community-db.test.cjs`. These use PGlite and do not connect to Supabase; they supplement, rather than replace, end-to-end testing against a separate Supabase project.

The build and server-rendered public pages work without Supabase or Stripe credentials. Sign-in, account persistence, checkout, portal, reminders, and signed webhook delivery need real provider configuration for end-to-end testing.
