<!--
  Reading Room: a price as the card writes it (the mockup's priceHTML): the price now, the struck price before and
  "Save $x", all from priceView (Selldone's own discount rules, the visitor's currency). "From" when the book has
  more than one option. Never its own arithmetic.
-->
<template>
  <span class="rr-price-line"
    ><span v-if="from" class="rr-price-from">{{ t("rr.card.from", "From") }}</span
    ><span class="rr-price">{{ money(pv.now) }}</span
    ><s v-if="pv.was" class="rr-price-was">{{ money(pv.was) }}</s></span
  ><span v-if="pv.save > 0" class="rr-price-save">{{ t("rr.card.saveAmt", "Save {amount}", { amount: money(pv.save) }) }}</span>
</template>

<script>
import { money, priceView } from "../../ly";
import { currentCurrency } from "../../../region-switcher/region";
import { t } from "../../../kalio/i18n/kalio-i18n";

export default {
  name: "RrPrice",
  props: { product: { type: Object, required: true } },
  computed: {
    pv() {
      void currentCurrency();
      return priceView(this.$store.getters.getShop, this.product);
    },
    from() {
      return (this.product.product_variants || []).length > 1;
    },
  },
  methods: { t, money },
};
</script>
