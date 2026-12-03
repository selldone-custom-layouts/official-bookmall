/*
 * What the product and compare pages share: the gallery's photos
 * (Selldone's own product images), a unit counted in words, the delivery /
 * pickup / payment lines from the shop's own data (product-b.html lines()),
 * and the "Buy together" picks.
 */
import { bySells, isLocalWay, ly, payName, shopFacts, money, wayIconOf } from "../ly";
import { t } from "../../kalio/i18n/kalio-i18n";

declare const window: any;

/** The product's photos: the chosen variant's own first, then the main
    photo, then the gallery (Selldone's images, in their order; a photo
    made for another variant is left out). */
export function galleryOf(product: any, variant: any = null): { src: string; thumb: string; alt: string }[] {
  if (!product) return [];
  const out: { src: string; thumb: string; alt: string }[] = [];
  const seen = new Set<string>();
  /* Every thumbnail asks for the photo's 128px copy; the gallery swaps in the photo itself when that copy is missing
     or draws nothing (LyProductOverview thumbCheck: a gallery photo's ".png128.png" was empty on another shop). */
  const put = (path: string | null | undefined, alt = "") => {
    if (!path) return;
    const src = window.CDN.GET_SHOP_IMAGE_PATH(path);
    if (!src || seen.has(src)) return;
    seen.add(src);
    out.push({ src, thumb: window.CDN.GET_SHOP_IMAGE_PATH(path, 128) || src, alt: alt || product.title || "" });
  };
  if (variant?.image) put(variant.image);
  put(product.icon);
  const images = [...(product.images || [])].sort((a: any, b: any) => (a?.order ?? 0) - (b?.order ?? 0));
  for (const im of images) {
    if (!im?.path) continue;
    if (im.variant_id && (!variant || im.variant_id !== variant.id)) continue;
    put(im.path, im.alt);
  }
  return out;
}

/** "croissants" from "croissant" (English only; another language gets the
    number alone, see countLine). */
export function plural(unit: string, n: number): string {
  if (n === 1) return unit;
  if (/[^aeiou]y$/i.test(unit)) return unit.slice(0, -1) + "ies";
  if (/(s|x|z|ch|sh)$/i.test(unit)) return unit + "es";
  return unit + "s";
}

export function isEnglish(): boolean {
  return String(document.documentElement.lang || "en").toLowerCase().startsWith("en");
}

/** "Four" for 4 in English (the mockup's "Four good reasons."), else the digit. */
export function numberWord(n: number): string {
  const words = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
  return isEnglish() && n >= 0 && n <= 10 ? words[n] : String(n);
}

export interface DeliveryLine {
  key: string;
  icon: string;
  title: string;
  line: string;
}

/** The product page's lines (pages-product.js lines()): each of the shop's
    delivery ways with its price ("Bakio courier · free", "Worldwide shipping
    · $10.00") and its own words, then the way to pay. */
export function deliveryLines(shop: any): DeliveryLine[] {
  const f = shopFacts(shop);
  const out: DeliveryLine[] = [];
  /* no lines until the shop's details are in (the pickup line carries the counter's hours) */
  if (!f.ready) return out;
  const priceWord = (fee: number, free: boolean) => (free || !fee ? t("ly.pd.free", "free") : money(fee));
  const street = f.pickupPoint?.address || String(f.address || "").split(",")[0];
  const open = f.hours ? (f.everyDay ? t("ly.hdr.openEvery", "Open every day {hours}", { hours: f.hours }) : f.hours) : "";
  for (const w of f.ways) {
    if (w.pickup) {
      out.push({
        key: "pickup-" + w.id,
        icon: "store",
        title: `${t("ly.pd.pickup", "Pickup")} · ${priceWord(w.fee, w.free)}`,
        line: (() => {
          const l = [[street, f.city].filter(Boolean).join(", "), open].filter(Boolean).join(". ");
          return l ? l + "." : f.pickupNote;
        })(),
      });
    } else if (w.type === "Global" || w.type === "Post") {
      out.push({
        key: "ship-" + w.id,
        icon: "plane",
        title: `${w.title} · ${priceWord(w.fee, w.free)}`,
        line: w.freeOver ? t("ly.pd.freeOver", "Free on orders over {amount}.", { amount: money(w.freeOver, true) }) : "",
      });
    } else {
      const near = isLocalWay(w) ? t("ly.pd.within", "Local delivery within {km} km of the bakery.", { km: w.distance }) : w.distance ? t("ly.home.toDoor", "Delivered to your door.") : t("ly.pd.local", "Local delivery.");
      out.push({
        key: "way-" + w.id,
        icon: wayIconOf(w.type),
        title: `${w.title} · ${priceWord(w.fee, w.free)}`,
        line: [near, w.windows.length ? w.windows.join(", ") + "." : ""].filter(Boolean).join(" "),
      });
    }
  }
  if (f.gateway) out.push({ key: "pay", icon: "cash", title: payName(f.gateway), line: f.gateway.description });
  return out;
}

