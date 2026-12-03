<!--
  - Copyright (c) 2023. Selldone® Business OS™
  -
  - Author: M.Pajuhaan
  - Web: https://selldone.com
  - ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  -
  - All rights reserved. In the weave of time, where traditions and innovations intermingle, this content was crafted.
  - From the essence of thought, through the corridors of creativity, each word, and sentiment has been molded.
  - Not just to exist, but to inspire. Like an artist's stroke or a sculptor's chisel, every nuance is deliberate.
  - Our journey is not just about reaching a destination, but about creating a masterpiece.
  - Tread carefully, for you're treading on dreams.
  -->
<!--
  The shop page: the bare page is the home (LyHome); a
  collection, a search, the deals and every pastry are the listing
  (LyListing). The page keeps Selldone's search-engine data for the listing
  (StorefrontSeo) and never starts on Selldone's Insta view.
-->
<template>
  <div :style="hold ? { minHeight: hold + 'px' } : null" class="nx-shop-page ly-shop-page">
    <slot name="header" :center="true"></slot>
    <ly-home v-if="show_home" />
    <ly-listing
      v-else
      :key="listing_key"
      :category-name="category_name"
      :deals="deals_page"
      :initial-sort="String($route.query.sort || '')"
      :search="search_query"
      @fetched="updateProductsSeo"
      @ready="hold = 0"
    />
  </div>
</template>

<script lang="ts">
import LyHome from "../../components/ly/home/LyHome.vue";
import LyListing from "../../components/ly/shop/LyListing.vue";
import { StorefrontSeo } from "../../helpers/StorefrontSeo";

/* The query keys that ask for the listing. Anything else in the address
   (utm_*, fbclid, gclid, a cache-buster…) keeps the home. */
const LISTING_KEYS = ["search", "filter", "sort", "dir", "page", "offset", "vendor_id", "tags", "tag", "format", "brand", "instock", "price", "kit", "f"];
/* The keys that make another listing (the list is drawn again for each: LyListing's :key). */
const KEYED = ["brand", "tag", "tags", "format", "vendor_id", "sort", "instock", "filter"];

function filterOf(query: any): any {
  try {
    return query?.filter ? JSON.parse(query.filter) : null;
  } catch {
    return null;
  }
}

export default {
  name: "StorefrontPageProducts",
  components: { LyHome, LyListing },
  inject: ["$shop"],

  data: () => ({
    seoNavigation: StorefrontSeo.captureNavigation(),
    /* the page's height while one listing gives way to the next (another publisher, another format): the page
       keeps its length, so the reader stays where they were */
    hold: 0,
  }),

  computed: {
    shop_theme() {
      return this.getShop()?.theme;
    },
    vendor_id() {
      return this.$route.params?.vendor_id || this.$route.query?.vendor_id || null;
    },
    category_name() {
      return this.$route.params?.category_name || null;
    },
    search_query() {
      return String(this.$route.query?.search || "").trim();
    },
    deals_page() {
      return !!filterOf(this.$route.query)?.only_has_discount && !this.search_query && !this.category_name;
    },
    listing_key() {
      const q = this.$route.query || {};
      return ["ls", this.category_name || "", this.search_query, this.deals_page ? 1 : 0, this.$route.params?.vendor_id || "", ...KEYED.map((k) => String(q[k] || ""))].join("|");
    },
    show_home() {
      return (
        String(this.$route.name || "").startsWith(window.$storefront.routes.SHOP_PAGE) &&
        !this.vendor_id &&
        !Object.keys(this.$route.query || {}).some((k) => LISTING_KEYS.includes(k))
      );
    },
  },

  watch: {
    /* Selldone's Insta view (a photo wall without names or buttons) is never the starting view. */
    shop_theme: {
      handler(theme) {
        if (!theme) return;
        for (const device of ["mobile", "tablet", "pc"]) if (theme[device] === "insta") theme[device] = "normal";
      },
      immediate: true,
    },
    "$route.fullPath"() {
      this.seoNavigation = StorefrontSeo.captureNavigation();
    },
    /* runs before the new listing is drawn (a watcher's default timing) */
    listing_key() {
      if (this.show_home || !this.$el?.offsetHeight) return;
      this.hold = this.$el.offsetHeight;
      clearTimeout(this.holdTimer);
      this.holdTimer = setTimeout(() => (this.hold = 0), 8000);
    },
  },

  created() {
    this.setPageTitle();
  },

  methods: {
    updateProductsSeo(data) {
      StorefrontSeo.updateProducts(data, this.getShop(), this.seoNavigation);
    },
  },
};
</script>
