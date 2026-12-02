<!--
  Regent: who sells this product, in the buy box. Every seller's offer for the chosen variant as a radio card: the
  seller's sign (icon, else initials), its name, its stock, its price in the shopper's currency; the chosen offer is
  the one the cart line comes from (Selldone's own rule, SSmartSelectVendor). Under the list, a link to the chosen
  seller's shopfront. One seller: "Sold by" with that seller alone.
-->
<template>
  <section :aria-labelledby="headingId" class="rr-offers">
    <h3 :id="headingId" class="rr-buy-h">
      {{ items_show.length > 1 ? t("rr.pd.sellersOffer", "Sellers offering this") : t("rr.pd.soldBy", "Sold by") }}
    </h3>
    <div :aria-labelledby="headingId" class="rr-offers-l" role="radiogroup">
      <div
        v-for="offer in items_show"
        :key="offer.id"
        :aria-checked="offer.id === modelValue ? 'true' : 'false'"
        :class="['rr-offer', { on: offer.id === modelValue, off: disabled }]"
        :tabindex="offer.id === modelValue || (!modelValue && offer === items_show[0]) ? 0 : -1"
        role="radio"
        @click="pick(offer)"
        @keydown.enter.prevent="pick(offer)"
        @keydown.space.prevent="pick(offer)"
      >
        <span aria-hidden="true" class="rr-offer-sign">
          <img v-if="offer.vendor && vendorIcon(offer.vendor)" :src="vendorIcon(offer.vendor)" alt="" />
          <span v-else>{{ vendorInitials(offer.vendor) }}</span>
        </span>
        <span class="rr-offer-n">
          <b><bdi>{{ offer.vendor ? offer.vendor.name : "" }}</bdi></b>
          <small>{{ offer.quantity > 0 ? (offer.quantity <= 5 ? t("rr.stock.low", "Only {n} left", { n: offer.quantity }) : t("rr.stock.in", "In stock")) : t("rr.stock.out", "Out of stock") }}</small>
        </span>
        <span class="rr-offer-p money">{{ money(calcVendorPrice(offer)) }}</span>
      </div>
    </div>
    <router-link v-if="chosen && chosen.vendor" :to="vendorTo(chosen.vendor)" class="rr-offers-go"
      >{{ t("rr.pd.visitSeller", "Visit {name}'s shop", { name: chosen.vendor.name }) }}<ly-icon name="arrow"
    /></router-link>
  </section>
</template>

<script>
import SSmartSelectVendor from "@selldone/components-vue/storefront/vendor/selector/SSmartSelectVendor.vue";
import LyIcon from "../LyIcon.vue";
import { money } from "../ly";
import { t } from "../../kalio/i18n/kalio-i18n";
import { regionState } from "../../region-switcher/region";
import { vendorIcon, vendorInitials, vendorTo } from "./rr-market";

let n = 0;
export default {
  name: "RrSellerOffers",
  extends: SSmartSelectVendor,
  components: { LyIcon },
  data() {
    return { headingId: "rr-offers-" + ++n, region: regionState };
  },
  computed: {
    chosen() {
      return this.items_show.find((o) => o.id === this.modelValue) || this.items_show[0] || null;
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
    vendorIcon,
    vendorInitials,
    vendorTo,
    /* a click always picks that seller (SSmartSelectVendor's force-show-all events) */
    pick(offer) {
      if (this.disabled) return;
      this.$emit("update:modelValue", offer.id);
      this.$emit("change", offer.id);
    },
  },
};
</script>
