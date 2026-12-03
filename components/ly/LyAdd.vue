<!--
  Reading Room: the basket control (bookmall-design/a/shell.js cta()): a full-width outlined pill "Add to basket"
  that fills on hover and becomes "− 1 in basket +" IN PLACE. Put it inside an element with the class rr-cta
  (rr-cta-sm / rr-cta-lg for the sizes); the card does.

  The count is the basket's own line (kalio-basket's queue through the shared buy mixin: a tap shows at once, the
  requests go out one at a time, quick taps are never lost), so every card of the same book shows the same count.
  The "+" stops at the stock. A book with options says "See options" and opens the options sheet (LyQuickView:
  format and seller, then add). Out of stock is a quiet line of text, never a button and never over the price or the
  cover. No toast: the control itself answers.

  fill (or the older alt): the filled pill (the compare page's heads).
-->
<template>
  <p v-if="soldOut && !q" class="rr-cta-none">{{ t("rr.stock.out", "Out of stock") }}</p>
  <button v-else-if="choose || pick" aria-controls="qv" aria-haspopup="dialog" class="rr-cta-btn" type="button" @click.prevent.stop="options($event)">
    {{ t("rr.add.options", "See options") }}<rr-icon :size="16" name="arrowRight" />
  </button>
  <button
    v-else-if="!q"
    :aria-label="t('rr.add.addAria', 'Add {name} to basket', { name: product.title })"
    :class="['rr-cta-btn', { 'rr-is-fill': fill || alt }]"
    type="button"
    @click.prevent.stop="add()"
  >
    <rr-icon :size="16" name="bag" /><span class="rr-lbl-long">{{ label || t("rr.add.add", "Add to basket") }}</span><span class="rr-lbl-short">{{ t("rr.add.short", "Add") }}</span>
  </button>
  <div v-else :aria-label="t('rr.add.qty', 'Quantity in basket')" class="rr-stepper" role="group" @click.stop>
    <button :aria-label="t('rr.add.less', 'Remove one')" type="button" @click.prevent.stop="step(-1)"><rr-icon :size="16" name="minus" /></button>
    <span aria-live="polite" class="rr-stepper-q"
      ><b>{{ q }}</b><span class="rr-stepper-l">{{ " " + t("rr.add.inBasket", "in basket") }}</span></span
    >
    <button ref="plus" :aria-label="t('rr.add.more', 'Add one')" :disabled="full" :title="full ? t('rr.add.noMore', 'No more in stock') : undefined" type="button" @click.prevent.stop="!full && step(1)">
      <rr-icon :size="16" name="plus" />
    </button>
  </div>
</template>

<script>
import BuyMixin from "../bakini/bakini-buy";
import RrIcon from "./room/shell/RrIcon.vue";
import { openQuick } from "./ly";
import { addVariant, quickAdd } from "../kalio/kalio-basket";
import { t } from "../kalio/i18n/kalio-i18n";

export default {
  name: "LyAdd",
  components: { RrIcon },
  mixins: [BuyMixin],
  props: {
    product: { type: Object, required: true },
    label: { type: String, default: "" },
    alt: { type: Boolean, default: false },
    fill: { type: Boolean, default: false },
    /* the seller whose page the card is on: the book is added from that seller's offer */
    vendorId: { type: [Number, String], default: null },
    /* always open the options sheet (a book that several sellers price, on one seller's page) */
    pick: { type: Boolean, default: false },
  },
  computed: {
    q() {
      return this.choose ? 0 : this.shown || 0;
    },
    /* a physical book stops at its stock; a file (an ebook, an audiobook) is bought once: Selldone keeps one */
    full() {
      if (this.product.type === "FILE") return this.q >= 1;
      if (this.soldOut) return true;
      const max = Number(this.variant ? this.variant.quantity : this.product.quantity);
      return Number.isFinite(max) && max > 0 && this.q >= max;
    },
  },
  watch: {
    /* The stepper replaced the button that had the focus: the focus moves to "+". */
    q(now, before) {
      if (before === 0 && now > 0 && this.hadFocus) this.$nextTick(() => this.$refs.plus?.focus({ preventScroll: true }));
    },
  },
  methods: {
    t,
    add() {
      this.hadFocus = this.$el?.contains?.(document.activeElement) || document.activeElement === this.$el;
      if (this.colours.length && this.variant) addVariant(this, this.product, this.variant);
      else quickAdd(this, this.product, () => openQuick(this.product, null), this.vendorId);
    },
    options(e) {
      openQuick(this.product, e?.currentTarget || null);
    },
  },
};
</script>
