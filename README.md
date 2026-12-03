<p align="center">
  <img src="docs/screenshots/cover.jpg" alt="Bookmall Reading Room, a custom Layout for Selldone, on desktop and phone" width="100%">
</p>

<h1 align="center">Bookmall Reading Room</h1>

<p align="center">
  <b>Independent booksellers, one basket.</b><br>
  A custom Selldone Layout built on the official <a href="https://github.com/selldone/storefront">selldone/storefront</a>.
</p>

<p align="center">
  <a href="https://bookmall.selldone.shop"><img src="https://img.shields.io/badge/live%20shop-bookmall.selldone.shop-005A5B?style=flat-square" alt="Live shop"></a>
  <a href="https://github.com/selldone-custom-layouts/official-bookmall/wiki"><img src="https://img.shields.io/badge/docs-wiki-062425?style=flat-square" alt="Wiki"></a>
  <a href="https://github.com/selldone-custom-layouts/official-bookmall/wiki/Install-with-AI"><img src="https://img.shields.io/badge/set%20up-with%20AI-D6F8F8?style=flat-square" alt="Set up with AI"></a>
  <img src="https://img.shields.io/badge/Selldone-Layout-2B2F7A?style=flat-square" alt="Selldone Layout">
  <img src="https://img.shields.io/badge/Vue-3-1fc8a9?style=flat-square&logo=vuedotjs&logoColor=white" alt="Vue 3">
  <img src="https://img.shields.io/badge/language-en-26333A?style=flat-square" alt="Languages">
</p>

<p align="center">
  <a href="https://bookmall.selldone.shop"><b>Open the live shop</b></a> ·
  <a href="https://github.com/selldone-custom-layouts/official-bookmall/wiki/Install-with-AI">Set it up with AI</a> ·
  <a href="https://github.com/selldone-custom-layouts/official-bookmall/wiki/Manual-Setup">Manual setup</a> ·
  <a href="https://github.com/selldone-custom-layouts/official-bookmall/wiki/Shop-Requirements">What your shop needs</a> ·
  <a href="https://github.com/selldone-custom-layouts">All Selldone custom layouts</a>
</p>

---

## What it is

**Bookmall Reading Room** — A calm, literary bookshop for many sellers: books on soft plates, round category photos, sellers with their own pages, a buy box that compares each seller's price, Fraunces over Inter in one colour family, light and dark.