/** "Buy together": the best seller (in stock) of the two best-selling other
    collections. */
export function togetherFor(product: any): any[] {
  if (!product) return [];
  const others = ly.cats.filter((c) => c.id !== product.category_id);
  const sales = (id: number) => ly.products.filter((p) => p.category_id === id).reduce((n, p) => n + (p.sells || 0), 0);
  const cats = [...others].sort((a, b) => sales(b.id) - sales(a.id));
  const out: any[] = [];
  for (const c of cats) {
    const pick = bySells(ly.products.filter((p) => p.category_id === c.id && p.quantity > 0 && !(p.variants && p.variants.length)))[0];
    if (pick) out.push(pick);
    if (out.length === 2) break;
  }
  return out;
}

/* ━━━━━━━━━━━━ Reading Room: a book's own facts for the product page ━━━━━━━━━━━━
   Everything below reads the live product (its type, spec rows, files, article, pros and cons, its category and the
   sellers' offers). Nothing names a product, a seller or a price. */

/** The category chain of a product, root first (the breadcrumb is the category chain, never the brand). */
export function categoryChain(product: any): any[] {
  const out: any[] = [];
  const byId = new Map<number, any>();
  for (const c of ly.cats) byId.set(c.id, c);
  for (const c of product?.categories || []) if (c?.id && !byId.has(c.id)) byId.set(c.id, c);
  let cur = product?.category || byId.get(product?.category_id) || null;
  const seen = new Set<number>();
  while (cur && cur.id && !seen.has(cur.id)) {
    seen.add(cur.id);
    out.unshift(cur);
    cur = cur.parent || (cur.parent_id ? byId.get(cur.parent_id) : null) || null;
  }
  return out;
}

export type BookKind = "print" | "ebook" | "audio" | "other";

const AUDIO_EXT = /^(mp3|m4a|m4b|aac|wav|ogg|oga|flac|wma)$/i;

function extOf(name: string): string {
  const m = String(name || "").match(/\.([a-z0-9]{2,5})$/i);
  return m ? m[1].toLowerCase() : "";
}

/** What kind of book this record is, from its own type, files and spec (never from its id): a physical product is
    print; a file product is an audiobook when its files are audio or its Format row says so, else an ebook. */
export function bookKind(product: any): BookKind {
  const type = product?.type || "PHYSICAL";
  if (type === "PHYSICAL") return "print";
  if (type !== "FILE") return "other";
  const files = (product.files || []).filter((f: any) => f && !f.sample);
  if (files.length && files.every((f: any) => AUDIO_EXT.test(extOf(f.name)))) return "audio";
  const row = specRow(product, /^(format|file type)$/i).join(" ");
  return /audio|mp3/i.test(row) ? "audio" : "ebook";
}

function specRow(product: any, re: RegExp): string[] {
  const spec = product?.spec;
  if (!spec || typeof spec !== "object") return [];
  const out: string[] = [];
  for (const k of Object.keys(spec)) {
    if (!re.test(k)) continue;
    const v = spec[k];
    if (v === "group" || v == null) continue;
    out.push(...(Array.isArray(v) ? v : [v]).map((x: any) => String(x)).filter(Boolean));
  }
  return out;
}

export interface FileFacts {
  /** "PDF" / "MP3" (the files' own extension, else the product's "File type" row) */
  type: string;
  /** the files' size together ("852 KB", "400 MB"), "" when unknown */
  size: string;
  count: number;
  /** the product really has a sample file */
  sample: boolean;
}

/** A file product's own facts. Selldone stores a file's size in kilobytes. */
export function fileFacts(product: any): FileFacts {
  const all = (product?.files || []).filter(Boolean);
  const files = all.filter((f: any) => !f.sample);
  const exts = [...new Set(files.map((f: any) => extOf(f.name)).filter(Boolean))] as string[];
  const type = exts.length === 1 ? exts[0].toUpperCase() : specRow(product, /^file type$/i)[0] || exts.map((x) => x.toUpperCase()).join(", ");
  const kb = files.reduce((n: number, f: any) => n + (Number(f.size) || 0), 0);
  const size = !kb ? "" : kb >= 1024 * 1024 ? `${(kb / 1024 / 1024).toFixed(1).replace(/\.0$/, "")} GB` : kb >= 1024 ? `${Math.round(kb / 1024)} MB` : `${Math.round(kb)} KB`;
  return { type, size, count: files.length, sample: all.some((f: any) => f.sample) };
}

