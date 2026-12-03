<!--
  Reading Room: the options sheet, opened by a card's "See options" (ly.ts openQuick; one per page, in the header's
  layers). For a book with options (Paperback / Hardcover) and, on a marketplace, several sellers:

  - the book (cover on its plate, title, author);
  - its options as pill radios (the product's own variants; one without stock is still shown, with its sellers);
  - the sellers of the chosen option, each with its stock ("N in stock") and its own price; the first in stock and
    cheapest is chosen to start;
  - the price of the choice and the basket control: "Add to basket" -> "− 1 in basket +" in place, for the chosen
    option's own basket line (kalio-basket's queue; choosing another seller moves the line, as on the product page);
  - "View full details".

  The full record (variants with their own prices, every seller's offer) is read when the sheet opens. Nothing names
  a product, a seller or a price.
-->
<template>
  <ly-modal id="qv" :title="t('rr.opt.title', 'Choose an option')" cls="rr-oshm">
    <div v-if="p" class="rr-osh">
      <div class="rr-mini rr-osh-top">
        <router-link :to="to" aria-hidden="true" class="rr-mini-plate" tabindex="-1" @click="close"><img :alt="''" :src="img" /></router-link>
        <div class="rr-mini-body">
          <p class="rr-mini-title">
            <router-link :to="to" @click="close"><bdi>{{ p.title }}</bdi></router-link>
          </p>
          <p v-if="author" class="rr-mini-meta"><bdi>{{ author }}</bdi></p>
        </div>
      </div>

      <p v-if="!full && !failed" aria-live="polite" class="rr-osh-wait">{{ t("rr.opt.loading", "Loading the options…") }}</p>
      <p v-else-if="failed" class="rr-osh-wait">{{ t("rr.opt.failed", "The options could not be loaded. Open the book's page to choose.") }}</p>

      <template v-else>
        <div v-if="variants.length" :aria-labelledby="'rr-osh-vl'" class="rr-osh-g" role="radiogroup">
          <p id="rr-osh-vl" class="rr-osh-l">{{ optionWord }}</p>
          <div class="rr-lk-opts">
            <label v-for="v in variants" :key="v.id" class="rr-check">
              <input :checked="variant && variant.id === v.id" name="rr-osh-v" type="radio" @change="pickVariant(v)" /><span><bdi>{{ variantText(v) }}</bdi></span>
            </label>
          </div>
        </div>

        <div v-if="offers.length" aria-labelledby="rr-osh-sl" class="rr-osh-g" role="radiogroup">
          <p id="rr-osh-sl" class="rr-osh-l">{{ offers.length > 1 ? t("rr.opt.seller", "Seller") : t("rr.card.soldBy", "Sold by") }}</p>
          <div class="rr-osh-offers">
            <label v-for="o in offers" :key="o.id" :class="['rr-osh-offer', { 'rr-is-off': !(o.quantity > 0) }]">
              <input :checked="offer && offer.id === o.id" :disabled="!(o.quantity > 0)" name="rr-osh-o" type="radio" @change="pickOffer(o)" />
              <span :class="['rr-seller-logo', { 'rr-is-loaded': !!(o.vendor && vendorIcon(o.vendor)) }]"><img v-if="o.vendor && vendorIcon(o.vendor)" :src="vendorIcon(o.vendor)" alt="" /><template v-else>{{ vendorInitials(o.vendor) }}</template></span>
              <span class="rr-osh-on"
                ><b><bdi>{{ o.vendor ? o.vendor.name : "" }}</bdi></b
                ><small>{{ o.quantity > 0 ? t("rr.stock.n", "{n} in stock", { n: o.quantity }) : t("rr.stock.out", "Out of stock") }}</small></span
              >
              <span class="rr-price">{{ money(offerPrice(o)) }}</span>
            </label>
          </div>
        </div>

        <div class="rr-osh-buy">
          <p class="rr-price-inline">
            <span class="rr-price-line"
              ><span class="rr-price">{{ money(price.now) }}</span><s v-if="price.was" class="rr-price-was">{{ money(price.was) }}</s></span
            ><span v-if="price.save > 0" class="rr-price-save">{{ t("rr.card.saveAmt", "Save {amount}", { amount: money(price.save) }) }}</span>
          </p>
          <div class="rr-cta rr-cta-lg">
            <p v-if="out && !q" class="rr-cta-none">{{ t("rr.stock.out", "Out of stock") }}</p>
            <button v-else-if="!q" class="rr-cta-btn rr-is-fill" type="button" @click="add">
              <rr-icon :size="18" name="bag" /><span>{{ t("rr.add.add", "Add to basket") }}</span>
            </button>
            <div v-else :aria-label="t('rr.add.qty', 'Quantity in basket')" class="rr-stepper" role="group">
              <button :aria-label="t('rr.add.less', 'Remove one')" type="button" @click="step(-1)"><rr-icon :size="18" name="minus" /></button>
              <span aria-live="polite" class="rr-stepper-q"
                ><b>{{ q }}</b><span class="rr-stepper-l">{{ " " + t("rr.add.inBasket", "in basket") }}</span></span
              >
              <button :aria-label="t('rr.add.more', 'Add one')" :disabled="q >= max" type="button" @click="step(1)"><rr-icon :size="18" name="plus" /></button>
            </div>
          </div>
        </div>
      </template>

      <router-link :to="to" class="rr-link-arrow rr-osh-more" @click="close">{{ t("rr.opt.details", "View full details") }}<rr-icon :size="16" name="arrowRight" /></router-link>
    </div>
  </ly-modal>
</template>

<script>
import CurrencyMixin from "@selldone/components-vue/mixin/currency/CurrencyMixin.ts";
import LyModal from "./LyModal.vue";
import RrIcon from "../room/shell/RrIcon.vue";
import { closeLayer, layer, money, productImage, productTo } from "../ly";
import { moneyOf } from "../../bakini/bakini";
import { addVariant, basketLine, full as readFull, pendingLineFor, shownCount, stepTo, switchOffer } from "../../kalio/kalio-basket";
import { currentCurrency } from "../../region-switcher/region";
import { vendorIcon, vendorInitials } from "../room/rr-market";
import { authorOf, specList } from "../room/list/rr-list";
import { t } from "../../kalio/i18n/kalio-i18n";

const DIMS = ["color", "style", "volume", "weight", "pack", "type"];

export default {
  name: "LyQuickView",
  components: { LyModal, RrIcon },
  mixins: [CurrencyMixin],
  data: () => ({ layer, full: null, failed: false, variantId: null, offerId: null }),
  computed: {
    p() {
      return this.layer.quick;
    },
    shop() {
      return this.$store.getters.getShop;
    },
    to() {
      return productTo(this.p);
    },
    img() {
      const v = this.variant;
      return v?.image ? window.CDN.GET_SHOP_IMAGE_PATH(v.image, null) : productImage(this.p);
    },
    author() {
      return authorOf(this.p);
    },
    variants() {
      return (this.full?.product_variants || []).filter((v) => v && v.enable !== false);
    },
    variant() {
      return this.variants.find((v) => v.id === this.variantId) || null;
    },
    /* "Format" when the options are the book's own Format row; else a plain word */
    optionWord() {
      const formats = specList(this.p, "Format").map((x) => x.toLowerCase());
      const types = this.variants.map((v) => String(v.type || "").toLowerCase()).filter(Boolean);
      if (types.length && types.every((x) => formats.includes(x))) return t("rr.ls.format", "Format");
      return t("rr.opt.option", "Option");
    },
    /* the chosen option's sellers: in stock first, then the cheapest */
    offers() {
      const id = this.variant?.id || null;
      const price = (o) => Number(o.price || 0) - Number(o.discount || 0);
      return (this.full?.vendor_products || [])
        .filter((o) => o && o.enable !== false && (id ? o.variant_id === id : !o.variant_id))
        .sort((a, b) => Number(b.quantity > 0) - Number(a.quantity > 0) || price(a) - price(b) || a.id - b.id);
    },
    offer() {
      return this.offers.find((o) => o.id === this.offerId) || null;
    },
    price() {
      void currentCurrency();
      if (this.offer) {
        const now = this.offerPrice(this.offer);
        const off = this.offerSaving(this.offer);
        return { now, was: off > 0 ? now + off : null, save: off };
      }
      return moneyOf(this.shop, this.full || this.p, this.variant, currentCurrency());
    },
    max() {
      const n = Number(this.offer ? this.offer.quantity : this.variant ? this.variant.quantity : this.full?.quantity);
      return Number.isFinite(n) ? n : 0;
    },
    out() {
      return !(this.max > 0);
    },
    line() {
      if (!this.full) return null;
      const ref = this.variant ? { id: this.variant.id } : null;
      return basketLine(this, this.full, ref) || pendingLineFor(this.full, this.variant?.id);
    },
    q() {
      return shownCount(this.full, this.line);
    },
  },
  watch: {
    "p.id": {
      handler(id) {
        this.full = null;
        this.failed = false;
        this.variantId = null;
        this.offerId = null;
        if (!id) return;
        const p = this.p;
        readFull(p)
          .then((loaded) => {
            if (this.p?.id !== id) return;
            this.full = loaded;
            const list = (loaded.product_variants || []).filter((v) => v && v.enable !== false);
            const first = list.find((v) => v.quantity > 0) || list[0] || null;
            this.variantId = first ? first.id : null;
            this.$nextTick(() => this.firstOffer());
          })
          .catch(() => {
            if (this.p?.id === id) this.failed = true;
          });
      },
      immediate: true,
    },
  },
  methods: {
    t,
    money,
    vendorIcon,
    vendorInitials,
    close() {
      closeLayer(true);
    },
    variantText(v) {
      return DIMS.map((k) => v[k]).filter((x) => x != null && x !== "").join(" · ");
    },
    offerPrice(o) {
      void currentCurrency();
      try {
        return this.CalcPriceProductCurrentCurrency(this.shop, o, null);
      } catch {
        return Number(o.price || 0) - Number(o.discount || 0);
      }
    },
    /* the offer's own discount in the shopper's currency (the same rate as its price) */
    offerSaving(o) {
      const d = Number(o.discount || 0);
      const base = Number(o.price || 0) - d;
      if (!(d > 0) || !(base > 0)) return 0;
      return (this.offerPrice(o) / base) * d;
    },
    /* the basket line's own seller when the book is already in the basket, else the first offer in stock */
    firstOffer() {
      const mine = this.line?.vendor_product_id ? this.offers.find((o) => o.id === this.line.vendor_product_id) : null;
      const o = mine || this.offers.find((x) => x.quantity > 0) || this.offers[0] || null;
      this.offerId = o ? o.id : null;
    },
    pickVariant(v) {
      this.variantId = v.id;
      this.$nextTick(() => this.firstOffer());
    },
    pickOffer(o) {
      this.offerId = o.id;
      /* already in the basket from another seller: the line moves to this one, with its count */
      const l = this.line;
      if (l && !l.pending && l.vendor_product_id && l.vendor_product_id !== o.id && this.q > 0) switchOffer(this, this.full, this.variant, o);
    },
    add() {
      if (!this.full || this.out) return;
      addVariant(this, this.full, this.variant, this.offer);
    },
    step(d) {
      if (!this.line) return;
      if (d > 0 && this.q >= this.max) return;
      stepTo(this, this.full, this.line, this.q + d);
    },
  },
};
</script>
