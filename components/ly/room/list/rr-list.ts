/*
 * Reading Room: what the product card and the listing pages read from the live shop (nothing names a product, a
 * seller, a brand or a price).
 *
 *  - who sells a book: Selldone's public product list carries no sellers, so each seller's product ids are read once
 *    through the listing's own vendor_id parameter (two reads at a time, retried after a 429, kept in sessionStorage
 *    for the visit). A card shows its "Sold by" line when the answer is in; the grid never waits for it;
 *  - a book's format line: its own Format spec row, with the file type for a file ("Ebook · PDF",
 *    "Audiobook · MP3 file");
 *  - the listing's filter groups from the loaded products' own spec rows and brand (the book rows first, in the
 *    order a reader narrows by; then any other row most products share);
 *  - a seller's public profile (Selldone's vendor "augment" rows) as the cover, the tagline, the about text and the
 *    facts it really has.
 */
import { reactive } from "vue";
import { specGroups } from "../../ly";
import { loadVendors, market } from "../rr-market";

declare const window: any;

/* ━━━━━━━━━━━━ Who sells a book ━━━━━━━━━━━━ */

export const sold = reactive({ by: {} as Record<number, number[]>, ready: false });

const SOLD_TTL = 20 * 60 * 1000;
const MAX_VENDORS = 12;
const PAGE = 250;
const MAX_PAGES = 4;

function soldKey(): string {
  return "rr-sold:" + (window.$storefront?.name || "");
}

function wait(ms: number) {
  return new Promise((ok) => setTimeout(ok, ms));
}

async function readIds(vendorId: number): Promise<number[]> {
  const ids: number[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    let r: any = null;
    for (let tries = 0; tries < 4 && !r; tries++) {
      try {
        r = await window.$storefront.products.list("*", page * PAGE, PAGE, { vendor_id: vendorId, products_only: true });
      } catch (e: any) {
        if (tries === 3) throw e;
        await wait(e?.response?.status === 429 ? 6000 : 900);
      }
    }
    const list = (r?.products || []).filter((p: any) => p && p.id);
    for (const p of list) ids.push(p.id);
    if (list.length < PAGE) break;
  }
  return ids;
}

function index(map: Record<number, number[]>) {
  const by: Record<number, number[]> = {};
  for (const v of Object.keys(map)) for (const id of map[Number(v)]) (by[id] = by[id] || []).push(Number(v));
  sold.by = by;
}

let soldRead: Promise<void> | null = null;
/** Read (once) which seller sells which product. Never throws; a card simply has no seller line until it is in. */
export function loadSoldBy(): Promise<void> {
  if (soldRead) return soldRead;
  soldRead = (async () => {
    try {
      const raw = sessionStorage.getItem(soldKey());
      if (raw) {
        const { at, v } = JSON.parse(raw);
        if (Date.now() - at < SOLD_TTL && v) {
          index(v);
          sold.ready = true;
          return;
        }
      }
    } catch {
      /* read again */
    }
    /* after the page's own reads, so the grid is never slowed by it */
    await wait(700);
    const vendors = (await loadVendors()).slice(0, MAX_VENDORS);
    const map: Record<number, number[]> = {};
    let whole = true;
    let i = 0;
    const run = async () => {
      while (i < vendors.length) {
        const v = vendors[i++];
        try {
          map[v.id] = await readIds(v.id);
          index(map);
        } catch {
          whole = false;
        }
      }
    };
    await Promise.all([run(), run()]);
    sold.ready = true;
    if (whole && vendors.length) {
      try {
        sessionStorage.setItem(soldKey(), JSON.stringify({ at: Date.now(), v: map }));
      } catch {
        /* storage full or blocked */
      }
    }
  })().catch(() => {
    sold.ready = true;
  });
  return soldRead;
}

/** The sellers of a product (in the shop's own seller order), as far as they are known now. */
export function sellersOf(productId: number): any[] {
  const ids = sold.by[productId];
  if (!ids || !ids.length) return [];
  return market.vendors.filter((v) => ids.includes(v.id));
}

