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

Without `KV_REST_API_URL`, data stays in memory and disappears on restart. That store is also not shared across Vercel instances, so a deploy will not keep receipts, spending, or grievances until Supabase is connected. Do not create an Upstash database. Supabase replaces it. See `PLAN.md`.

## Checks

```bash
npm run lint
npx tsc --noEmit
npm run check
npm run build
```
