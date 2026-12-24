# Versions: Dcastalia Real Estate landing page

| Version | Date | What changed | Status |
|---|---|---|---|
| v1.0 | 2026-11-28 | First live version: landing page with Payload admin, 35 clients, 8 selected works (homepage screenshots). Commit `d3824e5`. | Confirmed, live until v2.2 |
| v1.1 | 2026-12-23 | Selected work covers changed to case-study style (6 Behance covers + 6 device mockups), 4 works added (12 total). 43 real estate clients added (78 total), 19 with logos. Logo sizing fixed (optical sizing, dark tile for white logos). Services rewritten around real estate problems. | Draft, replaced by v1.2 (never deployed) |
| v1.2 | 2026-12-23 | Clients rebuilt from the Figma file "DC - Real Estate Branding": 67 logos in the carousel sequence (plus Swadesh Properties and Asian Town Development kept at the end), all on white tiles, dark tiles removed. 16 clients added in v1.1 that are not in the Figma list were taken out again. Services shortened to three simple groups. Scroll parallax that moved the work columns and hero art removed (it overlapped the "Show more" button); covers now drift only inside their own frame. Six covers remade (client headline, laptop and phone). Tablet fixes: services lists aligned, reviews header. Marquee logos load up front. | Draft, local only |
| v1.3 | 2026-12-23 | Selected work: 18 projects. 14 use Dcastalia's own Behance covers (8 newly added: Sanmar, JCX, Sheltech, Rupayan City, Coral Reef, Kopotakkho, Rancon, Rangs); 4 without a Behance case study (Infinity, Signature11, Edison, Anwar) have new scene covers with the real site on screen. Client links corrected: live sites added (Kopotakkho, Mutual Living, ACTS Asset, Brissie, Rangs), 8 Behance links added, live links removed where another agency is credited or the new site is not up (GLG, Shanta, Amin Mohammad, Swadesh, Purbachal East Wood, Bhaiya). Version save/restore tool added. | Draft, local only |
| v2.0 | 2026-12-23 | Second page design (option B) at `/b`, same admin content as `/`. Hero is a building at night whose lit windows are the covers and client logos; work in uneven pairs; services as a cutaway of floors and rooms; clients as a searchable directory; enquiry form on a light panel. `/` is unchanged from v1.3. | Draft, local only |
| v2.1 | 2026-12-23 | Selected work rebuilt in both designs as one compact grid (4 in a row, 2 on phones, name only, no scroll motion). 20 projects in the agreed order, Fortress first; Brissie, Green Land and Besthome unpublished, still in the client list with their links. New scene covers for Fortress, Concord, ACE and Mirana; Formonic uses its own Behance cover. Hero of option B follows the new order and no longer repeats a brand. Lighter image markup, better contrast and tap sizes in design A. | Draft, local only |
| v2.2 | 2026-12-23 | Enquiry form: the "What do you need?" list now opens in the page's own style (dark on `/`, light on `/b`; phones keep their own picker). Reviews: 13 real estate reviews from Dcastalia's Clutch profile (10 added) in a slider that moves on by itself, pauses under the pointer and stops once the visitor takes over; position bar instead of dots; same on `/b`. Fortress cover remade with the site's opening screen (tower at dusk). Hero of `/` fits the first screen on laptops, with all three counters visible at 1366x768 and 1280x720. Footer links of `/b` wrap on very small phones. Phones show Selected work as the two-column grid (the live admin still had the v1.0 swipe row selected). No video reviews exist on Clutch, dcastalia.com or the YouTube channel, so none were added. | Confirmed, live until v2.3 |
| v2.3 | 2026-12-23 | Header (both designs) uses the supplied Dcastalia text logo, white on dark and graphite on light, instead of the icon with typed text. Pictures: covers and logos are ready-made sharp sizes in `public/img`; Vercel's image service is off (its monthly limit ran out and pictures failed with 402). Hero of `/`: smaller headline (58px at most, was 96), the skyline drawing stands clear on the right with a few windows that light up, no project picture, counters in a slim row; on phones the headline is two lines and the whole hero fits one screen. | Confirmed, live (`/` is design A, `/b` is design B) |
| v2.4 | 2026-12-24 | Hero: pixels form the project, its website, its sales software and its app in turn (plain WebGL, 5 KB, no 3D library), with four buttons and a pause button; the skyline line drawing is gone. The four names can be edited in the admin (Page content > Hero > Picture labels). | live |
| v2.5 | 2026-12-24 | The still picture that stands in for the hero's pixels (browsers without WebGL) is see-through, so no box shows behind it. | live |
| v2.6 | 2026-12-24 | Hero pixels: the words are drawn by hand, no longer with the visitor's font (an installed Graphik made them unreadable), so they read the same on every device; sales software shows the chart view from the demo again; squares are drawn finer on ordinary screens. | live |
| v2.7 | 2026-12-24 | Selected work: all 20 covers replaced with the WebP files the user supplied (nine remade brighter, the rest the same pictures as WebP). Names, order and links unchanged; earlier covers stay in Media. | live |

## Going back to a version

Every version has two parts: the code (a git tag, `v1.3_D` for a draft, `v1.3` once confirmed) and the
content with its images (a folder in `_backups/`, on this computer only).

```
git checkout v1.3_D                      # the code of that version
node scripts/version.mjs restore v1.3    # its content and images (local database only)
```

- `node scripts/version.mjs list` shows what is saved; `save vX.Y` saves the current content.
- A saved version is never overwritten. Restoring first saves the present state, so it can be undone.
- Going back to an old version and changing it gets the next new number, noted in the table above.
- Live site: Vercel keeps every deployment, so the code can be rolled back from Vercel > Deployments.
