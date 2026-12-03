#!/usr/bin/env node
/*
 * rr-docs-patch.cjs — after `node scripts/render-docs.mjs`: the base's templates describe the base's classic home and
 * header; this Layout has its own, so the parts that describe pages are replaced here (run it every time the docs are
 * rendered).   node scripts/rr-docs-patch.cjs
 */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const rd = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const wr = (f, t) => fs.writeFileSync(path.join(ROOT, f), t);
const between = (text, startRe, endRe, replacement) => {
  const a = text.search(startRe);
  if (a < 0) throw new Error("start not found: " + startRe);
  const rest = text.slice(a);
  const m = rest.slice(1).search(endRe);
  if (m < 0) throw new Error("end not found: " + endRe);
  return text.slice(0, a) + replacement + rest.slice(m + 1);
};

const GET = `## What you get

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
  1. **Hero:** the \`hero\` photo in a rounded frame, "Find your next read." on its calm side, "Search by mood" chips
     (the shop's own tags that have books), **Browse all books** and **Meet the sellers**;
  2. **Shop by category:** the categories as round photos in full rows (\`col-<slug>\` photos, a tinted initial
     without one);
  3. **New releases:** a sideways row of the books tagged \`new release\`;
  4. **Deals:** one tall book beside a four by two grid of small cards, equal heights, real discounts only;
  5. **Read it your way** on a tint band: Print, Ebooks, Audiobooks, each only if the shop has such books;
  6. **Meet the sellers:** each seller with goods as a wide card (cover, logo, line, facts from the seller's own
     profile, four of their books);
  7. **Book club picks** on a tint band (tag \`book club\`);
  8. a **spotlight** on one category with the \`spot\` photo;
  9. **Publishers:** the shop's brands as wordmarks set in type;
  10. the **gift band** (\`gift\` photo) with the books tagged \`gift idea\`;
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

Bookmall Reading Room is built on the Layout base (\`layout-base\`) and starts from the base's multi-seller Layout: the
buy flow underneath (Selldone's and the base's scripts for the basket, checkout, order, account, sign-in and compare)
is the base's; the look is the approved mockup "Reading Room", ported class for class (\`style/ly/rr-*.css\`).

`;

let home = rd("docs/wiki/Home.md");
home = between(home, /^## What you get/m, /^## Screens/m, GET);
home = home
  .replace(/\| Photos \|[^\n]*\n/, "| Photos | eight photo slots (the hero's two, the gift band's two, the story, contact, the empty state, the spotlight) and one photo per category: your own photo when the Layout has one, else a designed tinted fallback; never a caption or a file name |\n")
  .replace(/\| Languages \|[^\n]*\n/, "| Languages | English (the base's own words also come in Arabic, right to left; this Layout's own `rr.*` words are English until translated in the skin); the currency pill in the top strip |\n");
wr("docs/wiki/Home.md", home);

const ROWS = `| What | Where |
| --- | --- |
| Header (top strip, wordmark, search with the category select and live suggestions, account, wishlist, basket, the navigation row, the Browse panel, the phone menu) | \`components/ly/shell/LyHeader.vue\`, \`components/ly/room/shell/\` (\`RrIcon.vue\`, \`rr-icons.ts\`, \`rr-shell.ts\`) |
| Basket drawer (lines grouped by seller, the receipt, Checkout and View basket) | \`components/ly/shell/LyBagDrawer.vue\` |
| Footer (columns from live data, the Theme row, the legal row) | \`components/ly/shell/LyFooter.vue\` |
| Wordmark | \`components/ly/LyLogo.vue\` |
| The styled select used by every dropdown | \`components/ly/room/ui/RrSelect.vue\` |
| Home (hero, categories, tag rows, deals, formats, sellers, spotlight, publishers, gift band, journal) | \`components/ly/home/LyHome.vue\`, \`sections.json\`, \`components/ly/room/home/\` |
| Sellers and their shelves, categories that hold goods | \`components/ly/room/rr-market.ts\` |
| Card, the basket control, the options sheet | \`components/ly/ui/LyCard.vue\`, \`components/ly/LyAdd.vue\`, \`components/ly/ui/LyQuickView.vue\` |
| Listings (category, all books, search, deals, seller, publisher; the filter panel, sort, the grid) | \`components/ly/shop/LyListing.vue\`, \`components/ly/room/list/\` (\`RrFilterPanel.vue\`, \`RrSellerHead.vue\`, \`rr-list.ts\`), \`pages/products/\` |
| Sellers, Publishers, Delivery and returns, Pickup point | \`components/ly/room/pages/\` |
| Product page (gallery, story column, buy box with each seller's offer, the sections, the phone buy bar) | \`pages/product/StorefrontPageProduct.vue\`, \`components/ly/product/\`, \`components/ly/room/RrSellerOffers.vue\`, \`components/ly/room/product/\` |
| Compare | \`components/ly/compare/LyCompare.vue\`, \`pages/comparison/\` |
`;
let cz = rd("docs/wiki/Customize.md");
cz = between(cz, /^## Sections and pages\n\n\| What \| Where \|/m, /^\| Compare \|[^\n]*\n/m, "## Sections and pages\n\n" + ROWS).replace(/^\| Compare \| `components\/ly\/compare\/LyCompare\.vue`, `pages\/comparison\/` \|\n(\| Compare \|[^\n]*\n)/m, "$1");
wr("docs/wiki/Customize.md", cz);

let readme = rd("README.md");
readme = readme
  .replace("languages-en%20·%20ar", "language-en")
  .replace(/- it says \*\*basket\*\*;[^\n]*\n/, "- it says **basket**; its own words are in English (the base's words also come in Arabic, right to left).\n")
  .replace("| The look | [`style/ly/`](style/ly/) (`base.css`, `pages.css`, `look.css`, `variants.css`)", "| The look | [`style/ly/`](style/ly/) (`rr-tokens.css`, `rr-kit.css`, `rr.css`, `rr-home.css`, `rr-list.css`, `rr-product.css`, `rr-flow.css`, `rr-read.css`, `rr-fix.css` over the base's `base.css`, `pages.css`, `look.css`)")
  .replace("| Home and its sections | [`components/ly/home/`](components/ly/home/) (`LyHome.vue`, `sections.json`, `sections/`) |", "| Home and its sections | [`components/ly/home/`](components/ly/home/) (`LyHome.vue`, `sections.json`), [`components/ly/room/home/`](components/ly/room/home/) |\n| Sellers, listings, product page parts | [`components/ly/room/`](components/ly/room/) |");
wr("README.md", readme);
console.log("docs patched");
