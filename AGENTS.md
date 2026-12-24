# AGENTS.md: Dcastalia Real Estate Landing Page

Read this file before changing anything in the project.

## 1. What this project is

This is a single landing page for **Dcastalia Limited**, a Bangladeshi software and digital agency. It presents Dcastalia's real estate track record: 150+ property brands, live sites, case studies and services. Dcastalia's business development team shares the page with real estate prospects in Bangladesh and abroad. Most visitors are on mobile.

It is a profile/portfolio page, not a sales funnel:
- The hero has no CTA buttons.
- The only persistent CTA is **"Book a meeting"** in the header.

The project has two parts:
- **Public page** at `/`.
- **Admin panel** at `/admin` (Payload CMS). Non-technical staff (1–2 users, no roles) edit all content there.

| | |
|---|---|
| Live | https://dcastalia-real-estate.vercel.app |
| Admin | https://dcastalia-real-estate.vercel.app/admin |
| Repo | https://github.com/shaneaous-emon/dcastalia-real-estate (branch `main`, auto-deploys to Vercel) |
| Vercel project | `dcastalia-real-estate` (team "Md Shaneaous Emon's projects"), functions in `sin1` (Singapore) |
| Database | Neon Postgres (Vercel Marketplace, Singapore), env `DATABASE_URL` |
| Media storage | Vercel Blob store `dcastalia-real-estate-media` (public), env `BLOB_READ_WRITE_TOKEN` |
| Figma source of truth | file `nxS1e2HSinXCHtbgdHMrIB`, page "Landing Page — Real Estate": Desktop v6 `2068:1922`, Mobile v6 `2070:2093`, Dev Spec v6 `2070:3310` |

## 2. Stack

- **Next.js 16** (App Router, Turbopack), React 19, TypeScript (strict)
- **Payload CMS 3.94** inside the same Next app (`@payloadcms/next`), Postgres adapter, Lexical editor (not used yet)
- **GSAP 3 + ScrollTrigger** for scroll and entrance motion
- **Lenis** for smooth scrolling, desktop pointer devices only
- **Plain CSS**: no Tailwind. A single stylesheet `src/app/(frontend)/styles.css` holds the CSS variables / design tokens.
- `@vercel/analytics`
- `@payloadcms/storage-vercel-blob` (active only when `BLOB_READ_WRITE_TOKEN` is set)
- Email: our own small adapter, `src/lib/mailer.ts`, through the Resend API. The key is pasted in the admin (Email alerts) and kept encrypted in the database
- Package manager: **pnpm**

## 3. Folder map

```
src/
  app/
    (frontend)/            public site
      layout.tsx           fonts, metadata (from Site Settings), <Analytics/>
      page.tsx             assembles all sections + JSON-LD (Organization + ItemList)
      actions.ts           submitEnquiry server action (honeypot, time check, rate limit) -> Leads
      styles.css           ALL page styles + design tokens + responsive rules
      opengraph-image.tsx  generated 1200x630 OG image
    (payload)/             Payload admin + REST/GraphQL API (mostly generated, don't hand-edit)
      custom.css           admin brand theme
      admin/importMap.js   GENERATED: run `pnpm generate:importmap` after adding admin components
    robots.ts, sitemap.ts
  collections/             Clients, Works, Testimonials, Leads, Media, Users
  globals/                 PageContent (all section copy), SiteSettings (contact, socials, Google), EmailSettings
  components/
    site/                  one component per section (Header, Hero, HeroPixels, Marquee, Works,
                           Services, ClientWall, Reviews, Contact, Footer, SmoothScroll, ...)
    admin/                 the admin's own screens: SideNav (menu), Home, PageHead (screen headings), Cells and
                           PictureCell (list columns), EmailPanel, LeadActions, ClientTools, ShareList
    BrandMark.tsx          Dcastalia mark (currentColor)
  lib/
    getData.ts             one cached loader for the whole page (Payload Local API)
    img.ts                 picks the ready-made or uploaded sizes of a picture (page and admin lists)
    revalidate.ts          afterChange hooks -> revalidatePath('/') (on-demand ISR)
    clientLinks.ts         bestLink(), whatsappList(), CSV parse/export, slugify
    motion.ts              gsap + ScrollTrigger registration, EASE, prefersReducedMotion
    access.ts              loggedIn / publishedOrLoggedIn
    sections.ts            the page's sections, top to bottom: menu, Home and editors all read this list
    budget.ts              amounts, wording ("BDT 1 to 1.5 lakh") and checks of the budget bar (`site/Budget.tsx`)
    reply.ts               what the client sees of an enquiry (rows, reference number) and the ready reply for email and WhatsApp
    files.ts               what visitors can attach (`site/Files.tsx`); type is read from the bytes
    enquiryByToken.ts      the client's own page `/enquiry/[token]` and its card for WhatsApp; never shows phone or email
    mailer.ts, phone.ts    enquiry alerts and "Forgot password" emails; WhatsApp number format
  content/
    data.ts                starter content: clients in the Figma sequence (verified links, logo files),
                           selected work, quotes
    sync.ts                seedContent() for an empty DB, updateContent() one-off update for a live DB
  migrations/              Postgres migrations (committed, run on every Vercel build).
                           `*_v1_2_content.ts` is a data-only migration that calls updateContent()
  payload.config.ts
  payload-types.ts         GENERATED: run `pnpm generate:types` after schema changes
scripts/
  seed.ts                  seeds starter content ONLY into an empty DB
  local-db.mjs             embedded Postgres for local dev
  version.mjs              save / restore a version's content and media (see _versions.md)
public/img                 GENERATED by scripts/build-images.mjs: web sizes of the covers and logos
seed/logos                 client logos (transparent PNG, trimmed). `logo-*.png` are exported from the Figma
                           file "DC - Real Estate Branding" (logo carousel), in the client's own colours
seed/covers                Selected work covers: `*-v2.7.webp`, supplied by the user (full-size originals: `Selected-Work-Originals`
                           on the PC and in Google Drive, DC Claude Brain / Internal-Projects / real-estate-landing-page)
_versions.md, _backups/    version log; saved content + media per version (`scripts/version.mjs`, not in git)
```

