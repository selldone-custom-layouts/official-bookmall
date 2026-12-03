/*
 * Reading Room: what the shell (header, phone menu, footer, basket drawer) reads from the live shop, in one place.
 *
 *  - a book's kind from its own data: a FILE product is an ebook, or an audiobook when its specification says so
 *    (Format "Audiobook" / File type "MP3"); everything else is print. The nav shows a format only when the shop
 *    really has books of it;
 *  - the author (the specification's "Author", else the product's second title without its "by");
 *  - whether the shop has posts of its own (Selldone's demo posts never count), read once for the header and footer;
 *  - the route of the listing filtered by format: the all-books route with ?format=print|ebook|audio.
 */
import { reactive } from "vue";
import { ly } from "../../ly";
import { catalogueRoute } from "../../../kalio/kalio-catalog";
import { isDemoPost, journalPage } from "../../../kalio/pages/kalio-journal";

export type RrFormat = "print" | "ebook" | "audio";

function specList(p: any, key: string): string[] {
  const v = p?.spec?.[key];
  return Array.isArray(v) ? v.map((x) => String(x)) : [];
}

export function formatKind(p: any): RrFormat {
  if (p?.type !== "FILE") return "print";
  const words = [...specList(p, "Format"), ...specList(p, "File type")].join(" ");
  return /audio|mp3/i.test(words) ? "audio" : "ebook";
}

/** "Paperback · Hardcover", "Ebook", "Audiobook": the book's own Format line. */
export function formatLine(p: any): string {
  return specList(p, "Format").join(" · ");
}

export function authorOf(p: any): string {
  const a = specList(p, "Author")[0];
  if (a) return a;
  return String(p?.title_en || "").replace(/^\s*by\s+/i, "").trim();
}

/** The formats the catalogue really holds, in the nav's order. */
export function shopFormats(): RrFormat[] {
  const seen = new Set<RrFormat>();
  for (const p of ly.products) seen.add(formatKind(p));
  return (["print", "ebook", "audio"] as RrFormat[]).filter((f) => seen.has(f));
}

export function formatTo(f: RrFormat) {
  return catalogueRoute({ format: f });
}

/** The days every print book may be returned in, when all of them say the same or more (else 0: nothing is promised). */
export function returnDays(): number {
  const print = ly.products.filter((p) => p?.type === "PHYSICAL");
  if (!print.length) return 0;
  let min = Infinity;
  for (const p of print) {
    const n = Number(p.return_warranty);
    if (!(n > 0)) return 0;
    if (n < min) min = n;
  }
  return Number.isFinite(min) ? min : 0;
}

/** A demo post whose picture is one of Selldone's own stock article images (not in any shop's folder). */
function isStockPost(a: any): boolean {
  const img = String(a?.image || "");
  return img.includes("/app/article/images/") && !img.includes("/shops/");
}

export const shell = reactive({ hasPosts: false, postsRead: false });

let postsRead: Promise<void> | null = null;
/** Does the shop have journal posts of its own? (the Journal links show only then) */
export function loadPosts(): Promise<void> {
  if (postsRead) return postsRead;
  postsRead = journalPage({ page: 1, limit: 12 })
    .then(({ articles }) => {
      const shop = (window as any).shop;
      shell.hasPosts = (articles || []).some((a: any) => !isDemoPost(a, shop) && !isStockPost(a));
    })
    .catch(() => {
      shell.hasPosts = false;
    })
    .then(() => {
      shell.postsRead = true;
    });
  return postsRead;
}
