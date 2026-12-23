# AGENT PROMPT: Virtual Reality Tour Studio (360° Panorama Viewer, Tour Catalogue, Guided-Tour Booking, WhatsApp Handoff)

## Step 0: Work inside this folder
This `AGENT_PROMPT.md` is already inside the project folder `virtual-reality-tour/`. Write every file **inside this same folder**. Do not create another project folder.

```
virtual-reality-tour/
├── AGENT_PROMPT.md     # this file (leave it)
├── README.md           # how to customise (brand, tours, panoramas, prices, WhatsApp)
├── index.html          # landing (hero viewer, catalogue, scenes, guides teaser, process, footer)
├── tour.html           # tour detail + 360° viewer + hotspots (reads ?id=...)
├── guides.html         # guide catalogue with filters
├── guide.html          # single guide profile (reads ?id=...)
├── book.html           # guided-tour booking + slot picker + WhatsApp handoff
├── policy.html         # privacy, terms, booking, cancellation and refund policy (tabs)
└── assets/
    ├── CREDITS.md      # source + licence of every panorama and photo used
    ├── css/style.css   # design tokens, viewer chrome, glass panels, animations
    ├── img/            # fallback SVGs, logo, favicon, poster fallbacks
    └── js/
        ├── config.js   # brand, WhatsApp number, fees, group limits, storage keys (EDIT HERE ONLY)
        ├── data.js     # tours, scenes, hotspots, guides, slots, reviews, FAQ
        ├── viewer.js   # shared Pannellum wrapper + fallback + scene switching
        ├── store.js    # shortlist/draft/booking store + toasts (window.View)
        ├── app.js      # landing UI
        ├── tour.js     # tour page (viewer boot, hotspots, tabs)
        ├── guides.js   # guides list + guide profile logic
        └── book.js     # slot picker + reference ID + WhatsApp message
```

## Goal
A striking, premium **virtual tour studio website** for Bangladesh: 360° tours of heritage sites, museums, hotels, campuses and show flats, plus **guided tours** a visitor can book for a real visit. The centrepiece is an in-browser **360° panorama viewer** (Pannellum via CDN) where the visitor drags to look around, jumps between scenes through hotspots, and reads small info pins. From the tour they can **book a guided tour** (date, time, group size, guide, language) and the request goes to the studio on **WhatsApp** with a reference ID.

Out of scope: real VR headsets, WebXR sessions, video streaming, ticket payments and live guide availability. Slot availability shown on the site is a **demo snapshot** confirmed manually by the studio. No claim that a panorama is a live camera feed.

