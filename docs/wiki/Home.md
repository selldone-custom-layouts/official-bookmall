# Bookmall Reading Room

![Bookmall Reading Room on desktop and phone](https://raw.githubusercontent.com/selldone-custom-layouts/official-bookmall/main/docs/screenshots/cover.jpg)

**Bookmall Reading Room** is a custom storefront **Layout** for Selldone shops: a single-seller shop dressed as a classic, editorial website. A white page with soft tint bands, near-black ink and one Ink teal accent, Fraunces over Inter, and big photography in every section. A dark top bar with the shop's hours and contact, a white header with the shop's name as a centred serif wordmark (the city under it), a hero where the shop's photo runs to the window's edge with a framed photo across the seam, the shop in numbers beside its story, the best-selling collections as photo rows, how ordering works, an offer card beside the ways to receive an order, a gallery of the collections, today's selection as numbered rows with **Add to bag**, a full-width photo band, a marquee of the collections and the journal; collection pages with a filter panel; a product page with a buy column that stays in view, tabs and Buy together; a bag drawer, the checkout with a delivery sheet, the order page, an account and a 404 inside the Layout. Everything is drawn in **one colour family** (every ground, plate, line and word, the dark top bar and the footer follow the palette's hue) and **one shape language** (a circle for round things, 8 px panels, 4 px inner parts). Light is the default, with a dark mode in the same family. It says **bag**, never cart. Every word it writes is in English and Arabic (right to left).