export interface Glance {
  icon: string;
  label: string;
  value: string;
}

/* the rows a reader looks for first, in this order; then whatever else the product's spec has */
const GLANCE: [RegExp, string][] = [
  [/^format$/i, "book"],
  [/^pages?$|^page count$|^print length$/i, "grid"],
  [/listening length|duration|running time/i, "clock"],
  [/year|published/i, "clock"],
  [/^language$/i, "globe"],
  [/^genre$/i, "tag"],
  [/reading age|age range|audience/i, "user"],
  [/^file type$/i, "download"],
  [/narrat/i, "audio"],
  [/^publisher$/i, "feather"],
];
/* never in the short list: the author stands under the name, an ISBN is for the full table */
const GLANCE_SKIP = /^author$|isbn|^sku$/i;

/** "At a glance": up to `max` facts from the product's own spec rows (the chosen format in the Format row). */
export function glanceOf(product: any, kind: BookKind, chosenFormat = "", max = 6): Glance[] {
  const spec = product?.spec;
  if (!spec || typeof spec !== "object") return [];
  const order: string[] = Array.isArray(product.spec_order) && product.spec_order.length ? product.spec_order : Object.keys(spec);
  const rows: [string, string][] = [];
  for (const k of order) {
    const v = spec[k];
    if (v === "group" || v == null || v === "" || GLANCE_SKIP.test(k)) continue;
    const text = (Array.isArray(v) ? v : [v]).map((x: any) => String(x)).filter(Boolean).join(", ");
    if (text) rows.push([k, text]);
  }
  const out: Glance[] = [];
  const used = new Set<string>();
  for (const [re, icon] of GLANCE) {
    const r = rows.find((x) => re.test(x[0]) && !used.has(x[0]));
    if (!r) continue;
    used.add(r[0]);
    const isFormat = /^format$/i.test(r[0]);
    out.push({ icon: isFormat ? (kind === "ebook" ? "ebook" : kind === "audio" ? "audio" : "book") : icon, label: r[0], value: isFormat && chosenFormat ? chosenFormat : r[1] });
  }
  for (const r of rows) {
    if (out.length >= max) break;
    if (!used.has(r[0])) out.push({ icon: "info", label: r[0], value: r[1] });
  }
  return out.slice(0, max);
}

/** The first paragraph of the product's own article, as plain text (the lead under "The story"). */
export function premiseOf(product: any): string {
  const body = String(product?.article_pack?.article?.body || "");
  const m = body.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  if (!m) return "";
  const el = document.createElement("div");
  el.innerHTML = m[1];
  return String(el.textContent || "").replace(/\s+/g, " ").trim();
}

/** Pros or cons as [title, text] pairs (Selldone stores them as { title: text } or a list). */
export function pairsOf(src: any): [string, string][] {
  if (!src) return [];
  const list: [string, string][] = Array.isArray(src)
    ? src.map((x: any) => (Array.isArray(x) ? [String(x[0] || ""), String(x[1] || "")] : typeof x === "string" ? [x, ""] : [String(x?.title || ""), String(x?.text || x?.body || "")]))
    : Object.entries(src).map(([k, v]) => [k, String(v || "")]);
  return list.filter((x) => x[0] || x[1]) as [string, string][];
}

/** The sellers' offers for the buy box: those with stock first, then the cheapest (the price each seller really
    charges: price − discount, as Selldone bills it). */
export function sortOffers(offers: any[]): any[] {
  const final = (o: any) => (Number(o.price) || 0) - (Number(o.discount) || 0);
  return [...(offers || [])].filter((o) => o && o.enable !== false).sort((a, b) => Number(b.quantity > 0) - Number(a.quantity > 0) || final(a) - final(b) || a.id - b.id);
}

/* a seller's other books (the storefront listing with vendor_id), read once per seller and kept for the visit */
const shelves = new Map<number, Promise<any[]>>();
export function sellerShelf(vendorId: number, n = 13): Promise<any[]> {
  if (!vendorId) return Promise.resolve([]);
  if (!shelves.has(vendorId)) {
    const read = (tries: number): Promise<any[]> =>
      window.$storefront.products
        .list("*", 0, n, { vendor_id: vendorId, products_only: true })
        .then((r: any) => (r?.products || []).filter((p: any) => p && p.id && p.icon))
        .catch((e: any) => {
          if (tries <= 1) throw e;
          return new Promise<any[]>((ok, no) => setTimeout(() => read(tries - 1).then(ok, no), e?.response?.status === 429 ? 6000 : 900));
        });
    shelves.set(
      vendorId,
      read(3).catch(() => {
        shelves.delete(vendorId);
        return [];
      }),
    );
  }
  return shelves.get(vendorId)!;
}
