# F-Shujaa

An e-learning platform for tech skills, built for students with limited data. Next.js 16, PostgreSQL, Prisma and Clerk.

## Run it on your computer

You need Node.js 22 or newer and [Docker](https://docs.docker.com/engine/install/ubuntu/).

```bash
npm install
npm run setup   # starts PostgreSQL in Docker, creates the tables, and writes .env.local
npm run dev     # http://localhost:3000
```

- You also need your Clerk **development** keys in `.env` or `.env.local`. Setup tells you if they're missing.
- Uploaded files are saved in `.local-files`. YouTube videos work, and uploaded videos need Mux keys.
- `npm run sample` fills the site with five free courses and a few examples. Sign up on the site with your admin email first. The text is in `lib/sampleData`. The live site does this once by itself. Remove it under **Admin → Courses**.
- After restarting your computer, run `npm run setup` again. `npm run db:stop` stops the database.
- `docker compose down -v` deletes the local database for good.

## The live database

The live site uses Neon, connected to the `fshujaa` project in Vercel for **Production** only. Each time the live site is deployed, `scripts/prepare-live.mjs` creates or updates its tables before the build. If that fails, the build stops and the current site stays up. Test deployments never touch the live database.

## Services and settings

Add these in Vercel under Settings → Environment Variables, then redeploy.

| Variable | What it's for | Needed? |
|---|---|---|
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED` | PostgreSQL. Set for you when you connect Neon | Yes |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Sign-in (Clerk) | Yes |
| `ADMIN_EMAILS` | Who can approve instructors and courses. Separate emails with commas | Yes |
| `BLOB_READ_WRITE_TOKEN` | Files (Vercel Blob). Create a **private** store and connect it | Yes |
| `MUX_TOKEN_ID`, `MUX_TOKEN_SECRET` | Uploaded videos (Mux) | For uploads |
| `PAYSTACK_SECRET_KEY`, `PAYSTACK_WEBHOOK_SECRET` | M-Pesa and card payments. Webhook: `/api/payments/webhook` | For paid courses |
| `CRON_SECRET` | Protects the daily reminder job. Any random text of 16+ letters and numbers | For reminders |
| `RESEND_API_KEY`, `EMAIL_FROM` | Emails (Resend): parent permission, grades, live classes, announcements, reminders, and alerts to you when something breaks | Needed before under-18s join |
| `AT_API_KEY`, `AT_USERNAME`, `AT_SENDER_ID` | SMS (Africa's Talking): parent permission and reminders | Optional |
| `APP_URL` | Site address used in messages and search engines, if it isn't the main Vercel domain | Optional |
| `OPENAI_API_KEY` | AI tutor and lesson summaries | Optional |
| `AI_DAILY_LIMIT` | AI requests each person can make per day (20 if unset) | Optional |

## Roles

| Role | Can do |
|---|---|
| Admin | Everything: users, approvals, reported posts, learning paths and reports. Admins can also teach |
| Instructor | Manage their own courses, students and groups. An admin approves them and their first publication of each course |
| Student | Learn, join groups and earn certificates. Everyone starts here |

The main admins are set with `ADMIN_EMAILS` and can't be removed on the site. Admins change other people's roles at `/admin/users`. Permissions are defined in `lib/permissions.ts`, and what admins do is recorded at `/admin/log`.

## How students' data is protected

Requests that work with a student's own data run through `asUser()` (`lib/asUser.ts`). It switches to a restricted PostgreSQL role, and row-level security then hides everyone else's rows. That role can't read lesson content or quiz answers, or write grades, progress, payments or certificates.

Plain `db` skips those rules. Use it only for work that crosses people, such as teaching, staff pages and payments, and check permissions first. A new table needs its own `ENABLE ROW LEVEL SECURITY` and policies in its migration, and `npm run test:db` fails without the first.

## Before real students join

- Have someone qualified check the drafts in `app/(home)/privacy/page.tsx` and `app/(home)/terms/page.tsx` against Kenyan law, and agree a refund policy.
- Reported posts wait for you on `/admin/posts`.

## Running the site

- **Refunds:** `/admin/payments`. In Paystack, keep the webhook pointed at `/api/payments/webhook`, which also receives refund updates. Test one with test keys first, and ask Paystack how M-Pesa refunds work for your account.
- **Parent permission:** students under 18 can't start until a guardian agrees through the link we send. `/admin/consents` is for signed paper forms.
- **Errors:** `/admin/errors` lists unexpected failures from the last 30 days, and the main admins get an email. Point a free uptime monitor at `/api/health` to hear when the site is down.
- **Messages:** `/admin/messages` holds what people send from `/contact`.
- **Social media:** add your links at the top of `components/home/Footer.tsx`.
- **Request limits:** `lib/rateLimit.ts`.

## Checks

`npm run lint`, `npx tsc --noEmit` and `npm test`. `npm run test:db` checks row-level security on a migrated test database. GitHub runs all of these on every pull request, and applies the migrations to an empty database.

## Where things are

- `/admin` approves instructors and courses. `/admin/reports` is the impact report.
- `/admin/paths` puts courses in order as learning paths.
- `/instructor/groups` is where instructors follow a class or centre. Members join with a code at `/groups`.
- A lesson gets a code editor when its "Code practice" field is filled in. Student code runs in a sandboxed frame (`lib/practice.ts`).
- Points, streaks and badges are worked out from progress in `lib/achievements.ts`, not stored.
- `/teach` is where people apply to become instructors.
- `lib/i18n/sw.ts` holds the Kiswahili text. Anything missing shows in English.
- `public/sw.js` makes saved lessons work offline.
- `app/api/cron/reminders` sends reminders daily, on the schedule in `vercel.json`.
