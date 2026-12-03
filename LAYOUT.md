# Bookmall Reading Room — release notes

**Bookmall Reading Room** (package `bookmall-reading-room`) is a multi-seller bookshop Layout of the Selldone shop
**Bookmall** (shop 16199, xapi `bookmall`), live on **bookmall.selldone.shop**. It is a skin of the Layout base (see
[`BASE.md`](BASE.md)); the code started from the Regent Arcade Marketplace Layout (the marketplace reads, seller pages,
the buy box with every seller's offer) under its own class prefix `rr-`, and the look is Design A of the Bookmall
mockups ("Reading Room", `../bookmall-design/a/`, ported as described in [`PORTING.md`](PORTING.md)).

## Setup

| Area | What is set |
| --- | --- |
| Repo | `bookmall-layout`, branch `main`; remote `upstream` (selldone/storefront, fetch only, push disabled); `origin` = `selldone-custom-layouts/official-bookmall` (created 3 Dec 2026, public; the first push of main waits on GitHub push protection, which reads the storefront's public Mapbox `pk.` key in `StorefrontUserAddresses.vue` as a secret, the same line every earlier official repo carries) |
| Official catalog | entry **26** `bookmall-reading-room` (Books & Media), draft with its cover and 20 photos (desktop and phone, captioned) from the live shop, linked to Layout 59; to be published with deploy 898 (1.0.2) once the repo is on GitHub. Media in `catalog-media/bookmall-reading-room/` of the kit workspace |
| Names | `manifest.json` and `selldone-layout.json` from the skin (`package` is permanent after the first upload; the `description` was written before the first upload, Selldone keeps it) |
| Dev server | port **9211**, shop `bookmall` (`.env`); `npm run serve` |
| Skin | `skins/bookmall/skin.json`: Ink teal, Forest, Oxblood, Midnight, Ochre (brand `ink-teal`), light by default, Fraunces over Inter, basket word "basket" |
| Layout id | **59** (deploy 895 = 1.0.0, server copy verified: extracting false, error null, shop.js and shop.css equal) |
| Domain | **bookmall.selldone.shop** (Selldone domain **1291**, primary, Cloudflare A + TXT, ssl_proxy, home = shop page), layout mode `private`, pinned to exactly **59@1.0.2**. A new release goes live only after the domain is pinned to it. The shop's default Layout is not touched; the second Bookmall design (Bookio Marquee) runs on bookio.selldone.shop (domain 1292) |

## Pages

| Page | Route | What |
| --- | --- | --- |
| Home | `/` | the eleven sections below, each hidden when the shop has no data for it |
| Category | `/<category>-category` | the category's head, its sub-categories as round photos, every book read from Selldone with the filter panel (availability first, format, author, publisher, price, seller), styled menus for sort and filters, "Show more" |
| Search and deals | `/search`, `?offers=1` | the same listing with the query or only discounted books |
| Seller | `/@<slug>-<vendor id>` | the seller's head (logo, cover, their own description and extra fields), their books; a card opens the options sheet for a book other sellers price too (never another seller's offer) |
| Sellers | `/sellers` | every seller with books on sale as a wide card with four of their books |
| Publishers | `/brands` | the products' brands (the publishers) as wordmarks, each opening its books |
| Product | `/product/<id>` | gallery, format choice (Paperback / Hardcover variants or a file), facts at a glance from the spec, the sticky buy box with every seller's price, saving and stock for the chosen format, the description, specification, reviews with an honest empty state, related books |
| Compare | `/comparison` | books side by side by their spec rows |
| Basket | drawer + `/basket/PHYSICAL`, `/basket/FILE` | the drawer from the header; the basket page split by seller (each seller's lines, delivery and subtotal) |
| Checkout and order | Selldone's checkout, `/basket/.../order/...` | address, delivery way, Selldone's payment window; the order page with the receipt by seller and how it is paid |
| Account and sign-in | `/user/...`, sign-in sheet | the base's account ("desk": side rail and order cards) in the Reading Room look |
| Reading pages | `/about-us`, `/terms`, `/privacy`, `/faq`, `/blog`, `/contact-us` | the shop's own pages and posts in the reading column; delivery and returns `/help/delivery`, the pickup point `/pickup-point` |

## Home

1. **rr-hero** (reading): the hero photo in a rounded frame, the headline on its calm side, "Search by mood" chips (the shop's real tags), Browse all books and Meet the sellers.
2. **rr-cats** (discs): the live categories as round photos in full rows of five.
3. **rr-tagrow** (new-release): a sideways row of the books tagged "new release".
4. **rr-deals** (bento): the book with the biggest live saving tall beside a 4 × 2 grid; only real discounts on books in stock.
5. **rr-formats** (panels): "Read it your way", one panel per format the shop sells (print, ebooks, audiobooks), each opening the listing filtered by that format.
6. **rr-sellers** (wide): the sellers with books on sale (logo, name, their own description, four of their books).
7. **rr-tagrow** (book-club): the books tagged "book club".
8. **rr-spot** (category): one category in the spotlight with the spot photo, its own title and description and four books.
9. **rr-pubs** (wordmarks): the publishers drawn in type.
10. **rr-gift** (band): the gift photo band and the books tagged "gift idea".
11. **rr-journal** (cards): the three newest posts, last on the page; nothing without posts.

## Design tokens

`style/ly/rr-tokens.css` maps the mockup's token names once onto the base's computed colour family
(`components/ly/ly-family-core.ts` writes `--ly-*` on `<html>` for the palette, a custom colour and the mode), so no
`rr-` stylesheet holds a fixed colour and the footer's Theme row re-tints every ground.

| Token | Value |
| --- | --- |
| Family | `--f-50` band, `--f-100` placeholder, `--f-200` tint, `--f-300` placeholder line, `--f-900` the family dark (top strip and footer in both modes) |
| Words and grounds | `--ink`, `--muted`, `--bg`, `--surface` (paper), `--plate` (the soft plate under a book), `--line`, `--scrim` |
| Action | `--brand` (Ink teal `#005a5b` by default), `--brand-2`, `--on-brand`, `--accent` (action colour as text) |
| On photos | `--paper`, `--photo-ink`, `--photo-tint` (the same in light and dark) |
| Shape | circle 50 %, `--r-pill` 999 px, `--r-panel` 24 px, `--r-inner` 12 px; square only where a band meets the window's edge; no shadows |
| Type | `--serif` Fraunces (headings, wordmark, large numbers, weight 550), `--sans` Inter (reading, buttons, nav) |
| Width | `--wrap` 1280 px, `--wrap-wide` 1440 px |

Palettes: Ink teal `#005a5b`, Forest `#295935`, Oxblood `#7a3336`, Midnight `#284e7d`, Ochre `#815b1f`, or any custom colour
(`components/ly/ly-theme.settings.ts`); light with a dark mode in the same family. The Theme row in the footer shows on
the showcase shops only.

## Marketplace features

| Area | Where | What |
| --- | --- | --- |
| Marketplace reads | `components/ly/room/rr-market.ts` | the public vendor list, each seller's shelf, the categories that hold books in one read; sessionStorage cache; 429 retries |
| Seller offers | `components/ly/room/RrSellerOffers.vue` | every seller's price, saving and stock for the chosen format in the buy box; the basket line comes from the seller picked and moves when another seller is picked |
| Sold by | the card (`components/ly/ui/LyCard.vue`) | title, author, format, price with the saving in words, a Sold by line, an Add to basket pill that becomes a stepper in place |
| Filters | `components/ly/room/list/RrFilterPanel.vue`, `rr-list.ts` | from the books' real specification: availability first, format, author, publisher, price bands, seller |
| Seller head | `components/ly/room/list/RrSellerHead.vue` | logo, cover, the seller's own description and the rows their public profile really has (Selldone's vendor augment: ships from, dispatch, returns, each only when set) |
| Styled menus | `components/ly/room/ui/RrSelect.vue` | no native select popup anywhere (owner's mockup report) |
| Basket by seller | `pages/basket/cart/StorefrontPageBasketCart.vue` | a group per seller with its lines, delivery and subtotal; the order receipt by seller |
| Files | product page, basket `FILE` | ebooks and audiobooks sold as file downloads |

## Known Selldone limits (seen on the Bookmall shop)

- **Downloads cannot be paid by cash on delivery.** A file basket (ebooks, audiobooks) needs an online gateway; with only
  COD on the shop, a file basket stops at the payment step. The Layout shows what Selldone offers and does not invent a way.
- **One shipping way per order.** Selldone sets one delivery way for the whole physical basket, even when the books come
  from several sellers; the basket shows the groups by seller, but the order carries one way.
- **The courier covers 30 km around Wichita, Kansas.** The shop's own courier delivers only inside that radius; an
  address outside it gets no delivery way at checkout.
- No vendor reviews, vendor follow, make-an-offer, bundles or condition filter in Selldone, so the Layout has none.

## Photos

| Slot | File | Size | Where |
| --- | --- | --- | --- |
| hero | `skins/bookmall/photos/hero.webp` | 2100 × 900 | home hero |
| hero-sq | `skins/bookmall/photos/hero-sq.webp` | 900 × 1000 | home hero on a phone |
| gift | `skins/bookmall/photos/gift.webp` | 2100 × 900 | the gift band |
| gift-sq | `skins/bookmall/photos/gift-sq.webp` | 900 × 1000 | the gift band on a phone |
| story | `skins/bookmall/photos/story.webp` | 1500 × 1000 | about |
| contact | `skins/bookmall/photos/contact.webp` | 1500 × 1000 | contact |
| empty | `skins/bookmall/photos/empty.webp` | 1500 × 1000 | empty states |
| spot | `skins/bookmall/photos/spot.webp` | 1200 × 700 | the category spotlight |
| each collection | `skins/bookmall/photos/col-<slug>.webp` | 900 × 900 | 10 category photos |

All made with Magnific for this Layout.

## Checks

<!-- CHECKS:START -->
3 Dec 2026, on bookmall.selldone.shop. 1.0.1, the full fast-check suite (1440, 1024, 820, 390; light, dark, every palette, the custom colours, Arabic): ring, card-edge, corner, circle, cart and underline TOTAL 0; contrast 184, box 54, shape 60, text-col 2, variant 2, currency 1, i18n 765 (the Layout's own words are English only, so the Arabic run counts every word). 1.0.2 fixed the second round of these (logos, captions, covers, scenes, thumbnails in dark, the payment window's corners); the full suite has not been run again on 1.0.2. Production bundle check OK before each upload; 296 files. A live guest order on 1.0.2 (SM-52, cash on delivery) went through the basket, checkout, address, delivery way and the order page.
<!-- CHECKS:END -->

## Releases

| Version | Date | Layout | Deploy | What |
| --- | --- | --- | --- | --- |
| next (not uploaded) | 2026-12-03 | 59 | — | The order page's "By seller" receipt rows no longer take the basket's seller-panel style (`rr-by-row`) |
| 1.0.2 | 2026-12-03 | 59 | 898 | A seller page's card opens the options sheet for a book other sellers price too (never another seller's offer); second round of check fixes (logos, captions, covers, scenes, thumbnails in dark, payment window corners). Server copy verified; domain 1291 pinned to 59@1.0.2 |
| 1.0.1 | 2026-12-03 | 59 | 897 | The page ground above the footer, seller logos, plates light in dark mode, photo under words as a background, the shape scale on plates and scenes, pressed chips, an honest seller note. Server copy verified |
| 1.0.0 | 2026-12-03 | 59 | 895 | First release: the Reading Room shell, home, sellers, listings and card, compare, product, basket and checkout, order, account, sign-in and reading pages; pinned on bookmall.selldone.shop (domain 1291) |
