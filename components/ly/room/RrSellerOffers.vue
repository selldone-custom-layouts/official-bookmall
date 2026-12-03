<!--
  Reading Room: who sells this book, in the buy box (bookmall-design/a/product.html renderBuy(), ".so" rows).

  Every seller's offer for the chosen format as a selectable row: the seller's logo (else initials), its name, its own
  stock ("N in stock" / "Out of stock"), its price, the struck price and the saving as text. The sellers with stock
  come first, then the cheapest. The chosen row is ringed and tinted; picking a row only changes the page's choice
  (the price, the saving, the stock and the Add control follow): what is already in the basket is never moved here.
  A book sold by one seller shows that one row, not a chooser. No counts of sellers anywhere.

  The offers and the price maths are Selldone's (SSmartSelectVendor; the same numbers the basket bills).
-->
<template>
  <section :aria-labelledby="headingId" class="rr-so-box">
    <h2 :id="headingId" class="rr-buy-h">{{ many ? t("rr.pd.chooseSeller", "Choose a seller") : t("rr.pd.soldBy", "Sold by") }}</h2>
    <div v-if="many" :aria-labelledby="headingId" class="rr-so-list" role="radiogroup">
      <button
        v-for="row in rows"
        :key="row.offer.id"
        :aria-checked="row.offer.id === chosenId ? 'true' : 'false'"
        :class="['rr-so', { 'rr-is-out': row.out }]"
        :data-offer="row.offer.id"
        role="radio"
        type="button"
        @click="pick(row.offer)"
      >
        <span :class="['rr-seller-logo', { 'rr-is-loaded': loaded[row.offer.id] }]" aria-hidden="true"
          >{{ vendorInitials(row.offer.vendor) }}<img v-if="vendorIcon(row.offer.vendor)" :src="vendorIcon(row.offer.vendor)" alt="" height="38" width="38" @error="$event.target.remove()" @load="loaded[row.offer.id] = true"
        /></span>
        <span class="rr-so-name"
          ><b><bdi>{{ row.name }}</bdi></b
          ><small>{{ row.stockWord }}</small></span
        >
        <span class="rr-so-price"
          ><span class="rr-so-now"><s v-if="row.pv.was" class="money">{{ money(row.pv.was) }}</s><b class="money">{{ money(row.pv.now) }}</b></span
          ><em v-if="row.pv.save > 0">{{ t("rr.pd.saveAmount", "Save {amount}", { amount: money(row.pv.save) }) }}</em
          ><em v-else class="rr-so-none">{{ t("rr.pd.noDiscount", "No discount") }}</em></span
        >
      </button>
    </div>
    <div v-else-if="rows.length" class="rr-so-list">
      <div :class="['rr-so', 'rr-is-one', { 'rr-is-out': rows[0].out }]" :data-offer="rows[0].offer.id">
        <span :class="['rr-seller-logo', { 'rr-is-loaded': loaded[rows[0].offer.id] }]" aria-hidden="true"
          >{{ vendorInitials(rows[0].offer.vendor) }}<img v-if="vendorIcon(rows[0].offer.vendor)" :src="vendorIcon(rows[0].offer.vendor)" alt="" height="38" width="38" @error="$event.target.remove()" @load="loaded[rows[0].offer.id] = true"
        /></span>
        <span class="rr-so-name"
          ><b><bdi>{{ rows[0].name }}</bdi></b
          ><small>{{ rows[0].stockWord }}</small></span
        >
        <span class="rr-so-price"
          ><span class="rr-so-now"><s v-if="rows[0].pv.was" class="money">{{ money(rows[0].pv.was) }}</s><b class="money">{{ money(rows[0].pv.now) }}</b></span
          ><em v-if="rows[0].pv.save > 0">{{ t("rr.pd.saveAmount", "Save {amount}", { amount: money(rows[0].pv.save) }) }}</em></span
        >
      </div>
    </div>
  </section>
</template>

<script>
import SSmartSelectVendor from "@selldone/components-vue/storefront/vendor/selector/SSmartSelectVendor.vue";
import { money, priceView } from "../ly";
import { sortOffers } from "../product/pd";
import { t } from "../../kalio/i18n/kalio-i18n";
import { regionState } from "../../region-switcher/region";
import { vendorIcon, vendorInitials } from "./rr-market";

let n = 0;
export default {
  name: "RrSellerOffers",
  extends: SSmartSelectVendor,
  props: {
    /** A file product: its stock is not a count of copies, so no "N in stock" line. */
    digital: { type: Boolean, default: false },
  },
  data() {
    return { headingId: "rr-so-h-" + ++n, region: regionState, loaded: {} };
  },
  computed: {
    /* every enabled offer of the chosen format: in stock first, then the cheapest */
    rows() {
      void this.region.currency;
      void this.region.language;
      return sortOffers(this.vendorProducts || []).map((offer) => {
        const q = Number(offer.quantity) || 0;
        const out = !this.digital && q <= 0;
        return {
          offer,
          out,
          name: offer.vendor ? offer.vendor.name : "",
          pv: priceView(this.getShop(), offer, null),
          stockWord: this.digital ? t("rr.pd.fileDownload", "File download") : out ? t("rr.stock.out", "Out of stock") : t("rr.stock.n", "{n} in stock", { n: q }),
        };
      });
    },
    many() {
      return this.rows.length > 1;
    },
    chosenId() {
      return this.rows.some((r) => r.offer.id === this.modelValue) ? this.modelValue : this.rows[0]?.offer.id;
    },
  },
  methods: {
    t(...a) {
      void this.region.language;
      return t(...a);
    },
    money(v) {
      void this.region.currency;
      return money(v);
    },
    vendorIcon(v) {
      return vendorIcon(v);
    },
    vendorInitials,
    /* a click picks that seller for the page; the basket is untouched (LyPdAdd asks before a line changes seller) */
    pick(offer) {
      if (this.disabled || offer.id === this.modelValue) return;
      this.$emit("update:modelValue", offer.id);
      this.$emit("change", offer.id);
    },
  },
};
</script>
