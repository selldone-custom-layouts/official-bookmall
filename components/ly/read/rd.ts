/*
 * What the reading pages share (journal, article, About, Terms, Privacy, Contact, FAQ, 404): the shop's own page
 * texts (Selldone's shop profiles), and the sample copy that stands in while the shop has not written a page. The
 * sample is general wording for a marketplace of booksellers (how one basket is split by seller, how each seller
 * sends their own books), with the shop's live facts where a sentence needs one (shopFacts(): its delivery ways,
 * the way to pay, its email). No invented history, awards, names, counts or reviews. Every sample is shown under
 * the "Sample text" tag (the mockup's .rr-tag) and a notice saying the shop has not written the page yet.
 */
import { isLocalWay, shopFacts, type ShopFacts } from "../ly";
import { t } from "../../kalio/i18n/kalio-i18n";

declare const window: any;

/** A page's plain text, for "has the shop written it?". */
export function plainText(html: string | null | undefined): string {
  return String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** The shop's own page: "about-us", "terms", "privacy", "contact-us"; null when none. */
export function shopProfile(name: string, kind: string): Promise<any | null> {
  return window.axios
    .get(window.XAPI.GET_SHOP_PROFILE(name, kind))
    .then(({ data }: any) => (data?.error ? null : data?.profile || null))
    .catch(() => null);
}

/** Text that is the shop's own (not Selldone's default "It's my awesome … website"). */
export function ownText(html: string | null | undefined): boolean {
  const text = plainText(html);
  return text.length > 20 && !/my awesome .* website/i.test(text);
}

const list = (items: string[], type: "conjunction" | "disjunction" = "conjunction"): string => {
  try {
    return new Intl.ListFormat(document.documentElement.lang || "en", { style: "long", type }).format(items);
  } catch {
    return items.join(", ");
  }
};
export { list as listWords };

/** "US dollars", in the visitor's language. */
export function currencyWords(code: string): string {
  try {
    const part = new Intl.NumberFormat(document.documentElement.lang || "en", { style: "currency", currency: code, currencyDisplay: "name" })
      .formatToParts(2)
      .find((x) => x.type === "currency");
    return part?.value || code;
  } catch {
    return code;
  }
}

/** The shop's name as a name ("Bakio"). */
export function shopName(shop: any): string {
  const n = String(shop?.title || "");
  return n.charAt(0).toUpperCase() + n.slice(1);
}

/** "1 The Embarcadero, San Francisco". */
export function shortAddress(f: ShopFacts): string {
  const street = f.pickupPoint?.address || String(f.address || "").split(",")[0];
  return [street, f.city].filter(Boolean).join(", ");
}

/** "1 The Embarcadero". */
export function streetOf(f: ShopFacts): string {
  return f.pickupPoint?.address || String(f.address || "").split(",")[0] || "";
}

/** "San Francisco, CA 94111". */
export function cityLine(f: ShopFacts): string {
  const US: Record<string, string> = { California: "CA", "New York": "NY", Texas: "TX", Washington: "WA", Illinois: "IL", Florida: "FL" };
  const region = f.region ? US[f.region] || f.region : "";
  return [f.city, [region, f.postal].filter(Boolean).join(" ")].filter(Boolean).join(", ");
}

/** "Open every day · 8:00–18:00" (or the days). */
export function openLine(f: ShopFacts): string {
  if (!f.ready || (!f.days.length && !f.hours)) return "";
  if (!f.days.length) return f.hours;
  const days = f.everyDay ? t("rr.rd.openEvery", "Open every day") : f.days.map((d) => d.slice(0, 3)).join(", ");
  return f.hours ? `${days} · ${f.hours}` : days;
}

/** How each delivery way reaches the buyer, in one sentence each (from the shop's own delivery ways). */
export function waySentences(f: ShopFacts, money: (n: number) => string): string[] {
  const out: string[] = [];
  const c = f.courier;
  if (c) {
    const near = isLocalWay(c) ? t("rr.rd.within", " within {km} km", { km: c.distance }) : "";
    const win = c.windows.length ? t("rr.rd.inWindow", " in the window you choose: {windows}", { windows: list(c.windows) }) : "";
    out.push(t("rr.rd.courierSays", "{name} delivers{near}{win}.", { name: c.title, near, win }));
  }
  const s = f.shipping;
  if (s) {
    const fee = s.fee ? t("rr.rd.costs", "costs {fee}", { fee: money(s.fee) }) : t("rr.rd.isFree", "is free");
    const free = s.freeOver ? t("rr.rd.freeOver", " and is free on orders over {amount}", { amount: money(s.freeOver) }) : "";
    out.push(t("rr.rd.shippingSays", "{name} {fee}{free}.", { name: s.title, fee, free }));
  }
  const p = f.pickup;
  if (p) {
    const at = f.pickupPoint?.address ? t("rr.rd.pickupAtPlace", " at {place}", { place: f.pickupPoint.address }) : "";
    out.push(p.fee ? t("rr.rd.pickupPaid", "You can also collect your order{at}.", { at }) : t("rr.rd.pickupFree", "Collecting your order{at} is free.", { at }));
  }
  return out;
}

/** How a buyer pays, in one sentence (from the shop's own payment methods). */
export function paySentence(f: ShopFacts): string {
  const g = f.gateway;
  if (!g) return t("rr.rd.payNone", "The ways to pay are shown at checkout.");
  if (g.cod) return t("rr.rd.payCod", "Orders are paid by cash on delivery: you pay when the parcel arrives. No card is charged online.");
  return t("rr.rd.payWay", "Orders are paid with {name}, at checkout.", { name: g.name });
}

export interface Section {
  title: string;
  /** the section's paragraphs */
  text: string[];
  /** a short list after the paragraphs */
  list?: string[];
}

/** Sample terms (Terms of use): a marketplace of booksellers, in plain words. */
export function sampleTerms(shop: any, f: ShopFacts, money: (n: number) => string, currency: string): Section[] {
  const name = shopName(shop);
  const ways = waySentences(f, money);
  return [
    {
      title: t("rr.rd.tWhoT", "Who sells to you"),
      text: [
        t("rr.rd.tWho1", "{shop} is a marketplace. The books on it are sold by independent booksellers, each running their own shop. When you buy a book, your contract of sale is with the seller named on the book page and in your order.", { shop: name }),
        t("rr.rd.tWho2", "{shop} runs the website, the basket and the checkout, and passes your order to each seller.", { shop: name }),
      ],
    },
    {
      title: t("rr.rd.tAccountT", "Your account"),
      text: [t("rr.rd.tAccount", "You sign in with a one-time code sent to your email or phone. Keep access to it safe, because anyone who can read the code can sign in. You can ask for your account to be closed at any time.")],
    },
    {
      title: t("rr.rd.tOrdersT", "Orders and prices"),
      text: [
        t("rr.rd.tOrders1", "Each seller sets the price of their books and any discount. Prices are in {currency}. The price shown in your basket at checkout is the price you pay for the books.", { currency: currencyWords(currency) }),
        t("rr.rd.tOrders2", "An order with books from several sellers is split into one part per seller, and each part is confirmed by its seller. If a seller cannot send a book, they tell you and you do not pay for it."),
      ],
    },
    {
      title: t("rr.rd.tDeliveryT", "Delivery"),
      text: [t("rr.rd.tDelivery", "Every seller packs and sends their own books. The delivery ways and their prices are shown at checkout before you pay; delivery times are the seller’s estimates."), ...(ways.length ? [ways.join(" ")] : [])],
    },
    {
      title: t("rr.rd.tDigitalT", "Ebooks and audiobooks"),
      text: [t("rr.rd.tDigital", "Digital books can be downloaded from your order page once the order is confirmed. They are for your own reading and listening; please do not share the files.")],
    },
    { title: t("rr.rd.tPayT", "Payment"), text: [paySentence(f)] },
    {
      title: t("rr.rd.tReturnsT", "Returns and refunds"),
      text: [],
      list: [
        t("rr.rd.tReturns1", "To return a book, start from your order page and message the seller."),
        t("rr.rd.tReturns2", "The seller replies with the next steps for that parcel."),
        t("rr.rd.tReturns3", "Refunds go back the way you paid, once the seller has the book back."),
      ],
    },
    {
      title: t("rr.rd.tReviewsT", "Comments and ratings"),
      text: [t("rr.rd.tReviews", "You can rate books you bought and leave comments. Please keep them about the book, honest and kind. Comments that break the law or these terms may be removed.")],
    },
    {
      title: t("rr.rd.tChangesT", "Changes to these terms"),
      text: [t("rr.rd.tChanges", "These terms may be updated from time to time. The version that applies to an order is the one shown when you placed it.")],
    },
  ];
}

/** Sample privacy notice. */
export function samplePrivacy(f: ShopFacts): Section[] {
  const ask = f.email ? t("rr.rd.pChoicesMail", " by writing to {email}", { email: f.email }) : "";
  return [
    {
      title: t("rr.rd.pWhatT", "What we collect"),
      text: [t("rr.rd.pWhat", "When you order, we collect what is needed to deliver it: your name, email, phone number and delivery address, and the books you bought. If you have an account, your saved addresses and order history are kept with it.")],
    },
    {
      title: t("rr.rd.pWhyT", "Why we use it"),
      text: [],
      list: [t("rr.rd.pWhy1", "To pass your order to the sellers who send it."), t("rr.rd.pWhy2", "To show your orders, downloads and messages in your account."), t("rr.rd.pWhy3", "To contact you about an order when a seller needs to.")],
    },
    {
      title: t("rr.rd.pSellersT", "What sellers see"),
      text: [t("rr.rd.pSellers", "Each seller sees only the part of your order they send: your name, delivery address, phone number and the books they sold you. They use it to pack, post and answer your messages. Your details are not sold.")],
    },
    {
      title: t("rr.rd.pCookiesT", "Cookies and your device"),
      text: [t("rr.rd.pCookies", "A few small files in your browser remember your basket, your colour theme, your currency and whether you are signed in.")],
    },
    {
      title: t("rr.rd.pKeepT", "How long we keep it"),
      text: [t("rr.rd.pKeep", "Order records are kept for as long as they are needed for the order and for the shop’s records. Your account details stay until the account is closed.")],
    },
    {
      title: t("rr.rd.pChoicesT", "Your choices"),
      text: [t("rr.rd.pChoices", "You can see and correct your details in your account, and you can ask for them to be removed{ask}.", { ask })],
    },
  ];
}

export interface Faq {
  group: string;
  icon: string;
  q: string;
  a: string;
}

/** Sample questions (shown under the Sample text tag): how a marketplace of booksellers works, with the shop's
    own delivery ways and way to pay where an answer needs them. */
export function sampleFaq(shop: any, f: ShopFacts, money: (n: number) => string, guest: boolean): Faq[] {
  const G = {
    order: t("rr.rd.gOrdering", "Ordering"),
    deliver: t("rr.rd.gDelivery", "Delivery"),
    digital: t("rr.rd.gDigital", "Ebooks and audiobooks"),
    pay: t("rr.rd.gReturns", "Returns and payment"),
  };
  const ways = waySentences(f, money);
  const out: Faq[] = [
    { group: G.order, icon: "bag", q: t("rr.rd.fq1", "Can I buy from more than one seller in one order?"), a: t("rr.rd.fa1", "Yes. Add books from any seller to the same basket and check out once. Your order is split into one part per seller, and each seller packs and sends their own books.") },
    { group: G.order, icon: "bag", q: t("rr.rd.fq2", "Two sellers offer the same book. How do I choose?"), a: t("rr.rd.fa2", "On the book page you see each seller’s price and any discount side by side. Pick the one you like; the basket remembers which seller and which format you chose.") },
  ];
  if (guest) out.push({ group: G.order, icon: "bag", q: t("rr.rd.fq3", "Do I need an account to order?"), a: t("rr.rd.fa3", "No. You can check out as a guest. An account makes it easier to follow orders and find your downloads later.") });
  out.push({ group: G.deliver, icon: "truck", q: t("rr.rd.fq4", "Why did my books arrive in separate parcels?"), a: t("rr.rd.fa4", "Each bookseller sends their own books, so an order with two sellers arrives as two parcels. Your order page shows each parcel with its own progress.") });
  out.push({
    group: G.deliver,
    icon: "truck",
    q: t("rr.rd.fq5", "How much does delivery cost?"),
    a: [t("rr.rd.fa5", "The delivery ways and their prices are shown at checkout, and you see the total before you pay."), ...ways].join(" "),
  });
  out.push({ group: G.deliver, icon: "truck", q: t("rr.rd.fq6", "How do I ask about a delivery?"), a: t("rr.rd.fa6", "Open the order in your account and message the seller of that parcel. They see your message with the order details.") });
  out.push({ group: G.digital, icon: "ebook", q: t("rr.rd.fq7", "When can I download an ebook or audiobook?"), a: t("rr.rd.fa7", "As soon as the order is confirmed. The download button appears on the order page.") });
  out.push({ group: G.digital, icon: "ebook", q: t("rr.rd.fq8", "Which formats are the files?"), a: t("rr.rd.fa8", "Ebooks are PDF files and audiobooks are MP3 files, as the book page says. They open on phones, tablets and computers.") });
  out.push({ group: G.pay, icon: "returns", q: t("rr.rd.fq9", "How do returns work?"), a: t("rr.rd.fa9", "Start a return from the order page by messaging the seller of that parcel. The seller replies with the next steps.") });
  out.push({ group: G.pay, icon: "returns", q: t("rr.rd.fq10", "How can I pay?"), a: paySentence(f) });
  return out;
}

/** Whether the shop lets a buyer check out without an account. */
export function guestCheckout(shop: any): boolean {
  const opt = (shop?.options || []).find((o: any) => o?.code === "checkout");
  return opt?.value?.mode === "login-free";
}

export function facts(shop: any): ShopFacts {
  return shopFacts(shop);
}
