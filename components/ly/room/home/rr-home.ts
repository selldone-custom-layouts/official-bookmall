/*
 * Reading Room: the home's shared reads (every components/ly/room/home/Rr*.vue section uses this mixin). Only live
 * data: the shop's categories, catalogue, tags, sellers, brands and posts. A section with nothing to show hides
 * itself; nothing here names a product, a seller, a brand or a price.
 *
 *  - the tags: the catalogue list carries no tags, so they are read from Selldone's tag filter
 *    (products.list("*", … { tags })) starting from the tags this home gives a row to and following every other
 *    tag found on those products (so "debut", "quick read" … are found too);
 *  - the plan: which books each section shows. A book already shown higher on the page comes last in the next
 *    row, so the rows do not repeat each other (the mockup's pick());
 *  - a product's format (print / ebook / audio), author and format line from its own type and spec rows.
 */
import { computed, reactive, shallowRef } from "vue";
import { catTitle, catTo, inCat, loadDm, ly, mixed, money, priceView, productImage, productTo, specValue } from "../../ly";
import { catalogueRoute, dealsRoute } from "../../../kalio/kalio-catalog";
import { collectionPhoto, slotPhoto, slugOf } from "../../ly-photos";
import { currentCurrency, regionState } from "../../../region-switcher/region";
import { t } from "../../../kalio/i18n/kalio-i18n";
import { isDemoPost, journalPage } from "../../../kalio/pages/kalio-journal";
import { brands, offersOf } from "../rr";
import { authorOf, formatLine as listFormatLine, inStock, kindOf, loadSoldBy, sellerProfile, sold } from "../list/rr-list";
import { loadShelves, market, openSellers, vendorIcon, vendorInitials, vendorLine, vendorTo } from "../rr-market";

declare const window: any;

/* The home's few settings. The tags that get their own row or band, and the category the spotlight shows (the
   `spot` skin photo was shot for it); a shop without that tag or category simply has no such section. */
export const HOME = {
  tags: { fresh: "new release", club: "book club", gift: "gift idea" },
  spot: "science-technology",
};

/* ━━━━━━━━━━━━ A book's own facts (the card's own rules: room/list/rr-list.ts) ━━━━━━━━━━━━ */

export type BookFormat = "print" | "ebook" | "audio";
export { authorOf, inStock };

/** print (a physical book), ebook or audio (a file product). */
export function formatOf(p: any): BookFormat {
  return kindOf(p);
}

/** "Paperback · Hardcover", "Ebook · PDF", "Audiobook · MP3 file", as the card writes it. */
export function formatLine(p: any): string {
  return listFormatLine(p, (type: string) => t("rr.card.fileOf", "{type} file", { type }));
}

