# Panchayat portal: Civic Bento redesign plan

Branch: `design/stitch-civic-bento`. Stack: Next.js 16 (App Router, Turbopack), Tailwind v4, next-auth (Google), Upstash KV (in-memory when `KV_REST_API_URL` is empty), zod, Vercel Blob.

Check items off as they are finished: `[x]` done, `[ ]` pending.

## Done

- [x] Design tokens from the Stitch config in `app/globals.css` (colors, type scale, spacing, tabular numerals)
- [x] Public dashboard `/` (KPI bento, fund-source bars, sector spending, searchable/filterable ledger, CSV export, print, proof modal)
- [x] Financial year switcher in the navbar (`?fy=`) driving KPIs, bars and ledger
- [x] `formatINR` (en-IN, lakh/crore grouping) in `lib/utils.ts`
- [x] Citizen Grievance Hub `/grievances` (form, category tiles, ticket generator `GRV-YYYY-NNN`, copy button, tracker by ticket or mobile, 4-stage timeline, public feed with tabs)
- [x] Admin console `/admin` (sidebar shell, receipt form, expenditure form, grievance desk with inline reply, ledger tables with update/delete, recent activity)
- [x] Backend: `/api/grievances`, `/api/track`, `/api/admin/{receipts,expenditures,grievances}`, all zod-validated, admin routes 403 for anyone not on `ADMIN_EMAILS`
- [x] Models: FundReceipt, Expenditure, Grievance (with `subject`), seed data for empty in-memory store
- [x] Seal logo (`public/logo.png`, `app/icon.png`) in navbar, footer, admin, sign-in
- [x] Old routes (`/funds`, `/wards`, `/about`, `/grievance/*`) redirect
- [x] Dev fix: Turbopack error `next/font/google queries have exactly one entry` came from `Plus_Jakarta_Sans` with `weight: ["600","700"]`; switched to the variable font (no `weight`)
- [x] Checks: `npm run lint`, `npx tsc --noEmit`, `npm run check` (unit checks in `lib/grievance.check.ts`), `next build`

## Pending: verify

- [ ] Click-through test in a real browser: ledger filters and pagination, copy-ticket button, form submit, admin forms, reply panel, work update modal (only API and server render were tested)
- [ ] Mobile layout at 390px (headless screenshot could not render narrow widths); admin sidebar is hidden below 1024px with no mobile nav yet
- [ ] Real Google sign-in with `GOOGLE_CLIENT_ID/SECRET`, `NEXTAUTH_SECRET`, `ADMIN_EMAILS` set (tested only with a hand-made session cookie)
- [ ] Photo upload with a real `BLOB_READ_WRITE_TOKEN`
- [ ] Upstash KV against a real database (only the in-memory store was exercised)

## Pending: product decisions and features

- [ ] Old data: new KV keys are `receipts:v2`, `expenditures:v2`, `grievances:v2`. Anything stored under the old keys (`funds`, `expenses`, `grievances`) is not shown; write a one-off migration if real data exists
- [ ] Admin mobile navigation (top strip or drawer for the sidebar links)
- [ ] Admin: upload voucher/measurement-book files (today it is a pasted https link)
- [ ] Per-stage timestamps for the grievance timeline (only filed date and last update are stored)
- [ ] Public feed shows complaint text for reviewed grievances; confirm this is acceptable or add a "hide from public" flag
- [ ] Pages in the design with no backend yet: Ward and Fund Masters, Audit and PFMS Sync, Settings and Access, Gram Sabha Audits
- [ ] Design elements left out because nothing backs them: OTP verification and SMS, whistleblower channel, redact-name toggle, geo-tag coordinates, SLA clocks and priority, escalate-to-BDO, download acknowledgement PDF, FY audit PDF, language switcher (EN/HI/TE), Jan Sunwai notice, PFMS sync status
- [ ] Footer and contact: set `NEXT_PUBLIC_CONTACT` for the helpdesk number
- [ ] Colour decision: HTML uses primary `#00236f` (container `#1E3A8A`), `DESIGN.md` text says primary `#1E3A8A` and canvas `#F8FAFC`; current build follows the HTML

## Pending: engineering

- [ ] Add a basic test runner or CI step for lint, tsc, `npm run check`, build
- [ ] Rate limits and honeypot are in place for grievances; add admin-route rate limiting if the site goes public
- [ ] Optional: `proxy.ts` (middleware) to block `/admin` for signed-out users before render (pages and APIs already check the session)
- [ ] Line endings: Windows warns LF will become CRLF; add a `.gitattributes` (`* text=auto eol=lf`)
- [ ] Update `.env.example` (`SEED_SAMPLE_DATA`) and write a short README for setup
- [ ] Open a PR from `design/stitch-civic-bento` into `main` and merge
