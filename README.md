# Drishti 360 Studio

A virtual tour studio theme for Bangladesh in a cinematic "Portal Frame" look: an in-browser 360° panorama viewer (Pannellum) with the theme's own glass chrome, hotspots and keyboard control, seven tours with 31 scenes, a guide catalogue with profiles, and a guided-tour booking request with a demo slot grid, live price maths and a WhatsApp hand-off that never claims a reserved slot.

**Live preview:** https://vimverselab-cms.github.io/virtual-reality-tour/

An [Astro](https://astro.build) theme for the Vimverse Lab CMS. Pages: `/`, `/book`, `/guide`, `/guides`, `/policy`, `/tour`.

## Theme overview

**Drishti 360 Studio** is a virtual tour studio website for Bangladesh. Visitors look around recorded 360° scenes of heritage sites, museums, a hotel and a campus, then send a guided-tour request to the studio on WhatsApp with a reference ID. The look is "Portal Frame": a museum viewing console at dusk, a wide dark frame around a bright world, hairline chrome and small coral index marks. It ships with a polished light ("gallery daylight") and dark (cinematic) theme.

Pages:

- `/` — framed hero still with parallax, trust marquee, tour catalogue (search, city, type, sort, query chips, empty state, show more, asymmetric rows), a live teaser viewer, scene strip, guides strip, "what a guided tour is", pricing tiers and fee table, about, sample reviews slider and FAQ.
- `/tour?id=lalbagh&scene=pari-bibi` — the 360° viewer with scene chips, compass, zoom, fullscreen, info-pin toggle and keyboard control; filmstrip, tabs (overview, included, practical info, FAQ), a sticky booking card, related tours, recently viewed and a designed "not found" state.
- `/guides` and `/guide?id=nusrat` — guide catalogue with filters and profile pages that pre-fill the guide on the booking page.
- `/book` — the guided-tour request (four steps, demo slot grid, live estimate, review, WhatsApp hand-off).
- `/policy#privacy` (also `#terms`, `#booking`, `#refunds`, `#entry`, `#viewer`) — tabbed policies.

## Where things live

- `src/pages/*.astro` — the pages. Every heading, paragraph, link and image in them is editable in the CMS (`content/data/<page>.json`); SEO fields are in `content/seo/<page>.json`.
- `public/assets/js/config.js` — **the only file an owner needs for business settings**: brand, WhatsApp number, studio contact, fees per tour type, private-guide fee, child discount, group limits, lead time, languages, viewer options and storage keys.
- `public/assets/js/data.js` — tours, scenes, hotspots, guides, demo slots, pricing tiers, reviews, FAQ and the district list.
- `public/assets/js/viewer.js` — the shared panorama viewer (`window.TourViewer`).
- `public/assets/js/store.js` — shared store (`window.View`): shortlist, booking draft, bookings, profile, recently viewed, toasts, overlays, tabs, header, menu, footer and the WhatsApp bubble.
- `public/assets/css/style.css` — design tokens (CSS variables for light and dark) and all components. `public/assets/js/tailwind.config.js` maps the same tokens into Tailwind.
- `public/assets/img/` — logo (light and dark), favicon, fallback image and the bundled panoramas in `pano/`.

## Rebrand in five minutes

1. Change `brandName`, `tagline`, `whatsappNumber` (international format, digits only, e.g. `8801712000003`) and `studio` in `config.js`.
2. Change the colours in `:root` (light) and `.dark` in `style.css`. In the CMS, the theme colours (`content/globals/theme.json`) override the light values.
3. Replace `logo-light.svg`, `logo-dark.svg` and `favicon.svg`.
4. Fonts: Outfit (headings), Inter (body) and DM Mono (durations, prices, reference IDs). Change the Google Fonts link in the page head and `--font-*` in `style.css`.

## Tours, scenes and hotspots

Each tour in `data.js` has an `id` (used in `/tour?id=`), `city`, `category` (`heritage`, `museum`, `hotel`, `campus`, `nature`), a `poster` photo, `durationMin`, an optional `priceFrom` (leave `null` to use `CONFIG.fees[category]`), `guideIds`, includes/excludes, practical info, a tour FAQ and 4–6 `scenes`.

A scene has `panorama` (the 360° image), `thumb` (a normal photo used in the filmstrip and as the fallback still), the starting `yaw`, `pitch` and `hfov`, and `hotspots`:

- `{ type: 'info', label, text, yaw, pitch }` opens a small glass card.
- `{ type: 'scene', label, yaw, pitch, target: '<scene id>' }` walks to another scene of the same tour.

Yaw is degrees left/right from the centre of the image (−180 to 180); pitch is degrees up/down from the horizon (−90 to 90).

### Your own panoramas (2:1 equirectangular)

The viewer needs **equirectangular images with a 2:1 aspect ratio** (for example 6000 × 3000 or 4096 × 2048). Put them in `public/assets/img/pano/` (or on a CDN that sends CORS headers) and set each scene's `panorama` to the path, e.g. `'/assets/img/pano/lalbagh-south-gate.jpg'`. Do not use a normal photo: it will look stretched. Keep files under about 4096 px wide for phones, or under 8192 px for desktops.

The theme ships with **illustrated demo panoramas** (true 2:1 SVG frames drawn for this template). While you use them, the viewer shows a small "Illustrated demo panorama" label; set `CONFIG.viewer.demoLabel` to `''` when you switch to your own recordings.

### How the fallback works

`viewer.js` loads Pannellum 2.5.6 from jsDelivr only when a viewer scrolls into view. If the library does not load, the panorama fails or the device has no WebGL, the frame shows the scene's still photo with an honest message, and the scene chips and arrow keys still switch between stills. The viewer never auto-rotates (`CONFIG.viewer.autoRotate` stays `false`), and with reduced motion there is no camera ease-in.

## Guides and slots (demo availability)

Guides have `languages`, `specialties`, `years`, a `rating` that is labelled "sample", the `tours` they lead and their usual weekly `slots` (`'Sat 09:00'`). `data.slots` is the demo availability grid (`capacity` and `taken` per day and time). The booking page shows each slot's next date at least `CONFIG.booking.leadHours` ahead and disables slots that are full, too small for the group, or not worked by the chosen guide. Every page says this is a **demo snapshot**: the studio confirms the real slot on WhatsApp.

## How the WhatsApp booking works

1. The visitor picks a tour, language, group size, children, an optional private guide, an optional guide and a slot, then adds their details.
2. The estimate is shown before sending: guide fee per person × adults, children at `childDiscountPct` off, plus `privateGuideExtra` if chosen. Entry fees are always noted as separate.
3. A required checkbox confirms that entry fees may be separate and that the slot is confirmed by the studio.
4. Sending opens `https://wa.me/<number>?text=…` in a new tab with the message below and a reference like `VT-261223-K7Q2`. Nothing is sent until the visitor presses send in WhatsApp. The request is kept in the browser's local booking list, and the draft is saved while typing (a "Resume your booking?" chip appears after a reload).

```text
🧭 GUIDED TOUR REQUEST — Ref: VT-261223-K7Q2

👤 Guest: Ayesha Rahman · 📞 01711223344
🏛️ Tour: Lalbagh Fort — Heritage walk · 90 min
🌐 Language: English · 👥 Group: 4 adults, 1 child
🧑‍🏫 Guide: Nusrat Jahan
🗓️ Slot requested: Sat 27 Dec, 16:00 (demo availability)
💰 Price shown: ৳1,200 × 4 · Child −30% (৳840 × 1) · Total (est.) ৳5,640
📍 Area: Dhanmondi, Dhaka
✅ Understood: entry fees may be separate · slot confirmed by the studio
```

Optional email, meeting point and accessibility notes are added only when filled in.

## Prices

All prices are indicative guide fees in taka, formatted with Bangladeshi grouping (`৳1,200`). Venue tickets, permits, boat fees and transport are separate unless a tour lists them. Change the numbers in `CONFIG.fees` and the whole site — cards, fee table, tour pages and booking maths — follows.

## Images

Photos load from the Unsplash CDN with size parameters; every one is listed with its subject and licence in `CREDITS.md`, together with the type of every panorama. Venue names are used descriptively only; the footer and the policy page state that the theme is a demo and not affiliated with any venue or authority.

## Sell this theme — checklist

- [ ] Replace the brand, logo, colours and WhatsApp number.
- [ ] Record your own 2:1 equirectangular panoramas, update `panorama`, hotspot yaw/pitch, and clear `CONFIG.viewer.demoLabel`.
- [ ] Replace the sample guides, ratings, quotes and reviews with real, permitted content (or remove them).
- [ ] Set your real fees, group limits and slots; keep the "demo snapshot" wording until availability is live.
- [ ] Rewrite the policy tabs with your own terms (the bundled text is sample wording, not legal advice).
- [ ] Check both themes at 360 px, 768 px, 1024 px and 1440 px.

## 1. Fork

Open https://github.com/vimverselab-cms/virtual-reality-tour and press **Fork**, choosing your own account or organization.
A fork of a public repository is also public.

## 2. Install in the CMS with the GitHub App

1. Sign in to your CMS admin as the site admin.
2. Open **Setup** and press **Connect GitHub**.
3. Install the CMS GitHub App on the account that holds your fork, and give it access to that repository.
4. Choose **Choose existing**, pick the fork and finish the wizard. The CMS detects the theme by
   `cms.config.json` and `src/cms/`, so it installs nothing over your files.
5. At the deploy step choose **hosting platform deploys it**.
   Leave **Run the CMS checks on GitHub Actions** off. This theme uses pnpm, and the workflows the CMS writes
   (CI, SSH, FTP) use npm. For your own server, use the files in `workflows/` of this repository instead.

One CMS admin manages one site, and one repository can belong to only one site.

## 3. Deploy

### GitHub Pages (already set up)

The workflow `.github/workflows/pages.yml` publishes the site on every push to `main`. In your fork open
**Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**, then run the workflow once from the
**Actions** tab. The address is `https://<your-account>.github.io/<repository>/`. If you add a custom domain under
**Settings → Pages**, the next run builds for the domain automatically.

### Vercel

1. At https://vercel.com/new import your fork. Vercel detects Astro (install `pnpm install`, build `pnpm build`, output `dist`).
2. Set the Node.js version to 22.
3. Add these environment variables, then deploy (no base path is needed):

| Variable | Value |
|---|---|
| `PUBLIC_SITE_URL` | your address, for example `https://www.example.com` |
| `PUBLIC_CMS_ADMIN_ORIGINS` | optional. The CMS admin addresses allowed to edit visually. Not set, `https://8000.syedamirali.me` and `https://cms.vimverselab.com` are allowed. Set your own list to replace them, or `none` to allow no admin |

## 4. Custom domain

1. In the Vercel project open **Settings → Domains** and add your domain.
2. At your DNS provider create the records Vercel shows (usually an `A` record for the root domain and a
   `CNAME` for `www`). Vercel issues the HTTPS certificate when they resolve.
3. In the CMS open **Settings → Live address** and enter the same address. Redeploy if you changed
   `PUBLIC_SITE_URL`.

### Which CMS admins may edit the site

The visual editor only answers a CMS admin whose address is on a list. By default that list is
`https://8000.syedamirali.me` and `https://cms.vimverselab.com`. Change it with the variable
`PUBLIC_CMS_ADMIN_ORIGINS` (comma-separated, replaces the defaults) or switch it off with `none`:

- GitHub Pages: repository **Settings → Secrets and variables → Actions → Variables**, name `CMS_ADMIN_ORIGINS`.
- Vercel: **Settings → Environment Variables**, name `PUBLIC_CMS_ADMIN_ORIGINS`.
- Locally: `.env`, see `.env.example`.

## Edit the content

| What | Where |
|---|---|
| Page texts, links, images | visual editor, stored in `content/data/` |
| Page titles and descriptions | `content/seo/` |
| Colours | `content/globals/theme.json` |
| Tours, scenes, hotspots, guides, demo slots, reviews, FAQ, fees, group limits and the WhatsApp number | `public/assets/js/config.js` and `public/assets/js/data.js` (not editable in the CMS) |

All businesses, people and organisations shown are fictional samples. Before going live, replace the sample names,
phone and WhatsApp numbers, addresses, prices and photos.
The photos load from free stock libraries; each one is listed in [CREDITS.md](CREDITS.md).

## Licence

The theme is released under the [MIT licence](LICENSE). Third-party images, fonts, icons and libraries are not
covered by it and keep their own licences.

## Develop

Needs Node.js 22.12 or newer and [pnpm](https://pnpm.io) 10.

```bash
pnpm install
pnpm dev
pnpm cms:check && pnpm build
```

Rules for developers and coding agents are in [AGENTS.md](AGENTS.md), and how the site works with the CMS in [CMS.md](CMS.md).