/** A tag as a label: "new release" -> "New release". */
export function tagLabel(tag: string): string {
  const s = String(tag || "").trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** The all-books listing filtered by a tag / a format. */
export function tagTo(tag: string) {
  return catalogueRoute({ tag });
}
export function formatTo(f: BookFormat) {
  return catalogueRoute({ format: f });
}

/* ━━━━━━━━━━━━ Tags ━━━━━━━━━━━━ */

export const home = reactive({
  /** tag -> product ids, in the shop's order */
  byTag: {} as Record<string, number[]>,
  tagsReady: false,
  posts: [] as any[],
  postsReady: false,
  /** vendor id -> a longer shelf (the sellers page, until the who-sells-what read is in) */
  shelves: {} as Record<number, any[]>,
  /** vendor id -> the seller's public profile (cover, tagline, about, facts) */
  profiles: {} as Record<number, any>,
});
const raw = new Map<number, any>();

function retry<T>(read: () => Promise<T>, tries = 3): Promise<T> {
  return read().catch((e: any) => {
    if (tries <= 1) throw e;
    return new Promise<T>((ok, no) => setTimeout(() => retry(read, tries - 1).then(ok, no), e?.response?.status === 429 ? 5000 : 800));
  });
}

let tagsRead: Promise<void> | null = null;
export function loadTags(): Promise<void> {
  if (tagsRead) return tagsRead;
  tagsRead = (async () => {
    const asked = new Set<string>();
    const out: Record<string, number[]> = {};
    let next: string[] = Object.values(HOME.tags);
    for (let round = 0; round < 3 && next.length; round++) {
      next.forEach((x) => asked.add(x.toLowerCase()));
      const r: any = await retry(() => window.$storefront.products.list("*", 0, 250, { tags: next, products_only: true })).catch(() => null);
      const fresh = new Set<string>();
      for (const p of r?.products || []) {
        if (!p?.id || !p.icon) continue;
        const first = !raw.has(p.id);
        if (first) raw.set(p.id, p);
        for (const tag of p.tags || []) {
          const k = String(tag);
          if (first) (out[k] = out[k] || []).push(p.id);
          if (!asked.has(k.toLowerCase())) fresh.add(k);
        }
      }
      next = [...fresh];
    }
    home.byTag = out;
    home.tagsReady = true;
  })();
  return tagsRead;
}

/** The list record made rich (the catalogue's record has the options, the spec and the brand). */
function rich(list: any[]): any[] {
  const m = new Map(ly.products.map((p) => [p.id, p]));
  return list.map((p) => m.get(p?.id) || p).filter(Boolean);
}

/** A tag's books (the catalogue's rich record when there is one). */
export function byTag(tag: string): any[] {
  const key = Object.keys(home.byTag).find((k) => k.toLowerCase() === String(tag).toLowerCase());
  return key ? rich(home.byTag[key].map((id) => raw.get(id))) : [];
}

/** The shop's tags that have books on sale, the biggest first. */
export function liveTags(): string[] {
  return Object.keys(home.byTag)
    .map((k) => ({ k, n: byTag(k).filter(inStock).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .map((x) => x.k);
}

/* ━━━━━━━━━━━━ Posts ━━━━━━━━━━━━ */

/* Selldone seeds a new shop's blog with sample posts. They are another shop's pictures (isDemoPost), or posts that
   were written the minute the shop was created; neither is the shop's own writing. */
function seeded(a: any, shop: any): boolean {
  if (isDemoPost(a, shop)) return true;
  const born = Date.parse(shop?.created_at || "");
  const at = Date.parse(a?.created_at || "");
  return !!born && !!at && Math.abs(at - born) < 6 * 3600 * 1000;
}

let postsRead: Promise<void> | null = null;
export function loadPosts(shop: any): Promise<void> {
  if (postsRead) return postsRead;
  postsRead = journalPage({ page: 1, limit: 12 })
    .then(({ articles }) => {
      home.posts = (articles || [])
        .filter((a: any) => a && a.title && !seeded(a, shop))
        .sort((a: any, b: any) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
    })
    .catch(() => {
      home.posts = [];
    })
    .then(() => {
      home.postsReady = true;
    });
  return postsRead;
}

/* ━━━━━━━━━━━━ A seller's longer shelf (the sellers page) ━━━━━━━━━━━━ */

const shelfRead: Record<number, Promise<void>> = {};
export function loadSellerShelf(v: any, n = 12): Promise<void> {
  if (!v?.id) return Promise.resolve();
  return (shelfRead[v.id] ||= retry(() => window.$storefront.products.list("*", 0, n, { vendor_id: v.id, products_only: true }))
    .then((r: any) => (r?.products || []).filter((p: any) => p && p.id && p.icon))
    .catch(() => [])
    .then((list: any[]) => {
      home.shelves = { ...home.shelves, [v.id]: list };
    }));
}
/** A seller's books: every book of the catalogue they sell (rr-list.ts sold.by) once that is known, else the
    short shelf read for them. `own`: only the books no other seller offers. */
export function sellerBooks(v: any, own = false): any[] {
  if (!v?.id) return [];
  if (sold.ready && Object.keys(sold.by).length) {
    const all = ly.products.filter((p) => (sold.by[p.id] || []).includes(v.id));
    if (all.length) return own ? all.filter((p) => sold.by[p.id].length === 1) : all;
  }
  return own ? [] : rich(home.shelves[v.id] || market.shelves[v.id] || []);
}

/* the seller's public profile: Selldone's vendor record with its "augment" rows (cover, tagline, about, facts) */
const profileRead: Record<number, Promise<void>> = {};
export function loadProfile(v: any): Promise<void> {
  if (!v?.id) return Promise.resolve();
  return (profileRead[v.id] ||= retry(() => window.$storefront.vendor.getVendor(v.id))
    .then((r: any) => {
      home.profiles = { ...home.profiles, [v.id]: sellerProfile(r?.augment) };
    })
    .catch(() => {}));
}
export function profileOf(v: any): any {
  return home.profiles[v?.id] || { cover: null, tagline: "", about: "", facts: [], notes: [] };
}

/* ━━━━━━━━━━━━ The plan ━━━━━━━━━━━━ */

const shopRef = shallowRef<any>(null);

/* a row never shows one kind only: single-format print, print with options, digital, in turn */
function byKind(list: any[]): any[] {
  const g: any[][] = [[], [], []];
  for (const p of list) g[p.type !== "PHYSICAL" ? 2 : (p.product_variants || []).length > 1 ? 1 : 0].push(p);
  const out: any[] = [];
  while (g.some((x) => x.length)) for (const i of [0, 1, 2]) if (g[i].length) out.push(g[i].shift());
  return out;
}

/** The spotlight's category (HOME.spot by its address name or its title), or null. */
export function spotCat(): any {
  return ly.cats.find((c) => c && (c.name === HOME.spot || slugOf(c.title) === HOME.spot || slugOf(c.title) === slugOf(HOME.spot.replace(/-/g, " and ")))) || null;
}

export const plan = computed(() => {
  void currentCurrency();
  const shop = shopRef.value;
  const used = new Set<number>();
  const pick = (list: any[], n: number) => {
    const ok = list.filter(inStock);
    const out = [...byKind(mixed(ok.filter((p) => !used.has(p.id)))), ...ok.filter((p) => used.has(p.id))].slice(0, n);
    out.forEach((p) => used.add(p.id));
    return out;
  };

  /* the spotlight: the category's leading genre first (its own Genre rows), four books kept out of the rows above */
  const cat = spotCat();
  let spot: any[] = [];
  if (cat) {
    const all = inCat(cat.id).filter(inStock);
    const n: Record<string, number> = {};
    all.forEach((p) => {
      const g = specValue(p, "Genre");
      if (g) n[g] = (n[g] || 0) + 1;
    });
    const lead = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
    spot = [...all.filter((p) => lead && specValue(p, "Genre") === lead), ...all.filter((p) => !lead || specValue(p, "Genre") !== lead)].slice(0, 4);
    spot.forEach((p) => used.add(p.id));
  }

  const fresh = pick(byTag(HOME.tags.fresh), 12);

  /* deals: the biggest saving on a single-format printed book leads; the grid beside it is one or two full rows */
  const deals = shop ? offersOf(shop).filter(inStock) : [];
  const feature = deals.find((p) => p.type === "PHYSICAL" && (p.product_variants || []).length < 2) || deals[0] || null;
  if (feature) used.add(feature.id);
  const rest = pick(deals.filter((p) => p !== feature), 8);
  const dealGrid = rest.slice(0, rest.length >= 8 ? 8 : rest.length >= 4 ? 4 : 0);

  /* each seller's four: the books only they sell first (when there are four), books not yet shown first */
  const shelves: Record<number, any[]> = {};
  for (const v of openSellers().slice(0, 4)) {
    const own = sellerBooks(v, true).filter(inStock);
    shelves[v.id] = pick(own.length >= 4 ? own : sellerBooks(v), 4);
  }

  const club = pick(byTag(HOME.tags.club), 12);
  const gift = pick(byTag(HOME.tags.gift), 12);
  return { cat, spot, fresh, feature, dealGrid, shelves, club, gift };
});

/** A sideways row's arrows live in the section head: the row fills this, the head draws it. */
export function rowNav() {
  return reactive({ can: false, start: true, end: false, go: null as null | ((dir: number) => void) });
}

/* ━━━━━━━━━━━━ The mixin ━━━━━━━━━━━━ */

export default {
  props: {
    variant: { type: String, default: "" },
    band: { type: Boolean, default: false },
  },

  data: () => ({ ly, region: regionState, market, home }),

  created(this: any) {
    loadDm();
    loadTags();
    loadShelves();
    loadSoldBy();
    shopRef.value = this.$store.getters.getShop;
  },

  computed: {
    shop(this: any) {
      return this.$store.getters.getShop;
    },
    currency() {
      return currentCurrency();
    },
    plan() {
      return plan.value;
    },
    cats(this: any) {
      return this.ly.cats.filter((c: any) => inCat(c.id).length);
    },
    sellers(this: any) {
      void this.market.shelvesReady;
      return openSellers();
    },
    brandNames(this: any) {
      void this.ly.products.length;
      return brands();
    },
    shopTo() {
      return catalogueRoute({ sort: "featured" });
    },
    dealsTo() {
      return dealsRoute();
    },
  },

  watch: {
    shop(this: any, s: any) {
      shopRef.value = s;
    },
  },

  methods: {
    t(this: any, ...a: any[]) {
      void this.region.language;
      return (t as any)(...a);
    },
    money,
    catTitle,
    catTo,
    productTo,
    vendorTo,
    vendorIcon,
    vendorInitials,
    vendorLine,
    tagTo,
    tagLabel,
    formatTo,
    authorOf,
    formatLine,
    pv(this: any, p: any) {
      void this.currency;
      return priceView(this.shop, p);
    },
    img(p: any) {
      return productImage(p);
    },
    colPhoto(c: any) {
      return collectionPhoto(c);
    },
    slot(name: string) {
      return slotPhoto(name);
    },
    brandTo(b: string) {
      return catalogueRoute({ brand: b });
    },
    profileOf,
  },
};
