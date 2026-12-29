# F-Shujaa

An e-learning platform for tech skills, built for students with limited data. Next.js 16, PostgreSQL, Prisma and Clerk.

## Set up

You need Node.js 22 or newer.

```bash
npm install
npx vercel link            # choose the fshujaa project
npx vercel env pull .env   # replaces your local .env
npx prisma migrate deploy
npx tsx scripts/seed.ts    # categories and levels, run once
npm run dev
```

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
| `RESEND_API_KEY`, `EMAIL_FROM` | Email reminders (Resend) | Optional |
| `AT_API_KEY`, `AT_USERNAME`, `AT_SENDER_ID` | SMS reminders (Africa's Talking) | Optional |
| `APP_URL` | Site address used in reminders, if it isn't the main Vercel domain | Optional |
| `OPENAI_API_KEY` | AI tutor and lesson summaries | Optional |
| `AI_DAILY_LIMIT` | AI requests each person can make per day (20 if unset) | Optional |

## Before real students join

- Have someone qualified check the drafts in `app/(home)/privacy/page.tsx` and `app/(home)/terms/page.tsx` against Kenyan law, and agree a refund policy.
- Reported posts wait for you on `/admin`.

## Checks

`npm run lint`, `npx tsc --noEmit` and `npm test`. GitHub runs these on every pull request, and applies the migrations to an empty database.

## Where things are

- `/admin` approves instructors and courses. `/admin/reports` is the impact report.
- `/teach` is where people apply to become instructors.
- `lib/i18n/sw.ts` holds the Kiswahili text. Anything missing shows in English.
- `public/sw.js` makes saved lessons work offline.
- `app/api/cron/reminders` sends reminders daily, on the schedule in `vercel.json`.
