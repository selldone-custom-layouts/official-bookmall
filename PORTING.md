# Bookmall Reading Room: porting the approved mockup into this Layout

This repo is a real Selldone storefront Layout (Vue 3 + Vuetify, the `layout-base` family). It was copied from the
multi-vendor Layout "Regent Arcade Marketplace" (prefix `ra` → `rr`, folder `components/ly/room/`). Its data flows
work on the Bookmall shop already (dev server: http://localhost:9211, shop `bookmall`, id 16199). The job now is the
LOOK: every page must look like the approved mockup **design A "Reading Room"** at 1440 and 390, with live shop data.

## Where things are
- Mockup (the truth for look and markup): `../bookmall-design\a\` — `<page>.html`,
  `shell.css`, `shell.js` (header, footer, card, rows, drawer, phone menu, select menu: read the function that
  renders the part you port), `list-kit.css/js` (listing pages), `DESIGN.md`, `SHELL.md`. Screenshots of every page:
  `bookmall-design\shots\a-<page>-1440.jpg` and `-390.jpg` (look at yours before you start and compare at the end).
  `bookmall-design\data.js` is the mockup's frozen copy of the shop data: use it only to understand shapes; the Layout
  reads live data.
- Rules of the house (read the parts named in your brief): `<kit workspace>/marketplace-guide.md`
  (section 6 "CSS و Vue در Layout سلدان" lines 660-691 and "درس‌های Royal Life" lines 791-804) and
  `...\new-shop-kits\marketplace-multi-vendor\design-rules-checklist.md` sections 3, 4, 5.
- This Layout: `components/ly/` (shell/, ui/LyCard.vue, shop/LyListing.vue, product/, home/LyHome.vue, room/ = the
  marketplace parts: `rr.ts`, `rr-market.ts` (sellers, shelves, departments), `RrSellerOffers.vue`, `home/*`,
  `pages/*`), `components/kalio/` (basket: `kalio-basket.ts`, catalogue: `kalio-catalog.ts`, checkout, account,
  compare, i18n), `pages/` (Selldone page entries), `layouts/StorefrontLayout.vue`, `router/StorefrontRouter.ts`.
  Helpers: `components/ly/ly.ts` (money, priceView, productTo, catTo, productImage, deliveryWays, layers …).

## The CSS system (do not improvise)
- `style/ly/rr-tokens.css` maps the mockup's tokens (`--f-50 --f-100 --f-200 --f-300 --f-900 --ink --muted --brand
  --brand-2 --on-brand --accent --bg --surface --plate --line --scrim --paper --photo-ink --photo-tint --foot-*
  --r-pill --r-panel --r-inner --serif --sans --wrap --gutter --gap --sec-y`) onto the base's computed colour family
  (`--ly-*`), so the footer theme row (palettes, Custom colour) and dark mode recolour everything. **Never write a
  fixed colour** (hex, rgb, oklch, named) in an `rr-` stylesheet or a component; tokens only. No `vw` units.
- `style/ly/rr-kit.css` is GENERATED from the mockup's `shell.css` by `node scripts/rr-port-css.cjs`: **every mockup
  class with the `rr-` prefix** (`.btn` → `.rr-btn`, `.card` → `.rr-card`, `.is-on` → `.rr-is-on`, `.hd-main` →
  `.rr-hd-main` …), each rule scoped under `.ly`. So you port a mockup part by writing the SAME markup in a Vue
  template with `rr-` before every class name, inside an element that has the class `ly` (every page/component root
  of the base already is, or sits inside, a `.ly` element; a teleported layer needs its own `class="ly"` wrapper).
  Do not edit `rr-kit.css` by hand. Page-only CSS of a mockup page: run
  `node scripts/rr-port-css.cjs ../bookmall-design/a/<page>.html <scratch file>` (it takes the `<style>` blocks; also
  works on `list-kit.css`), then paste what you need into YOUR stylesheet (see ownership) and adapt.
- Base class names are NOT free: never use un-prefixed `.btn .chip .grid .panel .lead .eyebrow .pc .dd .count .pt
  .art .card .row .wrap` for new markup; always `rr-…`. Never start a class with `ts-` (theme switcher kit).
  Keep these ids/classes that tools look for: `id="dd-shop"` on the Browse panel, `.menu-btn` (phone menu button),
  `.bag-btn` (basket button), `#srch` (search field), `.ftr` (footer root).
- One shape scale: `50%`, `var(--r-pill)`, `var(--r-panel)` (24 px), `var(--r-inner)` (12 px). Nothing else, no
  `calc()` radius, nothing square beside something round. No shadows (the select menu / pop panels of the mockup keep
  theirs). Hover changes colour only. No underline anywhere except links inside article prose.
- Focus: one inset ring in the control's own shape, never `outline`; an input inside a ringed wrapper has no ring of
  its own (the base already does this: do not add outline rules).
- Dark mode is automatic if you only use tokens. Product cut-outs sit on `--plate`.
- Words: every visible word, aria-label and title goes through `t("rr.<area>.<key>", "English text")` from
  `components/kalio/i18n/kalio-i18n` (plural: `t(key, { one: "{n} book", other: "{n} books" }, { n })`). Plain,
  honest English from the mockup. The basket word is **basket**. No numbers about the shop's size in customer text
  (no "100 books", "2 sellers", "5 publishers", "10 categories"); a customer's own counts (basket, results of a
  search they typed, stock "N in stock") are fine.
- Data: everything from live shop data; a section with no data hides itself (no heading, no empty box). No fake
  reviews, ratings, sales claims. Blog/journal sections hide while the shop has no posts (it has none now; Selldone's
  demo posts never count: `isDemoPost`). Do not write shop content. Never call Selldone translation / AI APIs.
- The owner's standing asks for this design (already in the mockup, must survive): on a card "Out of stock" is a
  quiet text line under the price, never over it; the **Availability** filter group is first; filter options show no
  counts; every dropdown is a styled rounded menu (the mockup's select menu), never the OS native select popup
  (phones may keep the native picker); switching currency or publisher never jumps the scroll position; on the contact
  page the form box and the side column end on the same line; stock is written "N in stock"; ebooks are **PDF**,
  audiobooks "**MP3 file**".
- Shop facts: 10 categories (Fiction, Mystery & Thriller, Sci-Fi & Fantasy, Romance, Biography & Memoir, Business &
  Economics, Self-Help, History, Children's Books, Science & Technology), 5 publishers stored as the product **brand**,
  2 sellers (vendors) Robert D (6271) and Kyle Mason (6272), tags: new release, gift idea, book club, debut,
  illustrated, quick read. Product types: print with Paperback + Hardcover variants (e.g. 745213 "The Clockmaker's
  Alibi", sold by both sellers), single-format print, ebook (FILE product, e.g. 745200), audiobook (e.g. 745212), out
  of stock (745217). USD only, English only. Category photos are skin photos `col-<slug>` (see
  `components/ly/ly-photos.ts`, `LyPhoto.vue`); scene photos are skin slots `hero`, `hero-sq`, `gift`, `gift-sq`,
  `story`, `contact`, `empty`, `spot` in `skins/bookmall/photos/`.
- Selldone image sizes: a product image exists only as the original and `…128.png` / 64. Never ask for 256/512.

## Working together (four agents edit this repo at the same time)
- **Edit only the files in your ownership list.** If you need a change in someone else's file (or in a shared helper
  such as `ly.ts`, `rr.ts`, `kalio-basket.ts`, the router, `StorefrontApp.vue`), make the smallest additive change
  (a new exported function, a new route line) and say so in your report; never reformat or rewrite shared files.
- Do NOT run `git commit`, `git stash`, `git checkout`, builds (`vite build`), uploads, or `skin-apply`. Do not
  restart the dev server (it is running with hot reload on http://localhost:9211; if it is down, say so in your report
  and continue by reading code). Do not touch `modules/`, `node_modules/`, `skins/`, `manifest.json`.
- New words go in your component through `t(key, "English")` only (no word files to edit).
- Looking at your work: Playwright is at `<kit workspace>/kalio-marketplace/node_modules/playwright`.
  Take screenshots ONLY through the shared lock, one short job at a time:
  `bash "<kit workspace>/new-shop-kits/pw-lock.sh" run <your-name> -- node <your script> …`
  Write your scripts in your own scratch folder (not in the repo), `require` playwright by that absolute path, use
  `waitUntil: "domcontentloaded"` + `waitForSelector` (never `networkidle`), set `MSYS_NO_PATHCONV=1` when passing
  `/paths` on the command line, viewport 1440×900 and 390×844, and before a shot make lazy images eager and wait for
  them. On the dev server do not abort `/buy/` requests. The product page must be reached by opening `/` first and then
  navigating inside the app (click a card, or `app.config.globalProperties.$router.push(...)`) — a direct load of
  `/product/<id>` in a headless browser can show Selldone's SEO page. The store is at
  `document.querySelector('#app').__vue_app__.config.globalProperties.$store`. Selldone answers 429 to parallel
  bursts: wait a minute and retry, it is not a bug of the Layout.
- Never place an order, never open a real payment. Adding to the guest basket is fine; empty it after.
- When you finish: a short report — files changed, what matches the mockup (checked by screenshot at 1440 and 390),
  what does not match yet, anything you changed outside your ownership, anything you could not verify.
