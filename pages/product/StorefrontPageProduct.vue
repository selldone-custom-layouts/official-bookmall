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

<template xmlns:v-slot="http://www.w3.org/1999/XSL/Transform">
  <!--
    Reading Room: the product page (bookmall-design/a/product.html and product-digital.html): the breadcrumb (Home ›
    the category chain › the book); the gallery, the story column and the buy box that stays in view
    (LyProductOverview) with the book's sections beside it (LyProductTabs: about, pros and cons, reviews); then
    Selldone's own sections for the kinds of product that have them (offers, includes, a file product's files,
    membership, a product landing page); "Goes well with" (the product's own cross-sells) and "More from <seller>"
    (the chosen seller's other books, never this one). A row without books is not drawn.
  -->
  <div class="ly ly-pdp s--product rr-pdp">
    <slot name="header" :center="true"></slot>

    <section :aria-label="product ? product.title : t('rr.pd.aria', 'Book')" class="rr-pd-sec">
      <div class="rr-wrap">
        <nav :aria-label="t('rr.ls.crumbs', 'Breadcrumb')" class="rr-crumbs">
          <router-link :to="{ path: '/' }">{{ t("rr.ls.home", "Home") }}</router-link>
          <template v-for="(c, i) in crumbs" :key="i"
            ><span aria-hidden="true" class="rr-sep"><rr-icon :size="12" name="chevRight" /></span
            ><router-link v-if="c.to" :to="c.to"><bdi>{{ c.label }}</bdi></router-link
            ><span v-else aria-current="page"><bdi>{{ c.label }}</bdi></span></template
          >
        </nav>

        <ly-product-overview v-if="product" :key="product.id" can-buy show-cover @reviews="$refs.tabs?.open()" @seller="seller = $event">
          <ly-product-tabs ref="tabs" :product="product" />
        </ly-product-overview>
        <div v-else aria-hidden="true" class="rr-pd rr-pd-skel">
          <div class="rr-gal rr-is-solo"><div class="rr-gal-main"></div></div>
          <div class="rr-pd-story"><i class="-a"></i><i class="-b"></i><i class="-c"></i><i class="-d"></i></div>
          <div class="rr-buy-col"><div class="rr-panel rr-buy"><i class="-b"></i><i class="-c"></i><i class="-e"></i></div></div>
        </div>
      </div>
    </section>

    <template v-if="product">
      <div id="rr-files" class="rr-wrap rr-pd-sd">
        <s-product-offers class="s--product-section"></s-product-offers>
        <s-product-includes></s-product-includes>
        <s-product-files-list v-if="showFiles"></s-product-files-list>
        <s-product-subscription-membership></s-product-subscription-membership>
      </div>
      <!-- the merchant's own landing page for the product, kept on its own light ground (it is designed on white, so
           in dark mode it sits on a white island instead of losing its words) -->
      <div class="rr-landing"><s-product-landing></s-product-landing></div>

      <rr-pd-row :eyebrow="t('rr.pd.goesE', 'Picked to go with it')" :products="goes" :sub="goesNote" :title="t('rr.pd.goes', 'Goes well with')" tint />
      <rr-pd-row
        v-if="seller"
        :eyebrow="t('rr.pd.moreE', 'Same bookshop')"
        :more="t('rr.pd.visitShop', 'Visit the shop')"
        :products="moreFromSeller"
        :sub="sellerLine"
        :title="t('rr.pd.moreFrom', 'More from {name}', { name: seller.name })"
        :to="vendorTo(seller)"
      />
    </template>
  </div>
</template>

<script lang="ts">
import NotificationService from "@selldone/components-vue/plugins/notification/NotificationService.ts";
import RrIcon from "../../components/ly/room/shell/RrIcon.vue";
import RrPdRow from "../../components/ly/room/product/RrPdRow.vue";
import LyProductOverview from "../../components/ly/product/LyProductOverview.vue";
import LyProductTabs from "../../components/ly/product/LyProductTabs.vue";
import { categoryChain, sellerShelf } from "../../components/ly/product/pd";
import { vendorLine, vendorTo } from "../../components/ly/room/rr-market";
import { catTitle, catTo, ly, loadDm } from "../../components/ly/ly";
import { rememberViewed } from "../../components/bakini/bakini";
import { t } from "../../components/kalio/i18n/kalio-i18n";
import { GtagEcommerce } from "@selldone/components-vue/plugins/gtag/GtagEcommerce";
import SProductIncludes from "@selldone/components-vue/storefront/product/includes/SProductIncludes.vue";
import SProductFilesList from "@selldone/components-vue/storefront/product/file/list/SProductFilesList.vue";
import SProductSubscriptionMembership from "@selldone/components-vue/storefront/product/subscription/membership/SProductSubscriptionMembership.vue";
import SProductOffers from "@selldone/components-vue/storefront/product/offers/SProductOffers.vue";
import { computed } from "vue";
import SProductAdminButton from "@selldone/components-vue/storefront/product/admin/button/SProductAdminButton.vue";
import { XapiProductGetTypes } from "@selldone/sdk-storefront/product";
import SProductLanding from "@selldone/components-vue/storefront/product/landing/SProductLanding.vue";
import CurrencyMixin from "@selldone/components-vue/mixin/currency/CurrencyMixin.ts";
import { StorefrontSeo } from "../../helpers/StorefrontSeo";

export default {
  name: "StorefrontPageProduct",
  mixins: [CurrencyMixin],

  inject: ["$shop"],
  props: {},
  components: {
    RrIcon,
    RrPdRow,
    LyProductOverview,
    LyProductTabs,
    SProductLanding,
    SProductAdminButton,
    SProductOffers,
    SProductSubscriptionMembership,
    SProductFilesList,
    SProductIncludes,
  },

  /* The product and the chosen variant, for Selldone's sections. */
  provide() {
    return {
      $product: computed(() => this.product),
      $variant: computed(() => this.current_variant),
    };
  },

  data: function () {
    return {
      product: null,
      busy: false,
      ly,
      /* the seller chosen in the buy box (LyProductOverview tells the page) and that seller's other books */
      seller: null,
      shelf: [],
    };
  },

  computed: {
    current_variant() {
      return this.$store.getters.getCurrentSelectedVariant;
    },
    /* the breadcrumb: the category chain (root first), then the book */
    crumbs() {
      const out = [];
      if (!this.product) return out;
      void this.ly.cats.length;
      for (const c of categoryChain(this.product)) out.push({ to: catTo(c), label: catTitle(c) });
      out.push({ label: this.product.title });
      return out;
    },
    /* "Goes well with": the product's own cross-sells (Selldone), in the shop's order; the catalogue's richer record
       when it has one; never this book, never one twice */
    goes() {
      if (!this.product) return [];
      const rich = new Map(this.ly.products.map((p) => [p.id, p]));
      const seen = new Set([this.product.id]);
      const out = [];
      for (const x of this.product.cross_sells || []) {
        const q = x?.target;
        if (!q || !q.id || seen.has(q.id) || !q.icon) continue;
        seen.add(q.id);
        out.push(rich.get(q.id) || q);
      }
      return out;
    },
    /* the merchant's own line for the cross-sells, when they all share one */
    goesNote() {
      const notes = [...new Set((this.product?.cross_sells || []).map((x) => String(x?.message || "").trim()).filter(Boolean))];
      return notes.length === 1 ? notes[0] : "";
    },
    /* the chosen seller's other books: never the book on the page */
    moreFromSeller() {
      if (!this.product || !this.seller) return [];
      const rich = new Map(this.ly.products.map((p) => [p.id, p]));
      return this.shelf.filter((p) => p.id !== this.product.id).map((p) => rich.get(p.id) || p).slice(0, 12);
    },
    sellerLine() {
      return vendorLine(this.seller);
    },
    /* Selldone's files list only where it does something: a sample to download, or the files of a book already
       bought (the page itself says what kind of file it is) */
    showFiles() {
      const p = this.product;
      return !!p && p.type === "FILE" && (!!p.buy_file || (p.files || []).some((f) => f && f.sample));
    },
  },

  watch: {
    $route() {
      this.getProduct();
    },
    "seller.id": {
      handler(id) {
        this.shelf = [];
        if (!id) return;
        sellerShelf(id).then((list) => {
          if (this.seller?.id === id) this.shelf = list;
        });
      },
    },
    "product.id"() {
      this.seller = null;
    },
  },

  created() {
    loadDm();
    this.getProduct();
  },

  methods: {
    t,
    vendorTo,

    getProduct() {
      const seoNavigation = StorefrontSeo.captureNavigation();
      const handleSuccessResponse = ({ product }: XapiProductGetTypes.IResponse) => {
        this.product = product;
        rememberViewed(product.id);

        GtagEcommerce.MeasuringViewsOfProductDetails(this.$shop, product, this.GetUserSelectedCurrency().code, "product-page");

        // Reject initial-load and superseded responses, including SDK cache callbacks.
        StorefrontSeo.updateProduct(product, this.$shop, seoNavigation, this.GetUserSelectedCurrency().code);
      };

      if (window.PRE_LOADED_DATA?.PRODUCT_PACK) {
        console.log("⚡ Turbo load product.");
        handleSuccessResponse(window.PRE_LOADED_DATA.PRODUCT_PACK);
        window.PRE_LOADED_DATA = null; // Clear!
      } else {
        this.busy = true;
      }

      window.$storefront.products
        .optimize(60)
        .get(this.getId(this.$route.params.product_id), {
          "augmented-categories": 3, // Return 3 categories in the parent folder of current category
          "augmented-cross-sells": true, // Return max 3 cross-selling items
        })
        .cache(handleSuccessResponse)
        .then(handleSuccessResponse)
        .catch((e) => {
          NotificationService.showLaravelError(e);
        })
        .finally(() => {
          this.busy = false;
        });
    },
  },
};
</script>

<style lang="scss" scoped></style>