/* ━━━━━━━━━━━━ A book's own facts ━━━━━━━━━━━━ */

/** One spec row as a list (a row may hold several values: Format "Paperback", "Hardcover"). */
export function specList(p: any, key: string): string[] {
  const v = p?.spec?.[key];
  if (v == null || v === "group" || v === "") return [];
  return (Array.isArray(v) ? v : [v]).map((x) => String(x).trim()).filter(Boolean);
}

/** print (a physical book), ebook or audio (a file; audio when its own Format or File type row says so). */
export function kindOf(p: any): "print" | "ebook" | "audio" {
  if (p?.type !== "FILE") return "print";
  return /audio|mp3|m4b/i.test([...specList(p, "Format"), ...specList(p, "File type")].join(" ")) ? "audio" : "ebook";
}

/** In stock: a file is never out; a physical book needs stock. */
export function inStock(p: any): boolean {
  return p?.type === "FILE" || Number(p?.quantity) > 0;
}

export function authorOf(p: any): string {
  return specList(p, "Author")[0] || String(p?.title_en || "").replace(/^\s*by\s+/i, "").trim();
}

/** "Paperback · Hardcover", "Ebook · PDF", "Audiobook · MP3 file": the Format row, a file with its type. */
export function formatLine(p: any, fileWord: (type: string) => string): string {
  const parts = specList(p, "Format");
  if (p?.type === "FILE") {
    const ft = specList(p, "File type")[0];
    if (ft && !parts.some((x) => x.toLowerCase() === ft.toLowerCase())) parts.push(/mp3|m4b|aac|wav|flac|ogg/i.test(ft) ? fileWord(ft) : ft);
  }
  return parts.join(" · ");
}

/* ━━━━━━━━━━━━ The filter groups ━━━━━━━━━━━━ */

export interface Group {
  /** "brand" or a spec key */
  key: string;
  kind: "brand" | "spec";
  values: string[];
}

/* the rows a reader narrows books by, in this order; any other shared row follows */
const FIRST = [/^format$/i, /^author$/i, /^(publisher|brand)$/i, /^genre$/i, /^language$/i, /^reading age$/i, /^(publication )?year( published)?$/i];
const FORMATS = ["paperback", "hardcover", "ebook", "audiobook"];
const LONG = 40;

function rank(key: string): number {
  const i = FIRST.findIndex((re) => re.test(key));
  return i < 0 ? 99 : i;
}

function ageKey(a: string): number {
  if (/adult/i.test(a)) return 999;
  const n = parseInt(a.replace(/\D+/g, " ").trim(), 10);
  return Number.isFinite(n) ? n : 500;
}