- **one colour family**: the palette's hue gives every ground (the white page, its soft tint bands, the plates, the lines, the words, the dark top bar and footer) and the one action colour (Ink teal `#005a5b` by default), so a palette or a custom colour re-tints the whole page;
- Fraunces for headings, the wordmark and numbers set large, over Inter for reading, buttons and the nav;
- **one shape language**: circles for round things, 24 px panels and photos, 12 px inner parts; square only where a band meets the window's edge; focus rings inside the box, one per control;
- photography in every slot (the shop's own photos, with designed fallbacks drawn from the shop's own products);
- flat buttons, hover changes the colour only, no line under any word or icon;
- light by default, with the other mode in the same family; a **Theme** row in the footer on the showcase shop: Ink teal, Forest, Oxblood, Midnight, Ochre, a **Custom colour** and Light / Dark;
- it says **basket**; its own words are in English (the base's words also come in Arabic, right to left).

It runs on **[bookmall.selldone.shop](https://bookmall.selldone.shop)**, one domain of the Selldone shop Bookmall (Selldone lets each domain of a shop carry its own Layout; the shop's default and its other domains keep theirs).

Everything is read live from the shop: its title (drawn as the wordmark), collections, products, prices and savings, delivery ways with their days, fees and time windows, the pickup point and its hours, the way to pay, the articles. Nothing about Bookmall is written in the code, so another shop that imports the Layout gets its own data. Selldone's own bag, checkout, payments and orders keep working underneath.

## The home

| # | Section | Variant | What it shows |
| --- | --- | --- | --- |
| 1 | `rr-hero` | `reading` | Reading Room: the hero photo in a rounded frame, the headline on its calm left side, 'Search by mood' chips (the shop's real tags), Browse all books and Meet the sellers. |
| 2 | `rr-cats` | `discs` | Reading Room: the live categories as round photos in full rows of five, names under them. |
| 3 | `rr-tagrow` | `new-release` | Reading Room: a sideways row of the books tagged 'new release'. |
| 4 | `rr-deals` | `bento` | Reading Room: one tall feature book (the biggest live saving) beside a 4 x 2 grid of cards; only real discounts on books in stock. |
| 5 | `rr-formats` | `panels` | Reading Room: 'Read it your way': one panel per format the shop sells (print, ebooks, audiobooks), each opening the listing filtered by that format. |
| 6 | `rr-sellers` | `wide` | Reading Room: the sellers with books on sale as wide cards (logo, name, their own description, four of their books). |
| 7 | `rr-tagrow` | `book-club` | Reading Room: a sideways row of the books tagged 'book club'. |
| 8 | `rr-spot` | `category` | Reading Room: a spotlight on one category (HOME.spot in rr-home.ts): the spot photo, the category's own title and description, four of its books. |
| 9 | `rr-pubs` | `wordmarks` | Reading Room: the publishers (the products' brand) as wordmarks drawn in type, one row. |
| 10 | `rr-gift` | `band` | Reading Room: the gift photo band and a row of the books tagged 'gift idea'. |
| 11 | `rr-journal` | `cards` | Reading Room: the three newest posts of the shop's own, last on the page; nothing at all without posts. |

A section the shop has no data for hides itself; tint bands alternate with white.

## Screenshots

| Desktop | Phone |
| --- | --- |
| ![Home on desktop](docs/screenshots/desktop-home.jpg) | ![Home on a phone](docs/screenshots/phone-home.jpg) |
| ![A collection on desktop](docs/screenshots/desktop-category.jpg) | ![A collection on a phone](docs/screenshots/phone-category.jpg) |
| ![A product on desktop](docs/screenshots/desktop-product.jpg) | ![A product on a phone](docs/screenshots/phone-product.jpg) |
| ![The basket on desktop](docs/screenshots/desktop-cart.jpg) | ![The basket on a phone](docs/screenshots/phone-cart.jpg) |

Taken from the live shop on 3 Dec 2026 (1.0.2): `node --use-system-ca scripts/doc-shots.cjs`.

## Tests

Every check runs one browser at a time against the shop, at 1440px, 1024px and 390px, dark and light, every palette and the custom colours #ffff00, #00ffff and #111111, and Arabic (right to left). The target for each is **TOTAL 0**.

<!-- TESTS:START -->
3 Dec 2026, on bookmall.selldone.shop (1.0.1, the full fast-check suite at 1440, 1024, 820 and 390; light, dark, every palette, the custom colours, Arabic): ring, card-edge, corner, circle, cart and underline **TOTAL 0**; contrast, box, shape, text-col, variant and currency still had findings; 1.0.2 is the second round of fixes for them, and the suite has not been run again on 1.0.2 yet; i18n counts the Arabic run because the Layout's own words are English only. Production bundle check OK before each upload (296 files). A live guest order on 1.0.2 (cash on delivery) went through the basket, checkout and the order page. Details: [`LAYOUT.md`](LAYOUT.md).
<!-- TESTS:END -->

## Photos

| Slot | File | Size | In the build |
| --- | --- | --- | --- |
| hero | `skins/bookmall/photos/hero.webp` | 2100 × 900 | yes |
| hero-sq | `skins/bookmall/photos/hero-sq.webp` | 900 × 1000 | yes |
| gift | `skins/bookmall/photos/gift.webp` | 2100 × 900 | yes |
| gift-sq | `skins/bookmall/photos/gift-sq.webp` | 900 × 1000 | yes |
| story | `skins/bookmall/photos/story.webp` | 1500 × 1000 | yes |
| contact | `skins/bookmall/photos/contact.webp` | 1500 × 1000 | yes |
| empty | `skins/bookmall/photos/empty.webp` | 1500 × 1000 | yes |
| spot | `skins/bookmall/photos/spot.webp` | 1200 × 700 | yes |
| each collection | `skins/bookmall/photos/col-<slug of its title>.webp` | 900 × 900 | 10 file(s); a collection without one shows its best sellers on a plate |

## Use it on your shop

| You want to… | Read |
| --- | --- |
| Let an AI agent (Claude Code, Codex…) set it up for your shop | [Install with AI](https://github.com/selldone-custom-layouts/official-bookmall/wiki/Install-with-AI) |
| Do it yourself, step by step | [Manual Setup](https://github.com/selldone-custom-layouts/official-bookmall/wiki/Manual-Setup) |
| Know what data your shop needs for the design to look right | [Shop Requirements](https://github.com/selldone-custom-layouts/official-bookmall/wiki/Shop-Requirements) |
| Build, upload and verify a release | [Build and Upload](https://github.com/selldone-custom-layouts/official-bookmall/wiki/Build-and-Upload) |
| Put the Layout live on your shop, or on one domain of it | [Go Live](https://github.com/selldone-custom-layouts/official-bookmall/wiki/Go-Live) |
| Change the name, sections, pages, photos or languages | [Customize](https://github.com/selldone-custom-layouts/official-bookmall/wiki/Customize) |
| Change the colours, dark or light, the visitor switcher | [Theme and colours](https://github.com/selldone-custom-layouts/official-bookmall/wiki/Theme-and-colours) |
| Fix a blank page, a rejected upload or an old version showing | [Troubleshooting](https://github.com/selldone-custom-layouts/official-bookmall/wiki/Troubleshooting) |

## Quick start (developers)

```bash
git clone https://github.com/selldone-custom-layouts/official-bookmall.git
cd official-bookmall
npm run setup            # the six Selldone modules (modules/)
for p in components translate; do git -C modules/$p apply ../../patches/modules-$p.kalio.patch; done
npm install --force
npm run serve            # dev server on http://localhost:9211, reading the shop named in .env
```

The skin is `skins/bookmall/skin.json` (names, palettes, fonts, radius, wordmark, basket word, home sections, photo slots, loading screen) with its photos in `skins/bookmall/photos/`; after a change run `node scripts/skin-apply.mjs`. Releases:

```bash
LAYOUT_ID=<your Layout id> SELLDONE_CLI_SRC=<cli clone> bash scripts/release.sh <new version> desk
```

Leave `LAYOUT_ID` out on the first upload; use the id printed after it from then on. Never reuse a version number. Keep the build at 300 files or fewer (the release script prints the count).

## Where things are

| Area | Files |
| --- | --- |
| The skin (the only file that makes this Layout this Layout) | [`skins/bookmall/skin.json`](skins/bookmall/skin.json), photos in `skins/bookmall/photos/` |
| Generated from the skin (never edit) | `components/ly/skin.gen.ts`, `style/ly-skin.gen.scss`, `manifest.json`, `selldone-layout.json`, `.env`, `scripts/loading/config.json`, `checks/` |
| Your theme (palette, brand colour, mode, switcher) | [`components/ly/ly-theme.settings.ts`](components/ly/ly-theme.settings.ts) |
| The colour family | [`components/ly/ly-family-core.ts`](components/ly/ly-family-core.ts) (maths), [`ly-family.ts`](components/ly/ly-family.ts) (painting) |
| The look | [`style/ly/`](style/ly/) (`rr-tokens.css`, `rr-kit.css`, `rr.css`, `rr-home.css`, `rr-list.css`, `rr-product.css`, `rr-flow.css`, `rr-read.css`, `rr-fix.css` over the base's `base.css`, `pages.css`, `look.css`), [`style/ly-layout.scss`](style/ly-layout.scss), [`style/ly-sd.scss`](style/ly-sd.scss) |
| Header, basket drawer, footer, splash | [`components/ly/shell/`](components/ly/shell/) |
| Home and its sections | [`components/ly/home/`](components/ly/home/) (`LyHome.vue`, `sections.json`), [`components/ly/room/home/`](components/ly/room/home/) |
| Sellers, listings, product page parts | [`components/ly/room/`](components/ly/room/) |
| Words (English and Arabic) | [`components/kalio/i18n/ly.en.ts`](components/kalio/i18n/ly.en.ts), [`ly.ar.ts`](components/kalio/i18n/ly.ar.ts); the skin's own words in `skin.json` "words" |
| Release notes, Layout id, checks of each version | [`LAYOUT.md`](LAYOUT.md) |
| The base this Layout is a skin of | [`BASE.md`](BASE.md) |
| Checks and release tooling | [`scripts/`](scripts/) (`run-checks.sh`, `fast-checks.config.mjs`, `release.sh`, `prod-check.mjs`, `checkout-walk.mjs`, `publish-github.sh`) |
| Selldone storefront's original README | [`README.selldone.md`](README.selldone.md) |

## Credits and license

Built on the official [Selldone Storefront](https://github.com/selldone/storefront) (MIT License, © Selldone); see [`LICENSE.md`](LICENSE.md). Photos made with Magnific for this Layout. Part of **[Selldone Custom Layouts](https://github.com/selldone-custom-layouts)**.
