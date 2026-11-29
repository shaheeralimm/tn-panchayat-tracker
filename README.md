# Pakkana Panchayat

Public transparency site for panchayat funds and citizen grievances. Next.js 16, Tailwind v4, Google sign-in for admins.

The live design is the Stitch project **Gram Panchayat Transparency Portal**. Work continues on `main`: https://github.com/shaheeralimm/tn-panchayat-tracker

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Admin is http://localhost:3000/admin.

Without `SUPABASE_URL` and `SUPABASE_SECRET_KEY` (or the legacy `SUPABASE_SERVICE_ROLE_KEY`), data stays in memory and disappears on restart. Run `supabase/schema.sql` once in the Supabase SQL editor, then set both variables. The secret key stays server-only. Admin sign-in is NextAuth with Google, not Supabase Auth. See `PLAN.md`.

## Checks

```bash
npm run lint
npx tsc --noEmit
npm run check
npm run build
```
