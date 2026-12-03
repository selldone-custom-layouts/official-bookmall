/*
 * Regent: the marketplace's own reads, all from the live shop and nothing named in code.
 *
 *  - the sellers: Selldone's public vendor list (/shops/@{shop}/vendors), each with a short shelf of its own
 *    products (the storefront listing with vendor_id), read lazily two at a time; a seller with nothing on sale
 *    is left out, so the arcade never shows an empty shopfront;
 *  - the departments: the shop's root categories that hold goods, either their own products or a sub-department
 *    with products (one listing read per root, kept for the visit), with their sub-departments for the menu.
 *
 * Reads are retried after a 429 (Selldone's per-minute limit) and cached in sessionStorage for ten minutes, so a
 * page change does not read them again.
 */
import { reactive } from "vue";
import { Slugify } from "@selldone/core-js/utils/slugify/slugify.ts";
import { aisles } from "../../kalio/kalio-catalog";

export const market = reactive({
  vendors: [] as any[],
  vendorsReady: false,
  shelves: {} as Record<number, any[]>,
  shelvesReady: false,
  depts: [] as any[],
  deptsReady: false,
  kids: {} as Record<number, any[]>,
});

const TTL = 10 * 60 * 1000;
function lang(): string {
  return String(window.axios?.defaults?.headers?.common?.["X-Localization"] || "");
}
function cacheKey(k: string) {
  /* per language: the shop's names and lines come back in the X-Localization header's language */
  return "rr-mk:" + (window.$storefront?.name || "") + ":" + lang() + ":" + k;
}
function cached<T>(k: string): T | null {
  try {
    const raw = sessionStorage.getItem(cacheKey(k));
    if (!raw) return null;
    const { at, v } = JSON.parse(raw);
    return Date.now() - at < TTL ? v : null;
  } catch {
    return null;
  }
}
function keep(k: string, v: any) {
  try {
    sessionStorage.setItem(cacheKey(k), JSON.stringify({ at: Date.now(), v }));
  } catch {
    /* storage full or blocked: read again next time */
  }
}

function retry<T>(read: () => Promise<T>, tries = 4): Promise<T> {
  return read().catch((e: any) => {
    if (tries <= 1) throw e;
    const after = Number(e?.response?.headers?.["retry-after"]);
    const wait = e?.response?.status === 429 ? Math.min(20000, after > 0 ? after * 1000 : 4000) : 700;
    return new Promise<T>((ok, no) => setTimeout(() => retry(read, tries - 1).then(ok, no), wait));
  });
}

/** Two reads at a time, in order. */
async function pool<T, R>(list: T[], fn: (x: T) => Promise<R>, n = 2): Promise<R[]> {
  const out: R[] = new Array(list.length);
  let i = 0;
  const run = async () => {
    while (i < list.length) {
      const k = i++;
      try {
        out[k] = await fn(list[k]);
      } catch {
        out[k] = undefined as any;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(n, list.length) }, run));
  return out;
}

/* ━━━━━━━━━━━━ Sellers ━━━━━━━━━━━━ */

export function vendorTo(v: any) {
  return {
    name: window.$storefront.routes.SHOP_VENDOR_PAGE,
    params: { slug: Slugify.apply(v?.name || "") || "seller", vendor_id: v?.id },
  };
}

export function vendorIcon(v: any, thumb = true): string | null {
  return v?.icon ? window.CDN.GET_SHOP_IMAGE_PATH(v.icon, thumb ? 128 : null) : null;
}

/** The seller's initials, for a shopfront without its own sign. */
export function vendorInitials(v: any): string {
  const words = String(v?.name || "").trim().split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : (words[0] || "?").slice(0, 2)).toUpperCase();
}

/** A seller's own line, or nothing (placeholder and test text are not shown as a description). */
export function vendorLine(v: any): string {
  const d = String(v?.description || "").trim();
  if (!d || d.length < 4 || /^test\b/i.test(d) || /\(optional\)/i.test(d)) return "";
  return d;
}

