<!--
  Reading Room: the product page's basket control (bookmall-design/a/shell.js cta()): "Add to basket", then
  "− n in basket +" in the same place (white words on the brand fill, never a toast), for the page's chosen format and
  seller. The count is the basket's own line through kalio-basket's queue (quick taps are never lost).

  Selldone keeps one basket line per book and format, and that line belongs to one seller. So:
  - the stepper shows only while the chosen seller is the line's seller;
  - with another seller chosen, the line is left as it is: a quiet note says what the basket holds and from whom, and
    the button offers to buy from the chosen seller instead (the line then moves with its count, on that press only).

  Out of stock: an inactive "Out of stock". No format chosen yet: "Choose a format". A file is bought once.
-->
<template>
  <div :class="['rr-cta', size ? 'rr-cta-' + size : '']">
    <p v-if="elsewhere && !compact" class="rr-cta-note">
      {{ t("rr.pd.inBasketFrom", "In your basket: {n} from {seller}", { n: lineCount, seller: lineSeller }) }}
    </p>
    <button v-if="blockedWord" class="rr-cta-btn rr-is-off" disabled type="button">{{ blockedWord }}</button>
    <button v-else-if="elsewhere" class="rr-cta-btn rr-is-fill" type="button" @click.prevent.stop="moveHere">
      <rr-icon name="bag" /><span>{{ compact ? t("rr.pd.switchShort", "Buy from {seller}", { seller: offerSeller }) : t("rr.pd.switchSeller", "Buy from {seller} instead", { seller: offerSeller }) }}</span>
    </button>
    <button v-else-if="!q" class="rr-cta-btn rr-is-fill" type="button" @click.prevent.stop="more">
      <rr-icon name="bag" /><span class="rr-lbl-long">{{ t("rr.add.add", "Add to basket") }}</span><span class="rr-lbl-short">{{ t("rr.add.addShort", "Add") }}</span>
    </button>
    <div v-else :aria-label="t('rr.add.qty', 'Quantity in basket')" class="rr-stepper" role="group">
      <button :aria-label="t('rr.add.less', 'Remove one')" type="button" @click.prevent.stop="less"><rr-icon name="minus" /></button>
      <span aria-live="polite" class="rr-stepper-q"
        ><b>{{ q }}</b
        ><span class="rr-stepper-l">{{ " " + t("rr.add.inBasket", "in basket") }}</span></span
      >
      <button ref="plus" :aria-label="t('rr.add.more', 'Add one')" :disabled="full" :title="full ? fullWord : undefined" type="button" @click.prevent.stop="more"><rr-icon name="plus" /></button>
    </div>
  </div>
</template>

<script>
import RrIcon from "../room/shell/RrIcon.vue";
import { addVariant, basketLine, pendingLine, pendingLineFor, shownCount, stepTo, switchOffer } from "../../kalio/kalio-basket";
import { t } from "../../kalio/i18n/kalio-i18n";

export default {
  name: "LyPdAdd",
  components: { RrIcon },
  props: {
    product: { type: Object, required: true },
    /** The page's chosen variant (null for a product without options). */
    variant: { type: Object, default: null },
    /** The product has options but none is chosen yet. */
    needsChoice: { type: Boolean, default: false },
    /** The seller's offer chosen in the buy box (a marketplace). */
    offer: { type: Object, default: null },
    /** "lg" in the buy box, "" in the phone bar. */
    size: { type: String, default: "" },
    /** The phone bar: no note, short words. */
    compact: { type: Boolean, default: false },
  },
  computed: {
    isFile() {
      return this.product?.type === "FILE";
    },
    line() {
      const p = this.product;
      if (!p) return null;
      if (this.variant) return basketLine(this, p, { id: this.variant.id }) || pendingLineFor(p, this.variant.id);
      if (this.needsChoice) return null;
      return basketLine(this, p) || pendingLine(p);
    },
    lineCount() {
      return shownCount(this.product, this.line);
    },
    /* the basket's line for this format belongs to another seller than the one chosen on the page */
    elsewhere() {
      const l = this.line;
      return !!(l && this.offer && l.vendor_product_id && l.vendor_product_id !== this.offer.id && this.lineCount > 0);
    },
    lineSeller() {
      const o = (this.product.vendor_products || []).find((x) => x.id === this.line?.vendor_product_id);
      return o?.vendor?.name || t("rr.pd.anotherSeller", "another seller");
    },
    offerSeller() {
      return this.offer?.vendor?.name || "";
    },
    q() {
      return this.elsewhere ? 0 : this.lineCount;
    },
    stock() {
      const n = this.offer ? this.offer.quantity : this.variant ? this.variant.quantity : this.product.quantity;
      return Number.isFinite(Number(n)) ? Number(n) : 0;
    },
    soldOut() {
      return !this.isFile && !(this.stock > 0);
    },
    full() {
      if (this.isFile) return this.q >= 1;
      return !this.soldOut && this.q >= this.stock;
    },
    fullWord() {
      return this.isFile ? t("rr.add.fileOnce", "A file is bought once") : t("rr.add.noMore", "No more in stock");
    },
    blockedWord() {
      if (this.needsChoice) return t("rr.pd.chooseFormat", "Choose a format");
      if (this.soldOut) return t("rr.stock.out", "Out of stock");
      return "";
    },
  },
  watch: {
    q(now, before) {
      if (before === 0 && now > 0 && this.hadFocus) this.$nextTick(() => this.$refs.plus?.focus({ preventScroll: true }));
    },
  },
  methods: {
    t,
    more(e) {
      if (this.blockedWord || this.full) return;
      this.hadFocus = !!e?.currentTarget && document.activeElement === e.currentTarget;
      if (!this.q || !this.line) return addVariant(this, this.product, this.variant, this.offer);
      stepTo(this, this.product, this.line, this.q + 1);
    },
    less() {
      if (this.q > 0 && this.line) stepTo(this, this.product, this.line, this.q - 1);
    },
    /* the shopper asked for it: the line moves to the chosen seller, keeping its count (never more than that seller has) */
    moveHere() {
      if (!this.elsewhere) return;
      const keep = this.isFile ? 1 : Math.min(this.lineCount, Math.max(this.stock, 1));
      const move = () => switchOffer(this, this.product, this.variant, this.offer);
      if (keep !== this.lineCount) stepTo(this, this.product, this.line, keep).then(move);
      else move();
    },
  },
};
</script>
