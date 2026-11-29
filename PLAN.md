# Panchayat portal plan

Repo: https://github.com/shaheeralimm/tn-panchayat-tracker (`main`).
Stack: Next.js 16, Tailwind v4, next-auth (Google), zod. Stitch project: Gram Panchayat Transparency Portal.

Check items off as they are finished: `[x]` done, `[ ]` pending.

## Decisions

- Keep shipping on `main`. Do not open a feature branch for this redesign.
- Database is **Supabase** (Postgres). Upstash KV is not used. `lib/kv.ts` is removed.
- Vercel hosts the app. Connecting the project is a manual step (see the notes at the bottom). Do not add the Upstash integration there.
- There is no real data under the old KV keys, so no migration from `funds` / `expenses` / `grievances`.
- Colours stay as built (primary `#00236f`, container `#1E3A8A`) until a different choice is made. `DESIGN.md` text says primary `#1E3A8A`.

## Done

- [x] Public dashboard `/`, grievance hub `/grievances`, admin console `/admin` (receipts, expenditure, grievance desk, ledger)
- [x] Design tokens, FY switcher, `formatINR`, seal logo, zod APIs, admin allow-list, old-route redirects
- [x] `npm run lint`, `npx tsc --noEmit`, `npm run check`, `npm run build` on 29 Nov 2026
- [x] `main` pushed, including the GitHub MIT `LICENSE`
- [x] Admin mobile section strip (sidebar stays desktop-only; links were unreachable below 1024px)
- [x] `.gitattributes` (`eol=lf`), `README.md`, `.env.example` note that Supabase replaces Upstash

## Still to verify (no new features)

- [ ] Click-through in a browser: ledger filters and pagination, copy-ticket, grievance submit, admin forms, reply panel, work-update modal, and the new mobile admin strip at 390px
- [ ] Google sign-in with real `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXTAUTH_SECRET`, `ADMIN_EMAILS`
- [ ] Set `NEXT_PUBLIC_CONTACT` to the helpdesk number (footer already reads it)
- [ ] Photo upload. Today this needs `BLOB_READ_WRITE_TOKEN` (Vercel Blob). Prefer Supabase Storage when the database moves, so do not buy Blob unless a photo is needed before that

## 1. Supabase, before any new page

The in-memory store will not keep data on Vercel. The app code is wired. These two manual steps are still required before a deployment keeps data.

- [x] Supabase project: `https://adchqhibzppiqrlwhlsr.supabase.co`
- [ ] Run `supabase/schema.sql` once in the Supabase SQL editor
- [ ] Add `SUPABASE_URL` and `SUPABASE_SECRET_KEY` (or the legacy `SUPABASE_SERVICE_ROLE_KEY`) to `.env.local` and to Vercel, then redeploy. The key is server-only
- [x] `lib/store.ts` uses Supabase when those vars are set. Upstash `lib/kv.ts` is deleted. With no keys, local preview stays in memory and still shows sample rows
- [x] `SEED_SAMPLE_DATA=true` loads the sample ledger into an empty Supabase database. Leave it unset so admin-entered data is the only data

## 2. Small additions on the existing screens

Each of these is one change, after Supabase is in.

- [ ] "Hide from public" on a grievance. The public feed currently shows complaint text for reviewed grievances
- [ ] Per-stage timestamps on the grievance timeline (only filed date and last update are stored)
- [ ] Admin voucher / measurement-book upload (today the field is a pasted https link)
- [ ] Rate limit on the admin APIs (grievance submit already has a limit and a honeypot)
- [ ] Optional `proxy.ts` so signed-out users never render `/admin` (pages and APIs already refuse them)

## 3. Not in the current Stitch project

The Stitch file has three screens, and all three are built: public dashboard, grievance hub, admin console. The items below are backlog. They are not screens in the Stitch project today. Do not start one until Supabase saves and loads.

- [ ] Ward and Fund Masters (wards exist only as a fixed list in `lib/wards.ts`)
- [ ] Settings and Access (admin emails are an env var today, `ADMIN_EMAILS`)
- [ ] Gram Sabha Audits
- [ ] Audit and PFMS Sync (a status page only, unless a real PFMS feed exists)

## 4. Designed elements with nothing behind them

Not in this build. Pick up only after section 3, smallest first.

- [ ] Redact-name toggle on public grievances
- [ ] Geo-tag coordinates on a grievance
- [ ] SLA clocks and priority
- [ ] Escalate to BDO
- [ ] Download acknowledgement PDF
- [ ] Financial-year audit PDF
- [ ] Language switcher (EN / HI / TE)
- [ ] Jan Sunwai notice
- [ ] PFMS sync status
- [ ] OTP verification and SMS
- [ ] Whistleblower channel

## 5. Engineering leftovers

- [ ] CI for lint, `tsc`, `npm run check`, and build
- [ ] Colour decision, if `#00236f` should change

## Vercel (manual)

Do this in the Vercel dashboard. The app code does not connect itself.

1. Sign in at https://vercel.com with the GitHub account that owns `shaheeralimm/tn-panchayat-tracker`.
2. Add New Project, import that repository, framework Next.js, root directory `.`. Leave the build command as `next build` and the output as the Next.js default.
3. Environment variables, for Production (and Preview if you want admin there too):
   - `SUPABASE_URL` — `https://adchqhibzppiqrlwhlsr.supabase.co`
   - `SUPABASE_SECRET_KEY` — Supabase → Project Settings → API Keys → secret key (`sb_secret_...`). The legacy `SUPABASE_SERVICE_ROLE_KEY` JWT still works. Server only. Never `NEXT_PUBLIC_`
   - `ADMIN_EMAILS` — comma-separated Gmail addresses allowed to sign in
   - `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` — from Google Cloud, OAuth client, authorized redirect `https://<your-domain>/api/auth/callback/google`
   - `NEXTAUTH_SECRET` — a long random string
   - `NEXTAUTH_URL` — `https://<your-domain>`
   - `NEXT_PUBLIC_SITE_NAME` and `NEXT_PUBLIC_CONTACT` if you want them different from the defaults
   - Leave `SEED_SAMPLE_DATA` unset
4. Skip Upstash / KV and skip Blob for now.
5. Run `supabase/schema.sql` in the Supabase SQL editor, then deploy. Receipts, spending, and grievances persist only after the SQL has been run and the two Supabase variables are present.