function sortValues(key: string, values: string[]): string[] {
  if (/^format$/i.test(key)) {
    const at = (v: string) => {
      const i = FORMATS.indexOf(v.toLowerCase());
      return i < 0 ? 99 : i;
    };
    return values.sort((a, b) => at(a) - at(b) || a.localeCompare(b));
  }
  if (/year/i.test(key)) return values.sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
  if (/age$/i.test(key)) return values.sort((a, b) => ageKey(a) - ageKey(b) || a.localeCompare(b));
  return values.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

/** A product's values for a group. */
export function groupValues(p: any, g: { key: string; kind: string }): string[] {
  if (g.kind === "brand") {
    const b = String(p?.brand || "").trim();
    return b ? [b] : [];
  }
  return specList(p, g.key);
}

/** The filter groups of a list: the brand and the spec rows with at least two values. A row that is a note (long
    text) or different on every product (an ISBN, a page count) is not a filter, except the author. */
export function groupsOf(list: any[]): Group[] {
  const n = list.length;
  if (!n) return [];
  const order: string[] = [];
  const map = new Map<string, Map<string, number>>();
  const covered = new Map<string, number>();
  for (const p of list) {
    for (const g of specGroups(p)) {
      for (const [k] of g.rows) {
        const vals = specList(p, k);
        if (!vals.length) continue;
        if (!map.has(k)) {
          map.set(k, new Map());
          order.push(k);
        }
        covered.set(k, (covered.get(k) || 0) + 1);
        const m = map.get(k)!;
        for (const v of vals) m.set(v, (m.get(v) || 0) + 1);
      }
    }
  }
  const out: Group[] = [];
  const brands = [...new Set(list.map((p) => String(p.brand || "").trim()).filter(Boolean))];
  if (brands.length > 1) out.push({ key: "brand", kind: "brand", values: brands.sort((a, b) => a.localeCompare(b)) });
  for (const k of order) {
    /* the brand is the publisher: one group, not two */
    if (/^(publisher|brand)$/i.test(k) && brands.length) continue;
    const values = [...map.get(k)!.keys()];
    if (values.length < 2) continue;
    if (values.some((v) => v.length > LONG)) continue;
    const known = rank(k) < 99;
    if (!known) {
      if ((covered.get(k) || 0) < Math.ceil(n / 2)) continue;
      if (values.length > 12) continue;
      if (n >= 4 && values.length >= n * 0.8) continue;
      /* a measure (a size, a page count, a running time) is not something to tick */
      if (values.every((v) => /\d/.test(v))) continue;
    }
    out.push({ key: k, kind: "spec", values: sortValues(k, values) });
  }
  return out
    .map((g, i) => ({ g, i }))
    .sort((a, b) => rank(a.g.key === "brand" ? "publisher" : a.g.key) - rank(b.g.key === "brand" ? "publisher" : b.g.key) || a.i - b.i)
    .map((x) => x.g);
}

/* ━━━━━━━━━━━━ A seller's public profile ━━━━━━━━━━━━ */

export interface SellerFact {
  key: string;
  icon: string;
  value: string;
}

export interface SellerProfile {
  cover: string | null;
  tagline: string;
  about: string;
  facts: SellerFact[];
  notes: string[];
}

const FACT_ICON: Record<string, string> = {
  ships_from: "pin",
  dispatch_time: "truck",
  return_policy: "returns",
  speciality: "feather",
  specialty: "feather",
  packaging: "gift",
  languages: "globe",
  founded: "sparkle",
  opening_hours: "clock",
};
const FACT_ORDER = Object.keys(FACT_ICON);

/** The seller's own profile rows (Selldone's vendor augment): the cover image, the tagline, the about text, then
    every other plain row as a fact. Links and notices are not facts. */
export function sellerProfile(augment: any): SellerProfile {
  const rows: any[] = Array.isArray(augment) ? augment : [];
  const text = (k: string) => String(rows.find((r) => r && r.key === k && r.type !== "image")?.value || "").trim();
  const cover = rows.find((r) => r && r.key === "cover" && r.value);
  const facts: SellerFact[] = [];
  const notes: string[] = [];
  for (const r of rows) {
    if (!r || !r.key || r.type === "image") continue;
    const value = String(r.value || "").trim();
    if (!value || ["cover", "tagline", "about"].includes(r.key)) continue;
    if (/^https?:\/\//i.test(value)) continue;
    if (/notice$/i.test(r.key)) {
      notes.push(value);
      continue;
    }
    facts.push({ key: r.key, icon: FACT_ICON[r.key] || "info", value });
  }
  const at = (k: string) => {
    const i = FACT_ORDER.indexOf(k);
    return i < 0 ? 99 : i;
  };
  facts.sort((a, b) => at(a.key) - at(b.key));
  return {
    cover: cover ? window.CDN.GET_SHOP_IMAGE_PATH(cover.value, null) : null,
    tagline: text("tagline"),
    about: text("about"),
    facts,
    notes,
  };
}

/** "ships_from" -> "Ships from". */
export function humanKey(key: string): string {
  const s = String(key || "").replace(/[_-]+/g, " ").trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}