## Quality bar: this is a premium, sellable theme
This site is sold as a **commercial website theme**, so it must look and feel like a top template on a premium marketplace, not a quick demo.
- **Own visual identity.** Follow the design direction below exactly. It must not look like a generic Tailwind starter (no default blue, no centred everything, no same-size card grids). Use a wide cinematic frame, glass viewer chrome and asymmetric catalogue rows.
- **Design tokens in one place.** Put colours, fonts, radius and shadows in `tailwind.config` (inline `<script>` before the Tailwind CDN config runs) **and** as CSS variables in `style.css`, so a buyer rebrands the whole theme by changing a few values.
- **Typography.** Maximum two families plus one mono for durations, prices and reference IDs. Fluid sizes with `clamp()`. Tight letter-spacing on large headings, comfortable line-height (1.6–1.7), max ~70 characters per line.
- **Spacing and depth.** 8px rhythm, consistent radius, layered shadows, hairline glass borders. Sections breathe (96–128px vertical padding on desktop).
- **States.** Every interactive element has hover, `focus-visible`, active and disabled states. Design empty, error, loading and success states — including "viewer unavailable", "no tours found" and "no booking yet".
- **Micro-interactions.** A slow parallax on the hero frame, hotspot pins that pulse once, scene chips that fill on switch, image fade-in, animated toasts, a counter for scene count. Animate only `transform` and `opacity`, 150–600ms, easing `cubic-bezier(.22,1,.36,1)`. **Never auto-rotate the panorama by default** — it makes people motion-sick.
- **Mobile first.** Full-screen mobile menu with staggered links, sticky bottom bar ("Book a guided tour") on the tour page, 44px minimum tap targets, no horizontal scroll at 360px, viewer controls reachable with one thumb.
- **Real content.** No lorem ipsum. Realistic Bangladesh-context copy, site names (Lalbagh Fort, Ahsan Manzil, Sonargaon, Sundarbans gateway, a university campus, a hotel lobby), BDT prices (৳) formatted with Bangladeshi grouping (`৳1,200`).
- **Consistency.** Header, footer, drawer, WhatsApp bubble and toasts look and behave identically on every page.
- **SEO and sharing.** Unique `<title>` and meta description per page, Open Graph tags (with a `og:image` that is the tour's poster frame), SVG favicon, and JSON-LD (`TouristAttraction` + `Product`/`Service`) that fits the business.
- **Accessibility.** WCAG AA contrast, semantic landmarks, `alt` text, `aria-label` on icon buttons, keyboard navigation, focus trap in drawers/modals, `Esc` closes overlays, **keyboard control for the viewer** (arrow keys pan, `+`/`-` zoom) and a visible "drag to look" hint that can be dismissed, respect `prefers-reduced-motion`.
- **Performance.** No heavy libraries beyond the panorama viewer. Lazy-load images, set `width`/`height`, size CDN images through URL parameters, and only boot the viewer when it is in view.

## Dual theme: light and dark (required)
Every page ships with **both a light and a dark theme** of equal quality. Neither may look like an afterthought.
- This theme's default is a **deep cinematic dark** (the viewer looks best on it), but the light theme must be a designed "gallery daylight" version — paper-cool, high contrast, glass panels turned into soft white cards. Not an inversion.
- Tailwind `darkMode: 'class'` on `<html>`. All colours come from CSS variables (`--bg`, `--surface`, `--surface-2`, `--text`, `--muted`, `--border`, `--primary`, `--accent`, `--glass`, `--shadow` …) defined for `:root` and `.dark`, and mapped into `tailwind.config` colours, so components never hardcode a theme colour.
- **Theme toggle** in the navbar and mobile menu (sun/moon icon with a smooth rotate/morph animation). First visit follows `prefers-color-scheme`; the choice is saved in `localStorage` (`vt.theme.v1`) and shared by all pages.
- **No flash:** a tiny inline script in `<head>` (before CSS paints) applies the saved/system theme class. Theme changes cross-fade colours in ~250ms (respect reduced motion).
- Check both themes for: AA contrast, viewer chrome (controls must stay legible **over a bright panorama** — use a scrim, never white-on-white), hotspot pins, scene chips, price table, form fields, focus rings, toasts, drawer, WhatsApp bubble, footer and the logo (provide light and dark variants).
- Set `<meta name="theme-color">` for both schemes and update it on toggle. Print styles (`@media print`) always use the light theme (the booking slip must print cleanly).

## Tech rules (strict)
- Pure HTML, CSS, vanilla JavaScript. No frameworks, no build tools, no React.
- Tailwind CSS via CDN: `https://cdn.tailwindcss.com` (configure theme tokens with `tailwind.config`).
- **Pannellum 2.5.6 via CDN** for the 360° viewer: CSS `https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.css`, JS `https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.js`. Load both with `defer`. If you prefer another panorama library, it must be a pinned CDN build and must support equirectangular scenes + hotspots.
- Lucide icons via CDN, pinned: `https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js`. Call `lucide.createIcons()` after every dynamic render.
- Google Fonts: **"Outfit"** for headings, **"Inter"** for body, **"DM Mono"** for durations, prices and reference IDs.
- Opens by double-clicking `index.html`, no server needed (no `fetch` of local JSON; data lives in JS files).
- Fully responsive (test at 360px, 768px, 1024px, 1440px).

## Proven patterns to reuse (reference theme)
A reviewed theme in this kit already solves the shop mechanics well: `shopkhana/` in this repo (branch `main`: https://github.com/SyedAmirAli/templates/tree/main/shopkhana) (read `js/store.js`, `js/checkout.js` and the scripts at the bottom of `index.html` and `product.html`). **Learn the patterns, do not copy its look, copy or brand.**
- **One shared store module** — an IIFE exposing `window.View = { shortlist, toggleShortlist, draft, saveDraft, bookings, addBooking, profile, saveProfile, toast, onChange }` — used by every page so the shortlist and booking draft stay in sync.
- **One shared viewer wrapper** — `viewer.js` exposes `window.TourViewer = { mount(el, tour, opts), goTo(sceneId), destroy(), isSupported() }`. Every page that shows a panorama calls this; never duplicate Pannellum config inline.
- **Event delegation with data attributes** (`data-tour`, `data-scene`, `data-guide`, `data-slot`, `data-copy`, `data-open-drawer`) on `document`, so dynamically rendered cards work without re-binding.
- **Safe storage:** versioned keys (`vt.draft.v1`, `vt.shortlist.v1`, `vt.bookings.v1`, `vt.profile.v1`), every `localStorage` read/write wrapped in `try/catch`, parsed data validated, unknown tour/guide IDs dropped.
- **Escape every string** inserted with `innerHTML` through an `esc()` helper (names, notes, guide names).
- **Forms:** 16px input text on mobile (prevents iOS zoom), correct `type`, `inputmode` and `autocomplete`, Bangladesh district `<select>`, inline errors in one error box that scrolls into view.
- **Overlays:** drawer/modal/menu share one scrim, lock body scroll only while an overlay is open, return focus to the trigger on close, `Esc` closes the top one.
- **Listing UX:** search with a removable query chip, live result count, filter reset, designed "nothing found" state, "Show more" pagination, sort select.
- **Detail UX:** breadcrumb, tabs, sticky booking card, related tours, "recently viewed" strip from `localStorage`.
- **Engagement:** trust marquee that pauses on hover, guarantee badges, testimonial slider, "load more" reviews, FAQ accordion.

## Images and video assets (important)
- When the design needs photos, **search the internet and use copyright-free assets loaded straight from their CDN**. Do not download them into the project.
- Allowed sources: **Unsplash** (`images.unsplash.com`), **Pexels** (`images.pexels.com`, `videos.pexels.com`), **Pixabay** (`cdn.pixabay.com`), **Mixkit** (free video). For avatars use Unsplash portraits or `i.pravatar.cc`.
- **Panorama rule:** the viewer needs **equirectangular 2:1** images. Search the allowed CDNs for "360 panorama", "equirectangular" or "spherical panorama" and verify the aspect ratio is close to 2:1 before using it. If a proper equirectangular frame does not exist for a scene, do **not** feed a normal photo into the viewer — use the built-in fallback (see below) and say so in `CREDITS.md`. Record in `CREDITS.md` whether each panorama is a true equirectangular frame or a fallback still.
- **Every asset must match its context.** Lalbagh Fort shows its gateway and lawns, Ahsan Manzil shows the pink palace facade, Sonargaon shows the folk-art museum street, the Sundarbans scene shows a boat through mangrove water, the hotel scene shows a lobby, the campus scene shows a hall or quadrangle. Keep a dusk-to-blue-hour mood for panoramas and a consistent cool teal/coral grade for stills.
- Open every URL once to confirm it loads and shows the right subject. Add size parameters (for example `?w=1600&q=80&auto=format&fit=crop`) so pages load fast.
- No assets from Google Images, brand websites, watermarked stock, or anything needing attribution you cannot give. **No real brand logos and no real venue logos.** Venue names are used descriptively; add a line in the footer and `policy.html` that the theme is a demo and is not affiliated with any venue or authority.
- Every `<img>` needs `alt` text, `loading="lazy"` (except the hero), and an `onerror` fallback to a local SVG in `assets/img/`. Videos need a `poster` and `muted autoplay loop playsinline`.
- List every asset in `assets/CREDITS.md` (URL, source, what it shows, licence, and panorama type).

## Design direction: "Portal Frame"
- Mood: a museum viewing console at dusk — a wide black frame around a bright world, hairline chrome, tiny coral index marks. Cinematic and precise, not "gamer neon".
- Palette (light): cool paper `#F1F4F5`, surface `#FFFFFF`, ink `#0C1A20`, muted `#5A6E76`, hairline `#DCE5E7`, deep teal `#0B4A57` (structure), coral `#E2664A` (accent / index marks), mint `#6FBFB4` (data).
- Palette (dark): base `#061318`, surface `#0B1E25`, surface-2 `#112A32`, text `#E7F0F1`, muted `#90A6AD`, border `#1C363E`; teal becomes a soft edge glow, coral the only warm mark on screen.
- Type: Outfit headlines (wide, geometric), Inter body, DM Mono for `12 MIN`, `6 SCENES`, `৳1,200`, `VT-261205-K7Q2`.
- Shape: 8–12px radius, 1px hairline borders, thin 1px frame lines around media, glass panels with a 1px light edge. Coral appears only as an index mark, a hotspot dot or a focus ring — never as a large fill.
- **Hero signature:** a wide 16:9 "frame" with corner brackets and a mono label (`SCENE 01 / 06 · LALBAGH · DHAKA`), holding a still that looks like a paused panorama; a subtle parallax shifts the frame and the label at different depths. A "Play the 360° tour" button launches `tour.html`.
- **Tour cards:** cinematic 16:10 image with a hairline inner frame, a mono duration in the corner, a scene-count chip, and a row of 3 colour-graded thumbnails that slide in on hover. Rows are asymmetric (one wide card + two narrow) rather than a uniform grid.
- **Signature component:** the **viewer chrome** — a fixed overlay inside the frame with scene chips, a compass strip, zoom buttons, a fullscreen toggle, an "info" pin toggle and a mono readout of the current scene, all sitting on a scrim so they stay legible over any panorama.

## Landing page sections (index.html)
1. Navbar: logo, links (Tours, Guides, How it works, Pricing, About), **theme toggle**, a **"Guides"** ghost button and a coral **"Book a guided tour"** button.
2. Cinematic hero: framed still with corner brackets and the mono scene label, headline ("Step inside before you step out"), sub-line, CTAs ("Play the 360° tour" → `tour.html?id=lalbagh`, "Browse all tours"), and a small line: "360° previews are recorded panoramas, not live cameras".
3. Trust marquee (recorded 360° tours, licensed local guides, small groups, Bangla or English, free look-around preview) that pauses on hover.
4. **Tour catalogue:** asymmetric rows (one wide + two narrow) with poster image, duration, scene count, price from and "Open tour" → `tour.html?id=`. Search, city filter (Dhaka, Narayanganj, Sundarbans, Chattogram), category filter (heritage, museum, hotel, campus), sort.
5. **Mini viewer teaser:** a small embossed frame with a single panorama and a "drag to look" hint that mounts only when scrolled into view; a "Open the full tour" link. If the viewer fails, show a poster with a play badge and a link.
6. **Scene strip:** 6 scene thumbnails across the tours, clickable into the matching tour scene.
7. **Guides strip:** 4 guide cards (initials avatar, languages, specialties, years, rating labelled "sample") and "Meet all guides" → `guides.html`.
8. **What a guided tour is:** 3-column honest explainer — what is included (guide, entry coordination, route), what is not (tickets unless stated, transport), and how the booking is confirmed (WhatsApp, by a human).
9. **Pricing:** 3 tour tiers with BDT prices, group-size limits and what changes with group size, plus a note that entry fees at venues are separate unless listed.
10. Reviews (4–6, first name, tour, stars labelled sample) and FAQ accordion (what 360° means, headset needed?, group size, cancellation, rain, entry fees).
11. **Big footer**.

## Data (data.js)
```js
tours:  [{ id, name, city, category: "heritage"|"museum"|"hotel"|"campus"|"nature",
           poster, durationMin, priceFrom, entryNote, summary, highlights: [],
           guideIds: [], includes: [], excludes: [],
           scenes: [{ id, title, panorama, thumb, yaw, pitch, hfov,
                      hotspots: [{ id, type: "info"|"scene", label, text, yaw, pitch, target }] }],
           faq: [{ q, a }] }]                                  // 6 tours, 4–6 scenes each

guides: [{ id, name, initials, photo, languages: ["Bangla","English"], specialties: [],
           years, tours: [tourId], bio, slots: ["Sat 09:00","Sat 16:00"] }]  // 8 guides

slots:  [{ id, day: "Sat", time: "09:00", capacity, taken }]   // demo availability grid
reviews:[{ name, tour, rating, text, date }]
faq:    [{ q, a }]
```
At least **6 tours with 4–6 scenes each**, **8 guides**, 12 demo slots and 8 FAQ entries. Every panorama URL must be a true 2:1 equirectangular frame or be flagged in `CREDITS.md` as a fallback still. Prices are **indicative** and every availability figure is a **demo snapshot**.

## Config (config.js): the owner edits only this
```js
const CONFIG = {
  brandName: "YOUR TOUR STUDIO",
  tagline: "Look around first. Then go.",
  refPrefix: "VT",
  whatsappNumber: "8801XXXXXXXXX",   // international format, no + or spaces
  currency: "৳",
  studio: { address: "Studio address, Old Dhaka", hours: "Sat–Thu 10:00–19:00", email: "hello@example.com" },
  booking: { minGroup: 1, maxGroup: 12, leadHours: 24, languages: ["Bangla", "English"], meetingPointNote: "Shared on WhatsApp after confirmation" },
  fees: { heritage: 1200, museum: 900, hotel: 1500, campus: 700, nature: 2200, privateGuideExtra: 800, childDiscountPct: 30 },
  viewer: { defaultHfov: 100, minHfov: 60, maxHfov: 120, autoRotate: false, showCompass: true },
  storageKeys: { draft: "vt.draft.v1", shortlist: "vt.shortlist.v1", bookings: "vt.bookings.v1", profile: "vt.profile.v1", theme: "vt.theme.v1" }
};
```
Never hardcode these values elsewhere. Read them everywhere through `CONFIG`. Show the group size, price per person, guide fee, child discount and the "entry fees may be separate" note **before** submit, and state that the slot is confirmed by the studio on WhatsApp, not reserved instantly.

## The 360° viewer (viewer.js)
- `TourViewer.mount(el, tour, opts)` builds a Pannellum config from the tour's scenes: `type: "equirectangular"`, `panorama`, `yaw`, `pitch`, `hfov`, `autoLoad: true`, `showControls: false` (the theme supplies its own chrome), `hotSpots` mapped from `scene.hotspots`.
- Custom chrome (in HTML/CSS, not Pannellum's): scene chips, compass strip, zoom in/out, fullscreen, info-pin toggle, and a mono readout (`SCENE 02 / 05 · AHSAH MANZIL · STAIR HALL`). All controls need `aria-label`, keyboard support and 44px targets on mobile.
- **Hotspots:** info hotspots open a small glass card with a title and 1–2 sentences; scene hotspots switch scenes through `TourViewer.goTo(id)` and animate the chips. Pins must not sit on top of the chrome.
- **Keyboard:** arrow keys pan, `+`/`-` zoom, `Tab` moves to the next control, `Esc` closes an open info card. Add a visible one-line hint ("Drag to look · arrow keys to pan · Esc to close").
- **Fallback, mandatory:** if Pannellum fails to load (`window.pannellum` undefined), the panorama 404s, or the device reports no WebGL, replace the viewer with a poster image, a short honest message ("The 360° viewer could not load on this device — here is a still from the scene") and the scene chips still working as a gallery. Never leave an empty black box.
- **Reduced motion:** skip the initial camera ease-in and never auto-rotate. Provide `CONFIG.viewer.autoRotate` but default it to `false` and label it.
- Only one viewer instance per page; call `destroy()` before re-mounting, and pause rendering when the tab is hidden.

## Tour page (tour.html?id=...)
- Breadcrumb, title, city + category chips, mono spec strip (duration, scenes, price from, group max).
- **Viewer frame** at the top (16:9 desktop, 4:3 mobile) with the full chrome, scene chips beneath it and an "open fullscreen" control.
- Hotspot legend and a "scenes" filmstrip with thumbnails; clicking one switches the viewer.
- Tabs: Overview (summary + highlights), What's included / not included, Practical info (meeting point note, what to bring, accessibility note, weather), FAQ.
- **Sticky booking card:** price from, group stepper, language select, next available slot (demo), "Book a guided tour" → `book.html?tour=<id>`, "Ask on WhatsApp".
- Related tours (same city or category) and a designed "not found" state with a "back to tours" link.

## Guides (guides.html and guide.html?id=...)
- `guides.html`: filter by language, city and specialty; search; sort by years or rating (rating labelled "sample"). Card: initials avatar, name, languages, specialties, years, tours they lead, next slot, "View profile".
- `guide.html`: profile header, bio, languages, specialties, tours led (with mini posters), a small sample-quote block labelled "sample", and a booking card that pre-fills the guide in `book.html?guide=<id>`.
- No fake certifications, no "licensed by" badges, no invented awards. Years of experience and languages are plain editable fields.

## Booking page (book.html)
- Step 1 — **Tour:** tour select (pre-filled from the query string), language, group size stepper (respect `minGroup`/`maxGroup`), children count (for the child discount).
- Step 2 — **Guide & slot:** optional guide select (filtered by the tour's `guideIds`), then a day × time grid from `slots`, clearly labelled "shown availability is a demo snapshot — the studio confirms the real slot".
- Step 3 — **Details:** name, phone (valid BD `01XXXXXXXXX`), email optional, district + area, preferred meeting point note, accessibility or dietary needs note (optional, free text but keep it clearly optional).
- Step 4 — **Review & send:** summary with tour, guide, slot, group, language, price per person × people, private-guide extra if selected, child discount, indicative total, and a required acknowledgement that entry fees may be separate and the slot is confirmed manually.
- Validate everything, show one error box, then build the WhatsApp message. Save the draft as the visitor types; on reload offer a "resume booking?" chip.
- Never claim a reserved slot, never imply a ticket is issued, never guarantee venue opening hours.

## WhatsApp handoff and bubble
- Every booking opens `https://wa.me/<CONFIG.whatsappNumber>?text=<encodeURIComponent(message)>` in a new tab. Nothing is sent until the customer presses send in WhatsApp. The studio confirms everything **manually**.
- Build the message with line breaks and emoji exactly in this format, skip empty optional fields, and include the reference ID:
  ```text
  🧭 GUIDED TOUR REQUEST — Ref: VT-261205-K7Q2

  👤 Guest: ... · 📞 ...
  🏛️ Tour: Lalbagh Fort — Heritage walk · 90 min
  🌐 Language: English · 👥 Group: 4 adults, 1 child
  🧑‍🏫 Guide: ... (or: No preference)
  🗓️ Slot requested: Sat 6 Dec, 16:00 (demo availability)
  💰 Price shown: ৳1,200 × 4 · Child −30% · Total (est.) ৳5,220
  📍 Area: ...
  ✅ Understood: entry fees may be separate · slot confirmed by the studio
  ```
- Every submission gets a **reference ID** (prefix + date + 4 random characters, e.g. `VT-261205-K7Q2`), shown on the success screen and at the top of the message, and kept in the local booking list. Keep the encoded message under ~1,800 characters.
- Success screen: animated compass, the reference ID with a **copy** button, "Open WhatsApp again", "Print my request" (print styles) and "Explore another tour".
- Next to the send button: a short line saying nothing is charged here, plus links to the booking and refund tabs of `policy.html`.
- **Floating WhatsApp bubble** on every page: fixed bottom-right, official WhatsApp green, soft pulse ring, tooltip ("Need a private group tour? Ask us") on hover and once after 4s on first visit. Opens `wa.me/<number>?text=Assalamu alaikum, I want to book a guided tour`. It must never overlap the viewer chrome, back-to-top, toasts or the mobile sticky bar.

## Big footer
Dark, rich, multi-column footer (it is a selling point of the theme):
- Brand column: logo, one-line about text, social icons (Facebook, Instagram, YouTube, TikTok, WhatsApp).
- Tours column: by category (heritage, museum, hotel, campus, nature) and by city.
- Guides column: all guides, Bangla guides, English guides, private tours.
- Help column: how a 360° tour works, what is included, group sizes, cancellation, entry fees, FAQ.
- Contact column: WhatsApp (click to chat), email and address placeholders, opening hours, "Get directions".
- A CTA strip ("Preview the tour before you book it") and the honest line "360° previews are recorded panoramas, not live cameras".
- Bottom bar: copyright with auto year, links to `policy.html` tabs, a line stating the theme is a demo and not affiliated with any venue or authority, back-to-top button.

## policy.html and README.md
- `policy.html` with tabs: Privacy, Terms of service, Booking & payment, Cancellation & refunds, Entry fees & venues, 360° viewer disclaimer. Plain, honest wording — a demo theme, not legal advice. The viewer tab must state that panoramas are recorded, may be several months old, and are not live cameras.
- `README.md`: what the theme is, file map, how to change brand/colours/fonts, how to edit tours, scenes and hotspots, **where to put your own equirectangular panoramas and the required 2:1 aspect ratio**, how the Pannellum fallback works, how guides and slots work (demo availability), how WhatsApp works, image sources, and a short "sell this theme" checklist.

## Quality checklist (verify every item before finishing)
- [ ] All files inside `virtual-reality-tour/`; works by opening `index.html`; no console errors.
- [ ] The viewer mounts, drag/keyboard/zoom/fullscreen work, scene hotspots switch correctly, and only one instance exists per page.
- [ ] The viewer fallback (library missing, image 404, no WebGL) shows a poster + honest message instead of a black box, and the scene chips still work.
- [ ] No panorama is a stretched normal photo; `CREDITS.md` states the panorama type for every scene.
- [ ] Slots are labelled as a demo snapshot, and no page claims a reserved slot, issued ticket or guaranteed opening hours.
- [ ] Booking validation, group/child price maths, draft restore and the WhatsApp message all match this prompt.
- [ ] Both themes polished; viewer chrome stays legible over a bright panorama; toggle saved across pages; no flash.
- [ ] Reduced motion respected: no auto-rotate, no camera ease-in, no parallax.
- [ ] Images match context, load, have fallbacks and complete credits.
- [ ] Meta, Open Graph, JSON-LD, favicon, README and policy complete.
- [ ] Layout checked at 360px, 768px, 1024px, 1440px; no horizontal scroll; keyboard and `aria-label` respected.

## Output
Build in this order: `index.html` → `tour.html` → `guides.html` → `guide.html` → `book.html` → `policy.html` → `README.md`. Write files in full (no TODO placeholders). Finish with a short guide to editing tours, panoramas and hotspots, guides, slots, fees and WhatsApp.
