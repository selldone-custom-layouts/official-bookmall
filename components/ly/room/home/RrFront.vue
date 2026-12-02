<!--
  Regent: one seller's shopfront (the arcade on the home, the sellers' page): an arched window with up to three of
  the seller's own goods on the plate, the sign on the sill (the seller's icon, else its initials), the name, its own
  line, and "Visit the shop". The whole front is one link to the seller's page.
-->
<template>
  <router-link :to="vendorTo(vendor)" class="rr-front">
    <span class="rr-front-w">
      <span v-for="p in goods" :key="p.id" class="rr-front-g"><img :src="img(p)" :srcset="srcset(p)" alt="" loading="lazy" sizes="120px" @error="dropSrcset" /></span>
    </span>
    <span class="rr-front-sign">
      <img v-if="vendorIcon(vendor)" :src="vendorIcon(vendor)" alt="" loading="lazy" />
      <span v-else aria-hidden="true">{{ vendorInitials(vendor) }}</span>
    </span>
    <b class="rr-front-n"><bdi>{{ vendor.name }}</bdi></b>
    <span v-if="vendorLine(vendor)" class="rr-front-d"><bdi>{{ vendorLine(vendor) }}</bdi></span>
    <span class="rr-front-go">{{ t("rr.home.visit", "Visit the shop") }}<ly-icon name="arrow" /></span>
  </router-link>
</template>

<script>
import LyIcon from "../../LyIcon.vue";
import { t } from "../../../kalio/i18n/kalio-i18n";
import { productImage } from "../../ly";
import { dropSrcset, productSrcset } from "../../../kalio/kalio-catalog";
import { market, vendorIcon, vendorInitials, vendorLine, vendorTo } from "../rr-market";
import { regionState } from "../../../region-switcher/region";

export default {
  name: "RrFront",
  components: { LyIcon },
  props: { vendor: { type: Object, required: true } },
  data: () => ({ market, region: regionState }),
  computed: {
    goods() {
      return (this.market.shelves[this.vendor.id] || []).slice(0, 3);
    },
  },
  methods: {
    t(...a) {
      void this.region.language;
      return t(...a);
    },
    vendorTo,
    vendorIcon,
    vendorInitials,
    vendorLine,
    img(p) {
      return productImage(p, null);
    },
    srcset(p) {
      return productSrcset(p);
    },
    dropSrcset,
  },
};
</script>