## 4. Page sections (top to bottom)

1. **Header** (fixed): the supplied text logo only, no icon (`Wordmark.tsx`, from `public/brand/dcastalia-wordmark-*.svg`; never redraw or retype it); transparent over the dark hero; turns white with blur after 80px of scroll. Nav: Work, Services, Clients, Contact, plus "Book a meeting" (link comes from Site Settings → meetingUrl). Below 1024px it collapses to a full-screen dark menu.
2. **Hero** (dark `#171A1C`), copy left, pixels right:
   - H1 "Digital flagship partner for / iconic real estate brands." (58px at most; 8vw on phones so each line fits). The second line is grey. Subtitle below.
   - Pixels (`HeroPixels.tsx`, engine in `src/lib/pixels.ts`): the same points form the project (towers), its website, its sales software (chart and buyers in three stages, the view the user chose) and its app. Words are hand-drawn `GLYPHS`, never a font: fonts differ per computer (the user's PC has Graphik) and turn unreadable at this size. Plain WebGL without a library; it loads after the words. It moves on every 5s, a click on a name holds it for 12s, and a pause button stops it. Reduced motion: no movement, the names still work. No WebGL: a still picture (`public/brand/hero-pixels.webp`). `frameFor()` fits each shape to any canvas size, so change the box in CSS, not the camera. The names come from the admin (`heroPixelLabels`, one per line, this order).
   - No client's project, logo or data in this picture, and no construction drawing: the user asked for the hero to show a software company that works for real estate.
   - 3 counters (17+, 150+, 250+) in a slim row on the bottom edge.
   - From 1024px wide the hero is the first screen (`min(100svh, 800px)`). Check 1366x768, 1280x720 and 390 after any change here. On phones the pixels come first, then the words, then the counters in one row.
3. **Marquee** "Trusted by 150+ real estate brands": two rows moving in opposite directions (40s; 30s on mobile). Logos are grey by default and turn original colour on hover; hovering also pauses the row. Clients appear here when `inMarquee = true`.
4. **Selected work** (`#work`, paper `#F4F5F5`): 20 projects, all visible, in one compact grid shared by both designs (`WorkGrid.tsx`): 4 in a row from 720px, 2 on phones, only the name (plus link type on desktop) under each. Keep the count a multiple of 4. Thumbnails are case-study style covers (a designed mockup), never a plain homepage screenshot.
   - No scroll-linked motion here. How many show first (desktop / phones) and the phone layout are set in the admin; the rest open with "Show more".
5. **Services** (`#services`, dark): 3 short groups worded for real estate (Brand & launch, Websites, Software & apps), each a title and three or four items of a few words. Keep it short.
   - Desktop: three columns; title and list share rows (CSS subgrid) so the lists line up when a title wraps.
   - Mobile: accordion with one group open at a time.
6. **Client wall** (`#clients`, paper):
   - Cards have a white logo box (logo in original colours), a name, and text links (Visit site / Case study / Behance). A link shows only if its URL exists.
   - Logo size is optical, not a fixed box: `ClientLogo.tsx` sizes each logo from its aspect ratio so wide wordmarks and compact emblems carry the same visual weight (`--logo-k` scales it per breakpoint).
   - Logo tiles are always white. Never use a dark tile: use the colour-on-white version of the logo.
   - The order is the admin order (Clients list, drag and drop). It was seeded from the Figma logo carousel.
   - A client with no logo shows its name as a text wordmark.
   - "Archive" shows only when `archived = true`.
   - Shows 16 cards on desktop and 10 on mobile, then a "Show all 150+ brands" button.
7. **Reviews** (white):
   - Rating/award strip with 4 tiles.
   - Review slider (`lib/useSlider.ts`, shared with `/b`): 3 cards visible on desktop with arrows, 2 on tablets, swipe on phones, and a thin position bar. It moves on by one card every 6.5s while on screen, waits while the pointer or focus is on the row, stops for good once the visitor moves it, and is off for reduced motion.
   - 13 real estate reviews, each the headline line of a verified review on clutch.co/profile/dcastalia. Add more only from there or from the client; never write one.
   - Video testimonial type is reserved for later (no client video reviews exist yet).
8. **Contact** (`#contact`, dark): phone and email, a form (Name, Company, Phone/WhatsApp, Email, "What do you need?" select, message, attachments, budget bar), "Send enquiry", and an "or chat on WhatsApp" text link. The select is a real `<select>`: desktop Chrome and Edge open our own styled panel (`appearance: base-select`), other browsers the system list in matching colours, phones their own picker.
9. **Footer**: © line, address, social links (empty URLs are hidden).

### Design option B (`/b`, draft, noindex)

The same content from the same admin, in a different design, for the user to compare with `/`. Components in
`src/components/site-b/`, styles in `src/app/(frontend)/b/b.css` (everything scoped under `.b`). The hero building
takes covers from Works and logos from Clients with `inMarquee`, in admin order; its layout is `PLAN` in `HeroB.tsx`.
If B is chosen, move its page to `/` and drop `noindex`; if not, delete the two folders. The enquiry form
(`site/EnquiryForm.tsx`) is shared by both.

## 5. Design system (do not drift from this)

- **Colours:**

  | Token | Value |
  |---|---|
  | ink | `#171A1C` |
  | ink-2 (cards on dark) | `#1F2326` |
  | white | `#FFFFFF` |
  | paper | `#F4F5F5` |
  | slate | `#454F54` |
  | mute (small text, AA-adjusted from brand `#6B7479`) | `#5F686D` |
  | grey (second lines of headings) | `#8A9499` |
  | soft | `#ABB5BA` |
  | line | `#E4E7E8` |
  | teal (focus only) | `#2E6B6B` |

  No lime, no gradients (except the marquee edge-fade mask).
- **Font:** Graphik if installed on the device, otherwise Hanken Grotesk (self-hosted via `next/font/local`). Weights: 300 for display text, 400 for body, 500 for labels. Never use all-caps eyebrow labels.
- **Section titles:** 64px Light, line-height 1.04, letter-spacing −2.5px. Tablet sizes are 56px and 48px; mobile is 32px with −1.5px. Line 1 is ink and line 2 is grey; the admin stores the break as `\n`.
- **Spacing:** desktop sections use 128px vertical and 80px side padding, max content width 1280. Mobile uses 56 / 20. Header-to-content gap is 64 (mobile 28); Selected work uses 72 / 40.
- **Breakpoints:** 1279, 1023, 767 (max-width).
- **Client card:**
  - Logo box: 170px tall (112 on mobile).
  - Footer padding: 20/22 (14/16 on mobile).
  - Name slot: fixed 42px (37 on mobile). Name 16px Medium (14 on mobile).
  - Links: 13px (12 on mobile), gap 18. On mobile the links stack.
  - Hover: card lifts with a soft shadow; links turn dark and underlined.
- **Motion:**
  - One easing everywhere: `cubic-bezier(0.16,1,0.3,1)` (GSAP `expo.out`).
  - Hero: pixels rise into the towers over 1.7s, change shape in 1.9s; H1 lines rise from a mask with a 120ms stagger; counters count from 0 over 1.4s once while the top rules draw (scaleX) 150ms apart.
  - Works: no scroll motion, covers only zoom to 1.03 on hover. No parallax that moves layout: never animate a column, card or section with scroll (it caused overlaps). Scroll-linked motion must stay inside an `overflow: hidden` frame.
  - Everything must respect `prefers-reduced-motion`.
  - Avoid generic fade-up-on-every-section effects.
- **Performance budget:** mobile Lighthouse ≥ 95, LCP < 2.5s, CLS < 0.1. Current results: 97 on mobile, 99 on desktop, SEO 100.
  - Do not delay the H1 with opacity: 0 on mobile, because it hurts LCP.

## 6. Content model (admin)

**Collections**
- **Clients**: `name`, `logo` (Media), `liveUrl`, `caseStudyUrl`, `behanceUrl`, `archived`, `inMarquee`, `published`.
  - `orderable: true`: rows are drag-and-drop sorted, and the page sorts by `_order`.
  - The list view has **ClientTools**:
    - **Copy for WhatsApp**: a numbered list of names, each with its best link (live, then case study, then Behance; none = name only).
    - **Import CSV**: upserts by name.
    - **Upload logos**: matches file name to client name.
    - **Download CSV**.
- **Works**: `name`, `description`, `thumbnail`, `linkType` (live/case/behance), `url`, `published`, orderable.
- **Testimonials**: `type` (text/video), `quote`, `video`, `author`, `role`, `company`, `source`, `rating`, `published`, orderable.
- **Leads** (shown as "Enquiries"): submitted by the server action only, never via the public API. Fields: `budget` (readable text, only amounts that are on the bar are accepted), `status`, `notes`, `alert` and `alertNote` (what happened to the email). After the visitor gets the answer, `alertEnquiry()` emails every address in EmailSettings; a failed email never loses the enquiry.
- **Media**: uploads go to Blob in production. Image sizes: thumb 480, card 960, large 1600.
- **Users**: auth, no roles.

**Globals**
- **PageContent**: a switch for each section (`showWork` etc.), the names in the top menu (empty = not in the menu), the choices in the form (`formNeeds`), whether email is required, the budget bar (switch, label, amounts in BDT and USD), every heading, subtitle, counter, service group, rating tile and form text on the page.
- **SiteSettings**: phone, email, WhatsApp, address, header button name and link, socials, title and text for Google, canonical URL (empty = the page's own address).
- **EnquiryFiles** (`enquiry-files`): files from the form, readable only when signed in, created only by the server action.
- **EmailSettings**: recipients (default emon@dcastalia.com, turzo@dcastalia.com), the automatic email to the client (off while the sender is `@resend.dev`; words with links are left out of it, at most 3 a day per address), sender name in the inbox ("Client enquiry"), the reply text with `{name}` and `{enquiry}`, sender address, and the encrypted Resend key (`keySecret`, never readable through the API). Endpoints `status`, `connect`, `test`, `disconnect` are for signed-in staff only. With the sender `onboarding@resend.dev` Resend only delivers to the address of the Resend account itself; other recipients need a verified domain.

**The admin's look and rules**
- The menu lists the page's sections in page order, not Payload's collections (`admin.group: false` hides those). Add a section to `SECTIONS` in `lib/sections.ts` and it appears in the menu and on Home.
- `/admin/globals/page-content?section=work` opens one section of the long form; `PageHead` clicks its tab and the tab strip is hidden.
- Plain words everywhere: no technical terms, no file names or raw links in lists. Switches and the status can be changed in the list itself.
- Colours are the `--dre-*` tokens in `custom.css`, with a light and a dark set. Check both, and 390, 768, 1366 and 1707 wide.

**Behaviour**
- Every collection and global has an `afterChange` hook that calls `revalidatePath('/')`, so saving in the admin updates the live page within seconds.
- The page is static with `revalidate = 3600` as a fallback.

## 6b. Images

- The page never uses Vercel's image service (`images.unoptimized`). Its monthly limit is shared by every project in the account; when it ran out on 2026-12-23 pictures failed with `402 OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED`.
- `pnpm images` turns `seed/covers` and `seed/logos` into sharp WebP sizes in `public/img` plus `src/lib/images.json`. Run it after adding or changing a file there and commit the result.
- `img()` in `getData.ts` uses those when the media file is the same one (name and byte size; for a WebP name and picture size, because Payload saves it again); an image uploaded in the admin uses the sizes Payload made for it (480, 960, 1600).
- Use `Cover.tsx` / `ClientLogo.tsx`, not `next/image`.

## 7. Local development (Windows)

```bash
pnpm install
copy .env.example .env      # set DATABASE_URL, PAYLOAD_SECRET (any long string), NEXT_PUBLIC_SERVER_URL=http://localhost:3000
pnpm db:local               # optional: embedded Postgres on :5432, db "dre" (keep this terminal open)
#   DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/dre
pnpm dev                    # http://localhost:3000 and /admin (create first user on first visit)
pnpm seed                   # optional: starter content (only if DB is empty)
```

In development (`NODE_ENV !== production`), Payload pushes schema changes to the database automatically. **Never point local dev at the production Neon database.**

## 8. Changing the schema (IMPORTANT)

Production does **not** auto-push the schema. Every Vercel build runs `pnpm vercel-build`:

```
payload migrate  ->  pnpm seed (only fills an empty DB)  ->  next build
```

After any change to collections, globals or fields:
1. `pnpm generate:types`
2. If you added or removed admin components: `pnpm generate:importmap`
3. Create a migration **with a dummy Blob token**, so the Blob plugin's `_objectkey` column stays in the schema snapshot:
   `BLOB_READ_WRITE_TOKEN=vercel_blob_rw_dummy_x pnpm payload migrate:create <name>`
   (PowerShell: `$env:BLOB_READ_WRITE_TOKEN="vercel_blob_rw_dummy_x"; pnpm payload migrate:create <name>`)
4. Commit the new files in `src/migrations/`.
5. Run `npx tsc --noEmit` and `pnpm build` before pushing.

A missing migration means the production build fails with `errorMissingColumn`.

## 9. Deploying

- Push to `main` and Vercel builds and deploys production automatically.
- Production env vars on Vercel:
  - `DATABASE_URL` (Neon, plus related `DATABASE_*` vars)
  - `PAYLOAD_SECRET`
  - `NEXT_PUBLIC_SERVER_URL=https://dcastalia-real-estate.vercel.app`
  - `BLOB_READ_WRITE_TOKEN`
  - optional `RESEND_API_KEY` (wins over the key saved in the admin)
- When a custom domain or `dcastalia.com/real-estate` is added:
  - update `NEXT_PUBLIC_SERVER_URL`.
  - a subfolder setup needs a rewrite on the main dcastalia.com server.

## 10. Rules for agents

- Match the Figma v6 design and the tokens above. Do not restyle, rename sections or change copy unless asked. Copy lives in the admin, not in code.
- Keep everything editable from the admin. New text or images go into a collection or global, never hard-coded.
- Do not invent client URLs, testimonials, numbers or awards. Leave fields empty and tell the user.
- Do not mix in other client projects or the Digitomark brand. This is Dcastalia only.
- Keep it mobile-first and test at 390, 768, 1280 and 1440 widths.
- Keep accessibility:
  - visible focus states
  - aria labels on icon buttons
  - alt text from Media
  - tap targets ≥ 24px
- Keep `prefers-reduced-motion` working and the performance budget green.
- Small commits with clear messages. Never commit `.env` or secrets.

## 11. Open tasks / known gaps

1. **Clients.** 69 clients, all with logos, in the Figma sequence. "Visit site" appears only when the live site is Dcastalia's work (credit on the site, or linked from Dcastalia's case study). No link while a site is under construction or when another agency is credited.
2. **Selected work covers.** 20 projects, all with the covers the user supplied on 2026-12-24 (`*-v2.7.webp`). Do not redraw them. Brissie, Green Land and Besthome are held back (`WORKS_HELD_BACK`).
3. **Social URLs:** check LinkedIn/Facebook/Instagram in the admin. The Clutch link is set (it redirects to clutch.co/profile/dcastalia).
4. **Logos** are PNG exports. Swap in SVGs when available ("Upload logos" button).
5. **Graphik webfont:** if the licence allows, add `.woff2` files to `public/fonts` and point the `@font-face` rules at them.
6. **Enquiry emails:** ready; the user connects his free Resend account once in admin > Email alerts.
7. **Vercel Web Analytics:** enable in the dashboard (Analytics tab).
8. **Video testimonials:** the schema has a `type: video` option; the UI does not render it yet. As of 2026-12-23 there are no client video reviews on Clutch, dcastalia.com or the YouTube channel (only project showcase films).
9. **Optional:** move to `dcastalia.com/real-estate` or a subdomain.
