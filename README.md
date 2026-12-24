# Dcastalia — Real Estate Landing Page

Profile-style landing page for Dcastalia's real estate clients, with a built-in admin panel.

- **Frontend:** Next.js 16 (App Router), GSAP + ScrollTrigger, Lenis (desktop smooth scroll)
- **Admin / CMS:** Payload CMS 3, running inside the same Next.js app at `/admin`
- **Database:** PostgreSQL (Supabase or Neon)
- **Media:** Vercel Blob (local disk in development)
- **Hosting:** Vercel

## What the admin manages

| Area | Where |
| --- | --- |
| Client wall (150+ brands): name, logo, live / case study / Behance links, archive flag, marquee flag, drag-and-drop order | **Content → Clients** |
| Copy the client list for WhatsApp (numbered, best link per client) | Button on top of **Clients** |
| Import / export clients as CSV, bulk-upload logos by file name | Buttons on top of **Clients** |
| Selected work (20 projects: cover, name, link, order) | **Content → Selected work** |
| Testimonials (text now, video type reserved) | **Content → Testimonials** |
| Every heading, hero counters, services list, ratings & awards, form texts | **Content → Page content** |
| Phone, email, WhatsApp, address, meeting link, socials, SEO title/description | **Settings → Contact & SEO** |
| Contact-form enquiries with status and notes | **Enquiries** |
| Admin users (1–2 people, no roles) | **Settings → Users** |

Saving anything in the admin rebuilds the page within seconds (on-demand revalidation).

### CSV format

```
name,liveUrl,caseStudyUrl,behanceUrl,archived,inMarquee,published
Sheltech,https://...,,,no,yes,yes
```

Rows are matched by name: existing clients are updated, new ones are added. A template is at `/admin-help/clients-template.csv`.

### Bulk logo upload

Name each file after the client (`sheltech.svg`, `rupayan-housing-estate.png`) and select them all with **Upload logos**. SVG or transparent PNG works best.

## Local development

```bash
pnpm install
cp .env.example .env          # fill DATABASE_URL and PAYLOAD_SECRET
pnpm db:local                 # optional: starts an embedded Postgres on :5432
pnpm dev                      # http://localhost:3000 and /admin
SEED_ADMIN_EMAIL=you@dcastalia.com SEED_ADMIN_PASSWORD='...' pnpm seed
```

`pnpm seed` loads the approved v6 content (35 client logos exported from Figma, 6 selected works, 3 Clutch quotes). It is safe to re-run.

## Deploying (Vercel)

Environment variables: `DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`, `BLOB_READ_WRITE_TOKEN` (connect a Blob store), optional `RESEND_API_KEY`. Enquiry emails are normally connected in the admin (Email alerts), without any server setting.

The build command `pnpm vercel-build` runs database migrations (`payload migrate`), seeds the starter content into an empty database (first deploy only), then runs `next build`. On first visit to `/admin` Payload asks you to create the first admin user. After changing collections, create a migration locally with `pnpm payload migrate:create <name>` and commit it.

## Serving it at dcastalia.com/real-estate

Add a rewrite on the main dcastalia.com server (or its Vercel project) that proxies `/real-estate` to this deployment, and set `NEXT_PUBLIC_SERVER_URL` and the canonical URL (Settings → Contact & SEO) accordingly. A subdomain (e.g. `realestate.dcastalia.com`) works with no extra setup.

## Brand notes

- Font: **Graphik** is used when installed on the visitor's device; the site ships Hanken Grotesk as the web fallback. To serve Graphik itself, add the licensed `.woff2` files to `public/fonts` and point the `@font-face` rules in `src/app/(frontend)/styles.css` at them.
- One easing curve everywhere: `cubic-bezier(0.16, 1, 0.3, 1)`. All motion respects `prefers-reduced-motion`.