let vendorsRead: Promise<any[]> | null = null;
export function loadVendors(): Promise<any[]> {
  if (vendorsRead) return vendorsRead;
  const hit = cached<any[]>("vendors");
  if (hit) {
    market.vendors = hit;
    market.vendorsReady = true;
    return (vendorsRead = Promise.resolve(hit));
  }
  vendorsRead = retry(() => fetch(window.XAPI.GET_VENDORS(window.$storefront.name) + "?limit=100", { headers: lang() ? { "X-Localization": lang() } : {} }).then((r) => (r.ok ? r.json() : Promise.reject({ response: { status: r.status, headers: {} } }))))
    .then((d: any) => (d?.vendors || []).filter((v: any) => v && v.id && v.name))
    .catch(() => [])
    .then((list: any[]) => {
      market.vendors = list;
      market.vendorsReady = true;
      if (list.length) keep("vendors", list);
      return list;
    });
  return vendorsRead;
}

let shelvesRead: Promise<void> | null = null;
/** Four products of each seller (its newest goods in the shop's order). */
export function loadShelves(): Promise<void> {
  if (shelvesRead) return shelvesRead;
  shelvesRead = loadVendors().then(async (list) => {
    const hit = cached<Record<number, any[]>>("shelves");
    if (hit && list.every((v) => v.id in hit)) {
      market.shelves = hit;
      market.shelvesReady = true;
      return;
    }
    /* each shelf shows as soon as it is read, so the arcade fills in seller by seller */
    await pool(
      list,
      (v: any) =>
        retry(() => window.$storefront.products.list("*", 0, 4, { vendor_id: v.id, products_only: true }))
          .then((r: any) => (r?.products || []).filter((p: any) => p && p.id && p.icon))
          .catch(() => [])
          .then((goods: any[]) => {
            market.shelves = { ...market.shelves, [v.id]: goods };
          }),
      3,
    );
    market.shelvesReady = true;
    if (openSellers().length) keep("shelves", market.shelves);
  });
  return shelvesRead;
}

/** The sellers whose shelf has goods (filled in as the shelves are read). */
export function openSellers(): any[] {
  return market.vendors.filter((v) => (market.shelves[v.id] || []).length);
}

/* ━━━━━━━━━━━━ Departments ━━━━━━━━━━━━ */

let deptsRead: Promise<any[]> | null = null;
/** The root categories that hold goods, with their sub-departments (market.kids). */
export function loadDepts(): Promise<any[]> {
  if (deptsRead) return deptsRead;
  deptsRead = aisles().then(async (roots: any[]) => {
    const live = roots.filter((c) => c && !c.is_empty);
    const hit = cached<{ ids: number[]; kids: Record<number, any[]> }>("depts");
    let kids: Record<number, any[]>;
    if (hit && live.every((c) => c.id in hit.kids)) kids = hit.kids;
    else {
      /* one read for every root: dir "*" with the roots in dirs (not surrounded) lists their children */
      kids = {};
      live.forEach((c) => (kids[c.id] = []));
      const r: any = live.length
        ? await retry(() => window.$storefront.products.list("*", 0, 1, { categories_only: true, dirs: live.map((c) => c.id), surrounded: false, categories_count: 400 })).catch(() => null)
        : null;
      for (const f of r?.folders || []) {
        if (!f || !f.id || !(f.parent_id in kids)) continue;
        kids[f.parent_id].push({ id: f.id, name: f.name, title: f.title, icon: f.icon, products: f.products || 0, categories: f.categories || 0, parent_id: f.parent_id });
      }
      if (r) keep("depts", { ids: live.map((c) => c.id), kids });
    }
    const goods = (c: any) => (c.products || 0) > 0 || (kids[c.id] || []).some((k: any) => k.products > 0 || k.categories > 0);
    market.kids = kids;
    market.depts = live.filter(goods);
    market.deptsReady = true;
    return market.depts;
  });
  return deptsRead;
}

/** A department's sub-departments that hold goods. */
export function kidsOf(c: any): any[] {
  return (market.kids[c?.id] || []).filter((k: any) => k.products > 0 || k.categories > 0);
}

export function catIcon(c: any, size = 256): string | null {
  return c?.icon ? window.CDN.GET_CATEGORY_ICON(c.id, size) : null;
}
