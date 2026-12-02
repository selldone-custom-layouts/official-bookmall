# Regent Arcade Marketplace — release notes

**Regent Arcade Marketplace** (package `regent-arcade-marketplace`) is a multi-vendor marketplace Layout of the Selldone
shop **Royal Life** (shop 839, xapi `my-sample`), live on **marketplace.hanscristy.com** (tested first on regent.selldone.shop). It is a skin of the Layout base
(see [`BASE.md`](BASE.md)) that starts from Depot's code (the tool superstore: header, mega menu, listing filters, buy
box) and adds the marketplace: sellers, their shopfronts, seller offers in the buy box and listings read from Selldone.
The design is in `../regent-design/DESIGN.md`.

## Setup

| Area | What is set |
| --- | --- |
| Repo | `regent-layout` inside `Royal Life Custome Layout Claude/` (kept out of that folder's own repo by `.git/info/exclude`), branch `main`; remote `upstream` (selldone/storefront, fetch only, push disabled); nothing on GitHub until the owner says so |
| Names | `manifest.json` and `selldone-layout.json` from the skin (`package` is permanent after the first upload; the `description` was written before the first upload) |
| Dev server | port **9195**, shop `my-sample` (`.env`); `npm run serve`; the checks need `KIT=<workspace>/new-shop-kits` and `PW=<a playwright>` because this repo is not inside the Kalio workspace |
| Skin | Regent blue, Emerald, Garnet, Graphite (brand `regent`), Fraunces over Manrope, radius 16 / 8 px, basket word "cart" |
| Layout id | **57** (deploy 849 = 1.0.0, server copy verified: extracting false, error null, shop.js and shop.css equal); domains 1288 and 194 pinned to exactly 57@1.0.8, mode private |
| Domains | **marketplace.hanscristy.com** (Selldone domain **194**, primary, home = shop page; the owner's own Cloudflare zone with Rocket Loader on) since 29 Nov 2026, and the test domain regent.selldone.shop (domain **1288**, Cloudflare A + TXT, ssl_proxy, home = shop page). Both pin an exact version: a new release goes live only after each domain is pinned to it. The shop default stays Layout 22 (the Amazon Layout, version null = latest) for every other address of the shop; to go back on the main domain, set domain 194's layout mode to `inherit` |

## What makes it Regent

| Area | Where | What |
| --- | --- | --- |
| Marketplace reads | `components/ly/regent/ra-market.ts` | the public vendor list; each seller's shelf (four products, read three at a time, shown as they arrive); the departments that hold goods and their children in ONE read (`dir "*"` with the roots in `dirs`); sessionStorage cache for ten minutes; 429 retries |
| Header | `components/ly/shell/LyHeader.vue` | arched doorway mark, Departments mega menu (sub-departments as arched windows), Brands, Sellers, Deals, What's new; the merchant's own header-menu links (type `link`) in the service strip; Selldone's second menu bar (`.s--storefront-top-menu`) hidden |
| Home | `components/ly/regent/home/` | RaHero (the arcade's entrance as a slider of up to three chapters, mockup A; no counts and no tags), RaDepts (arched windows rail), RaDeals, RaSellers + RaFront (shopfronts; the last row always full by widening the first fronts), RaExplore (best sellers, new in, top rated from real ratings), RaBrandWall, RaTrust, RaWhy, RaStory, RaJournal |
| Listing | `components/ly/shop/LyListing.vue` | department, seller, search and offers pages read their products from Selldone (120 a read: a multiple of 2, 3, 4 and 5 cards a row; "Show more products"); a department shows its own sub-departments as arched windows (a department of departments shows only them); a seller page gets the shopfront head (`ra-vhead`) |
| Sellers page | `components/ly/regent/pages/RaSellersPage.vue`, route `/sellers` (`RaSellers`) | every seller with goods as a shopfront, the arcade photo in the head |
| Product | `components/ly/product/LyProductOverview.vue`, `components/ly/regent/RaSellerOffers.vue` | every seller's offer for the chosen variant (sign, stock, price), the cart line from the seller picked (`addVariant(..., offer)` in `kalio-basket.ts`, `changeVendor` moves an existing line), the price follows the chosen offer, the first four delivery ways and a link to all; the merchant's landing block on a light island in dark mode |
| Footer | `components/ly/shell/LyFooter.vue`, `layouts/StorefrontLayout.vue` | service band with one way of each kind and "Every delivery way"; Regent's footer is always drawn (the shop's custom footer code is not, as on the earlier Layout) so the Theme row is always there |
| Styles | `style/ly/ra.css` (shell, cards), `style/ly/ra-home.css` (home), `style/ly/ra-pages.css` (listing, product, pages) | one colour family, Fraunces over Manrope, 16 / 8 px and the arch |

## Photos

| Slot | File | Size | Where |
| --- | --- | --- | --- |
| hero | `skins/regent/photos/hero.webp` | 2400 × 1029 | home entrance (Magnific: the glass-roofed arcade) |
| hero-sq | `skins/regent/photos/hero-sq.webp` | 900 × 900 | home entrance on a phone (a shopper at a lit window) |
| arcade | `skins/regent/photos/arcade.webp` | 1280 × 720 | the sellers page head (a seller handing a parcel across the counter) |
| about | `skins/regent/photos/about.webp` | 1440 × 960 | the story (the packing room) |

## Checks

<!-- CHECKS:START -->
29 Nov 2026, on regent.selldone.shop. 1.0.0: the full fast-check suite: ring, card-edge, corner, circle, cart, currency, shape, underline, variant TOTAL 0 (1440, 1024, 820, 390 and the wide widths; light, dark, every palette and custom colours); contrast 14 (Selldone's carousel dots), box 4, text-col 7. hover-contrast-check TOTAL 0 (7 pages, light and dark); cart-line-check TOTAL 0 (390, 360). 1.0.1: contrast TOTAL 0, box TOTAL 0; text-col 2 outside Arabic (a word in the merchant's own page-builder block at 820; one card name in one state of the phone deals page). Guest checkout walk on 1.0.1, nothing ordered, the cart emptied: WALK OK at 1440, 1024, 820 and 390 (cart, checkout, address on the map, the seller's door way, Selldone's payment window). Production bundle check OK before each upload; 274 files. i18n-ar is not counted: the shop has no Arabic (en, es, da, ja, zh), so no right-to-left run applies; the Layout's own words are English for now.
<!-- CHECKS:END -->

## Releases

| Version | Date | Layout | Deploy | What |
| --- | --- | --- | --- | --- |
| 1.0.8 | 2026-11-29 | 57 | 860 | The Brands menu shows the eleven brands with the most goods and a See all brands tile (two full rows), not every brand. Pinned on domains 194 and 1288 |
| 1.0.7 | 2026-11-29 | 57 | 859 | The slide photo under its shade (z-index -2): the words read on every slide. Pinned on domains 194 and 1288 |
| 1.0.6 | 2026-11-29 | 57 | 856 | A deeper shade behind the words on the sellers and delivery slides (not pinned on the main domain) |
| 1.0.5 | 2026-11-29 | 57 | 854 | The home hero becomes a slider (mockup A, the owner's pick): the marketplace; the sellers (when the shop has sellers with goods); to your door (when it has delivery ways); chapter tabs with a progress line, arrows and pause, story bars and swipe on a phone; seven seconds a slide, holds on hover or focus, still for reduced motion; no tags and no seller signs on the slides; photo slots `slide-sellers`, `slide-door` (+ `-sq`) (test domain only) |
| 1.0.4 | 2026-11-29 | 57 | 853 | A language pick reloads the page once, so the shop's own data (departments, product names, sellers' lines; translated in Selldone the same day) is read again with the new X-Localization; the market cache is kept per language. Pinned on domains 194 and 1288; Spanish checked live on the test domain (departments, hero, menus) |
| 1.0.3 | 2026-11-29 | 57 | 852 | No counts of the shop's size anywhere (owner's rule): the hero's numbers row, sub-department counts, the seller head's product count, "n sellers offer this", "All n delivery ways", "n ways in all", "Show n more"; the Layout description without them |
| 1.0.2 | 2026-11-29 | 57 | 851 | The Layout's own words in Spanish and Danish (kit base es/da; `regent.es.ts`, `regent.da.ts`: 1,239 words each, loaded only when picked) |
| 1.0.1 (main domain) | 2026-11-29 | 57 | 850 | The owner switched marketplace.hanscristy.com to Regent: domain 194 moved from `inherit` (Layout 22 1.0.3) to `private` 57@1.0.1; the page now loads release 01M8J8PZ2BK49XRPWNHKB0SWVF |
| 1.0.1 | 2026-11-29 | 57 | 850 | The checkout's Compare the options only when the shop's own ways are there to compare (the walk found it empty for a basket shipped by its seller); Selldone's carousel dots in the family colours; air between a horizontal card's name and photo. Server copy verified; domain 1288 pinned to 57@1.0.1 |
| 1.0.0 | 2026-11-29 | 57 | 849 | First release: the arcade home, arched departments, sellers as shopfronts and their pages, listings read from Selldone, the buy box with every seller's offer and the sticky right rail; pinned on regent.selldone.shop only (marketplace.hanscristy.com still on Layout 22 1.0.3) |