It runs on **[bookmall.selldone.shop](https://bookmall.selldone.shop)**, one domain of the Selldone shop Bookmall. The shop's default address and its other domains carry other Layouts; Bookmall is pinned on its own domain only (see [Go Live](Go-Live)). It is built on the official [selldone/storefront](https://github.com/selldone/storefront), so Selldone's basket, checkout, payments and orders keep working underneath a new design.

## Start here

| I want to… | Page |
| --- | --- |
| Have an AI agent set it up on my shop | **[Install with AI](Install-with-AI)** |
| Set it up myself | [Manual Setup](Manual-Setup) |
| Know what my shop's data needs | [Shop Requirements](Shop-Requirements) |
| Build, upload and verify a release | [Build and Upload](Build-and-Upload) |
| Put it live on my shop or one domain | [Go Live](Go-Live) |
| Change the name, sections, pages, photos, languages | [Customize](Customize) |
| Change the colours, dark or light, the visitor switcher | [Theme and colours](Theme-and-colours) |
| Fix a problem | [Troubleshooting](Troubleshooting) |

## How a Selldone Layout works (one minute)

1. A **Layout** is a complete storefront app (Vue 3) that runs on Selldone's own servers instead of the default storefront.
2. You build it, zip it, and **upload** it to your Selldone developer account with the official [selldone-cli](https://github.com/selldone/cli). Each upload is a new **version**.
3. You **attach** a version to your shop, or to one domain of it.
4. Selldone injects **your** shop into the Layout: its title, collections, products, prices, delivery ways, payment methods, articles, languages, currencies and settings. Nothing about Bookmall is hard-coded: not the name (the wordmark is your shop's title), not a price, a delivery window or an opening hour. The only shop-specific files are the photos in `skins/bookmall/photos/`; without them every photo slot shows a designed fallback made of drawings and your own products. Another shop that imports the Layout gets its own data.

## The look

| Part | Bookmall |
| --- | --- |
| Grounds | a white page `#ffffff` with soft tint bands and cards `#f1fdfd`, plates `#e7f8f8`, a deeper tint `#c4f0f0`, near-black ink `#162525`, muted words `#516161`, lines `#cee5e5`; a dark top bar and footer in the family's darkest shade `#062425` with words `#ecfafa`. These are the Ink teal values: with another palette or a custom colour every one of them takes that colour's hue |
| Action colour | Ink teal `#005a5b` (white words 8.04:1) on every button, chosen state and link; on the dark top bar and footer the family's light shade (`--ly-act-dk`, `#6eb6b6`) marks the hover |
| Products | transparent cut-outs on a tinted plate, with a round near-black `−%` roundel when there is a saving |
| Type and icons | Fraunces for headings, the wordmark and numbers set large; Inter for reading, and in spaced capitals for eyebrows, buttons, the nav and the top bar; inline line icons; seven line drawings (the skin's own, under the names croissant, macaron, cupcake, cake, tart, cookie and whisk in `components/ly/ly-icons.ts`), faint in the title bands and in the photo slots' fallbacks |
| Shapes | one shape language: a circle for round things (the `−%` roundel, icon buttons, the mark, the map pin), 24 px for panels and photos, 12 px for inner parts (buttons, chips, fields, plates, thumbnails); square only where a band meets the window's edge; outlined serif numerals on the collection rows |
| Buttons | flat; hover changes the colour only; no line under any word or icon (the one exception is a link inside a post's own text); selection rings inside the box |
| Photos | eight photo slots (the hero's two, the gift band's two, the story, contact, the empty state, the spotlight) and one photo per category: your own photo when the Layout has one, else a designed tinted fallback; never a caption or a file name |
| Theme | light by default; the other mode in the same family (for Ink teal: page `#091111`, cards `#121e1e`, words `#e5f3f3`, links `#76bdbe`); five palettes (Ink teal, Forest, Oxblood, Midnight, Ochre) and a custom colour, each re-tinting the whole page; a visitor switcher (a footer row) on the showcase shop only (see [Theme and colours](Theme-and-colours)) |
| Languages | English (the base's own words also come in Arabic, right to left; this Layout's own `rr.*` words are English until translated in the skin); the currency pill in the top strip |

## What you get

- **Header:** a slim tinted strip (a seller note, the returns note when every print book carries the same returns
  period, Help, the currency pill and, with two or more languages, the language); a white main row with the wordmark
  (the shop's live title in Fraunces beside a small open-book mark), a wide pill search with an **All categories**
  styled select inside it, then Account, Wishlist and Basket as icon and word; a navigation row with **Browse**
  (opens on a click: every category in two columns beside up to three category photos; no dark overlay), the formats
  the shop really sells (Print, Ebooks, Audiobooks), Sellers, Publishers, Deals and Journal (only with posts). Search
  suggests books, authors and categories as you type. On a phone: menu, wordmark, account, basket and a full-width
  search; the menu shows six categories and "Show more", and there is no bottom tab bar.
- **Footer:** the family's dark panel with rounded top corners: the wordmark and one line, Shop, Categories, Sellers
  and Help columns from live data, the **Theme** row (palettes, a custom colour, Light / Dark) and the legal row.
- **Home,** in this order (a section without data draws nothing):
  1. **Hero:** the `hero` photo in a rounded frame, "Find your next read." on its calm side, "Search by mood" chips
     (the shop's own tags that have books), **Browse all books** and **Meet the sellers**;
  2. **Shop by category:** the categories as round photos in full rows (`col-<slug>` photos, a tinted initial
     without one);
  3. **New releases:** a sideways row of the books tagged `new release`;
  4. **Deals:** one tall book beside a four by two grid of small cards, equal heights, real discounts only;
  5. **Read it your way** on a tint band: Print, Ebooks, Audiobooks, each only if the shop has such books;
  6. **Meet the sellers:** each seller with goods as a wide card (cover, logo, line, facts from the seller's own
     profile, four of their books);
  7. **Book club picks** on a tint band (tag `book club`);
  8. a **spotlight** on one category with the `spot` photo;
  9. **Publishers:** the shop's brands as wordmarks set in type;
  10. the **gift band** (`gift` photo) with the books tagged `gift idea`;
  11. **From the journal**, last, only when the shop has posts of its own.
- **Cards:** the cover inside its own soft plate with a thin shelf line, the wishlist heart and compare in the plate's
  corner, the title in Fraunces (two lines), the author, the format line ("Paperback · Hardcover", "Ebook · PDF",
  "Audiobook · MP3 file"), the price with the struck price and the saving as text, "Sold by <seller>" and a
  full-width **Add to basket** pill that becomes "− n in basket +" in place. A book with formats says **See
  options** (a sheet with the formats and each seller's price); an out-of-stock book shows a quiet "Out of stock"
  under the price. Never a toast.
- **Listings** (a category, all books, search, deals, a seller, a publisher): a title band, a filter panel with
  **Availability first**, then Format, Author, Publisher, Genre, Reading age, Year, Price and Seller, built from the
  books' real specification with no counts beside the options; a styled Sort menu; five cards a row at 1440; a
  Filters sheet on a phone. Changing a sort or a filter keeps the scroll position. Every listing reads its books from
  Selldone, so a large catalogue pages with "Show more books".
- **Seller page:** cover, logo, name and line, About the shop beside the facts the seller's profile really has, the
  categories they sell in, their deals, then their books with the same filters. **Sellers** lists every seller with
  goods. **Publishers** lists the brands; a publisher page groups its books by author.
- **Product page:** three columns: the gallery (thumbnails beside the cover on its plate), the story column
  (breadcrumb by category, title, author and publisher links, format pills from the real variants, "At a glance"
  facts, the first lines of the description, tags) and a buy box that stays in view: each seller's price, struck
  price, saving and stock ("N in stock") for the chosen format, **Add to basket** that becomes a stepper, delivery
  notes from the shop's own ways, a link to the seller's shop. Under it: About this book with the full specification,
  pros and cons, ratings and reviews with an honest empty state, cross-sells and More from the seller. Ebooks and
  audiobooks are file downloads: no shipping notes, no stock count. On a phone a buy bar appears when the main
  button is out of view.
- **Compare:** sticky heads, "Only differences", the shop's own specification groups, an "Add a book" column, each
  column at least 244 px wide.
- **Basket and checkout:** a basket drawer (lines grouped by seller, "− n +", the receipt); one basket page with the
  lines grouped by seller, Contact, the address (a sheet with the map), the delivery ways as cards, a note, the receipt
  and **Place order**, which opens Selldone's payment window. Print books and downloads are two Selldone baskets
  and check out one after the other; the page says so.
- **Orders and account:** the order page (named progress steps, the books, messages with the shop, the receipt, the
  receiver), the account (side menu, orders, addresses, wishlist) and a sign-in sheet.
- **Content pages:** the journal and a post (one reading column, the books it links to in one row), About, FAQ,
  Terms, Privacy, Contact (the form and the side column end on the same line), Delivery and returns, and a 404 inside
  the Layout. Until the shop writes its own text, About, Terms, Privacy and FAQ show sample text marked as such.

Bookmall Reading Room is built on the Layout base (`layout-base`) and starts from the base's multi-seller Layout: the
buy flow underneath (Selldone's and the base's scripts for the basket, checkout, order, account, sign-in and compare)
is the base's; the look is the approved mockup "Reading Room", ported class for class (`style/ly/rr-*.css`).

## Screens

| Desktop | Phone |
| --- | --- |
| ![Home](https://raw.githubusercontent.com/selldone-custom-layouts/official-bookmall/main/docs/screenshots/desktop-home.jpg) | ![Home on a phone](https://raw.githubusercontent.com/selldone-custom-layouts/official-bookmall/main/docs/screenshots/phone-home.jpg) |
| ![A collection](https://raw.githubusercontent.com/selldone-custom-layouts/official-bookmall/main/docs/screenshots/desktop-category.jpg) | ![A collection on a phone](https://raw.githubusercontent.com/selldone-custom-layouts/official-bookmall/main/docs/screenshots/phone-category.jpg) |
| ![A product](https://raw.githubusercontent.com/selldone-custom-layouts/official-bookmall/main/docs/screenshots/desktop-product.jpg) | ![A product on a phone](https://raw.githubusercontent.com/selldone-custom-layouts/official-bookmall/main/docs/screenshots/phone-product.jpg) |
| ![The bag](https://raw.githubusercontent.com/selldone-custom-layouts/official-bookmall/main/docs/screenshots/desktop-cart.jpg) | ![The bag on a phone](https://raw.githubusercontent.com/selldone-custom-layouts/official-bookmall/main/docs/screenshots/phone-cart.jpg) |

Photos made with Magnific for this Layout.

## Tested

Every release is checked before it goes up (the production bundle through the live shop's own HTML) and on the live shop after it is pinned (the full suite, each check at `TOTAL 0`). The table for each version is in the repository's [`README.md`](https://github.com/selldone-custom-layouts/official-bookmall/blob/main/README.md#tests).

## Links

- Live shop: <https://bookmall.selldone.shop>
- Repository: <https://github.com/selldone-custom-layouts/official-bookmall>
- What Bookmall is, how the mockup became the Layout, the colour family, the shape language, photos, data rules, checks and releases: [`LAYOUT.md`](https://github.com/selldone-custom-layouts/official-bookmall/blob/main/LAYOUT.md); the base it is skinned from: [`BASE.md`](https://github.com/selldone-custom-layouts/official-bookmall/blob/main/BASE.md)
- All official custom Layouts: <https://github.com/selldone-custom-layouts>
- Selldone: <https://selldone.com>
