<!--
  Reading Room: the basket drawer (bookmall-design/a/shell.js drawerBodyHTML(), drawerFootHTML()).

  "Your basket" from the side (a bottom sheet on a phone): the lines grouped by the seller each line is bought from
  ("Sold by …", from the basket line's own vendor), a compact row per line (the cover on its plate, the title, the
  format and the author, the line's price with the full price struck when it saves, the − n + control and Remove);
  the receipt (items at full price, the saving only when there is one, the total) and Checkout + View basket.
  Empty: the mockup's calm panel with "Browse all books". The lines are Selldone's own baskets (print books and
  file books are two baskets on the platform; every count goes through kalio-basket's queue), their amounts in the
  visitor's currency. Nothing is suggested here: the shop has no sales history to call books "often added".
-->
<template>
  <aside v-show="open" id="drawer" :aria-label="t('rr.bag.title', 'Your basket')" aria-modal="true" class="rr-drawer" role="dialog">
    <div class="rr-drawer-scrim" @click="close"></div>
    <div class="rr-drawer-panel">
      <div class="rr-drawer-head">
        <h2>{{ t("rr.bag.title", "Your basket") }}</h2>
        <span v-if="units" class="rr-muted">{{ t("rr.bag.count", { one: "{n} book", other: "{n} books" }, { n: units }) }}</span>
        <button ref="x" :aria-label="t('rr.bag.close', 'Close basket')" class="rr-icon-btn" type="button" @click="close"><rr-icon name="close" /></button>
      </div>

      <div class="rr-drawer-body">
        <template v-if="lines.length">
          <section v-for="g in groups" :key="g.key" class="rr-dr-group">
            <div v-if="g.vendor" class="rr-dr-seller">
              <span class="rr-dr-by"
                ><span class="rr-muted">{{ t("rr.bag.soldBy", "Sold by") }}</span>
                <router-link :to="vendorTo(g.vendor)" class="rr-seller-chip" @click="close"
                  ><span :class="['rr-seller-logo', { 'rr-is-loaded': !!vendorIcon(g.vendor) }]"
                    >{{ vendorInitials(g.vendor) }}<img v-if="vendorIcon(g.vendor)" :src="vendorIcon(g.vendor)" alt="" height="26" loading="lazy" width="26" /></span
                  ><bdi>{{ g.vendor.name }}</bdi></router-link
                ></span
              >
            </div>
            <div v-for="it in g.lines" :key="it.id" class="rr-dr-line">
              <router-link :to="productTo(it)" aria-hidden="true" class="rr-mini-plate" tabindex="-1" @click="close"><img v-if="image(it)" :src="image(it)" alt="" loading="lazy" /></router-link>
              <div class="rr-dr-main">
                <div class="rr-dr-top">
                  <div class="rr-dr-tx">
                    <p class="rr-dr-t">
                      <router-link :to="productTo(it)" @click="close"><bdi>{{ it.product?.title }}</bdi></router-link>
                    </p>
                    <p v-if="metaOf(it)" class="rr-dr-m"><bdi>{{ metaOf(it) }}</bdi></p>
                  </div>
                  <p class="rr-dr-p">
                    <span class="rr-price">{{ amount(it.price * shown(it), it) }}</span><s v-if="it.dis > 0">{{ amount((it.price + it.dis) * shown(it), it) }}</s>
                  </p>
                </div>
                <div class="rr-dr-ctl">
                  <div :aria-label="t('rr.bag.qtyOf', 'Quantity of {name}', { name: it.product?.title || '' })" class="rr-qty" role="group">
                    <button :aria-label="t('rr.bag.less', 'Remove one')" type="button" @click.prevent.stop="step(it, -1)"><rr-icon name="minus" /></button>
                    <b aria-live="polite">{{ shown(it) }}</b>
                    <button :aria-label="t('rr.bag.more', 'Add one')" :disabled="shown(it) >= maxOf(it)" type="button" @click.prevent.stop="step(it, 1)"><rr-icon name="plus" /></button>
                  </div>
                  <button :aria-label="t('rr.bag.removeOf', 'Remove {name} from the basket', { name: it.product?.title || '' })" class="rr-text-btn" type="button" @click="remove(it)">
                    {{ t("rr.bag.remove", "Remove") }}
                  </button>
                </div>
              </div>
            </div>
          </section>
        </template>
        <div v-else class="rr-empty">
          <span class="rr-empty-ic"><rr-icon name="bag" /></span>
          <h3 class="rr-empty-title">{{ t("rr.bag.emptyT", "Your basket is empty") }}</h3>
          <p class="rr-empty-text">{{ isMarket ? t("rr.bag.emptyP", "Books you add from any seller wait here until you check out.") : t("rr.bag.emptyP1", "Books you add wait here until you check out.") }}</p>
          <div class="rr-empty-act">
            <router-link :to="shopTo" class="rr-btn rr-btn-primary" @click="close">{{ t("rr.bag.browse", "Browse all books") }}</router-link>
            <router-link :to="dealsTo" class="rr-btn rr-btn-quiet" @click="close">{{ t("rr.bag.deals", "See deals") }}</router-link>
          </div>
        </div>
      </div>

      <div v-if="lines.length" class="rr-drawer-foot">
        <dl class="rr-receipt">
          <div>
            <dt>{{ t("rr.bag.items", "Items ({n})", { n: units }) }}</dt>
            <dd>{{ money(sum.full, sum.currency) }}</dd>
          </div>
          <div v-if="sum.save > 0" class="rr-save">
            <dt>{{ t("rr.bag.save", "You save") }}</dt>
            <dd>−{{ money(sum.save, sum.currency) }}</dd>
          </div>
          <div v-if="hasPrint">
            <dt>{{ t("rr.bag.shipping", "Shipping") }}</dt>
            <dd>{{ isMarket ? t("rr.bag.perSeller", "Chosen per seller at checkout") : t("rr.bag.atCheckout", "Chosen at checkout") }}</dd>
          </div>
          <div class="rr-total">
            <dt>{{ t("rr.bag.total", "Total") }}</dt>
            <dd>{{ money(sum.total, sum.currency) }}</dd>
          </div>
        </dl>
        <p v-if="kinds.length > 1" class="rr-dr-note">{{ t("rr.bag.twoBaskets", "Print books and file downloads check out one after the other.") }}</p>
        <div class="rr-drawer-btns">
          <router-link :to="bagTo" class="rr-btn rr-btn-quiet" @click="close">{{ t("rr.bag.view", "View basket") }}</router-link>
          <router-link :to="checkoutTo" class="rr-btn rr-btn-primary" @click="close"><rr-icon name="lock" />{{ t("rr.bag.checkout", "Checkout") }}</router-link>
        </div>
      </div>
    </div>
  </aside>
</template>

<script>
import RrIcon from "../room/shell/RrIcon.vue";
import { closeLayer, layer, ly } from "../ly";
import { shownCount, stepTo } from "../../kalio/kalio-basket";
import { catalogueRoute, dealsRoute, productImage as lineImage } from "../../kalio/kalio-catalog";
import { money, regionState } from "../../region-switcher/region";
import { t } from "../../kalio/i18n/kalio-i18n";
import { market, vendorIcon, vendorInitials, vendorTo } from "../room/rr-market";
import { authorOf, formatLine } from "../room/shell/rr-shell";

export default {
  name: "LyBagDrawer",
  components: { RrIcon },
  data: () => ({ layer, ly, market, region: regionState }),
  computed: {
    open() {
      return this.layer.open === "drawer";
    },
    isMarket() {
      return this.market.vendors.length > 0;
    },
    /* every basket of the visitor that holds something (print books and file books are separate baskets) */
    baskets() {
      return (this.getBaskets() || []).filter((b) => b?.items?.length);
    },
    kinds() {
      return this.baskets.filter((b) => b.items.some((it) => this.count(it, b) > 0)).map((b) => b.type);
    },
    lines() {
      const out = [];
      for (const b of this.baskets) {
        for (const it of b.items) {
          if (this.count(it, b) > 0) out.push(it);
        }
      }
      return out;
    },
    /* each line's basket: its kind (print or file) and its currency */
    info() {
      const map = new Map();
      for (const b of this.baskets) for (const it of b.items) map.set(it.id, { type: b.type, currency: it.currency || b.bill?.currency || b.currency });
      return map;
    },
    units() {
      return this.lines.reduce((n, it) => n + this.shown(it), 0);
    },
    hasPrint() {
      return this.lines.some((it) => this.typeOf(it) === "PHYSICAL");
    },
    /* the lines by the seller each one is bought from, in the basket's order */
    groups() {
      const map = new Map();
      for (const it of this.lines) {
        const id = this.vendorIdOf(it);
        const key = id || 0;
        if (!map.has(key)) map.set(key, { key: "v" + key, vendor: id ? this.vendorOf(it, id) : null, lines: [] });
        map.get(key).lines.push(it);
      }
      return [...map.values()];
    },
    sum() {
      void this.region.currency;
      let full = 0;
      let save = 0;
      for (const it of this.lines) {
        const n = this.shown(it);
        full += (it.price + (it.dis || 0)) * n;
        save += (it.dis || 0) * n + (it.offer_amount || 0);
      }
      return { full, save, total: Math.max(0, full - save), currency: this.lines[0] ? this.curOf(this.lines[0]) : undefined };
    },
    /* the basket page: the print basket first, else the one that holds the lines */
    mainType() {
      return this.kinds.includes("PHYSICAL") ? "PHYSICAL" : this.kinds[0] || "PHYSICAL";
    },
    shopTo() {
      return catalogueRoute({ sort: "featured" });
    },
    dealsTo() {
      return dealsRoute();
    },
    bagTo() {
      return { name: window.$storefront.routes.BASKET_PAGE, params: { type: this.mainType } };
    },
    checkoutTo() {
      return { ...this.bagTo, query: { step: "checkout" } };
    },
  },
  watch: {
    /* The drawer takes the focus when it opens (never scrolling the page). */
    open(on) {
      if (on) this.$nextTick(() => setTimeout(() => this.$refs.x?.focus?.({ preventScroll: true }), 60));
    },
  },
  methods: {
    t,
    money,
    vendorTo,
    vendorIcon,
    vendorInitials,
    close() {
      closeLayer();
    },
    count(it, b) {
      return shownCount(it.product || { id: it.product_id, type: b?.type }, it);
    },
    shown(it) {
      return shownCount(it.product || { id: it.product_id }, it);
    },
    typeOf(it) {
      return this.info.get(it.id)?.type || it.product?.type || "PHYSICAL";
    },
    curOf(it) {
      return this.info.get(it.id)?.currency;
    },
    vendorIdOf(it) {
      return it.vendor_id || it.vendor_product?.vendor_id || it.vendor?.id || null;
    },
    vendorOf(it, id) {
      return this.market.vendors.find((v) => v.id === id) || it.vendor || it.vendor_product?.vendor || null;
    },
    /* "Hardcover · Rowan Teague": the chosen variant (else the book's own format) and the author */
    metaOf(it) {
      const v = it.variant || null;
      const variant = v ? [v.type, v.style, v.color, v.volume, v.weight, v.pack].filter((x) => x != null && x !== "").join(" · ") : "";
      const book = this.bookOf(it);
      return [variant || formatLine(book), authorOf(book)].filter(Boolean).join(" · ");
    },
    /* the whole book from the catalogue (a basket line carries a short copy of it, without the specification) */
    bookOf(it) {
      return this.ly.products.find((p) => p.id === it.product_id) || it.product || null;
    },
    maxOf(it) {
      if (this.typeOf(it) !== "PHYSICAL") return 99;
      const q = it.vendor_product?.quantity ?? it.variant?.quantity ?? it.product?.quantity;
      return Number.isFinite(Number(q)) && Number(q) > 0 ? Number(q) : 99;
    },
    step(it, d) {
      const next = this.shown(it) + d;
      if (d > 0 && next > this.maxOf(it)) return;
      stepTo(this, { id: it.product_id, type: it.product?.type || this.typeOf(it) }, it, next);
    },
    remove(it) {
      stepTo(this, { id: it.product_id, type: it.product?.type || this.typeOf(it) }, it, 0);
    },
    amount(n, it) {
      void this.region.currency;
      return money(n, this.curOf(it));
    },
    image(it) {
      return lineImage(it.product || {}, true);
    },
    productTo(it) {
      return { name: window.$storefront.routes.PRODUCT_PAGE, params: { product_id: it.product_id } };
    },
  },
};
</script>
