<!--
  Reading Room: the footer (bookmall-design/a/shell.js footerHTML()).

  A dark panel in the colour family with rounded top corners: the mark and the shop's live title with one line; link
  columns from the shop's own data (Shop: all books, deals and the formats it really has; the categories; the
  sellers, when it is a marketplace, and the publishers; Help: basket, orders, questions, contact, about and the
  journal when the shop has posts); the Theme row (the theme-switcher kit, only where the shop shows it); the
  copyright row with Terms, Privacy, the shop's social links, Selldone's cookie settings and credit.
  No newsletter form and no "sell here" call-out: the shop has no sign-up of either kind to send them to.
  The footer always renders.
-->
<template>
  <div :class="['ly', 'ly-ftrwrap', 'rr-ftwrap', { 'rr-above-tint': aboveTint }]">
    <footer class="ftr rr-ft">
      <div class="rr-wrap">
        <div :class="['rr-ft-cols', 'rr-ft-n' + cols]">
          <div class="rr-ft-brand">
            <div>
              <router-link :aria-label="t('ly.logo.homeOf', '{name}, home', { name: shopName })" :to="{ path: '/' }" class="rr-logo">
                <span aria-hidden="true" class="rr-logo-mark"><rr-icon name="mark" /></span><span class="rr-logo-word"><bdi>{{ shopName }}</bdi></span>
              </router-link>
              <p>{{ isMarket ? t("rr.ftr.line", "Find your next read. Sold by independent booksellers, delivered by them.") : t("rr.ftr.line1", "Find your next read.") }}</p>
            </div>
          </div>

          <nav :aria-label="t('ly.ftr.shop', 'Shop')" class="rr-ft-col">
            <h3>{{ t("ly.ftr.shop", "Shop") }}</h3>
            <ul>
              <li><router-link :to="shopTo">{{ t("rr.hdr.allBooks", "All books") }}</router-link></li>
              <li><router-link :to="dealsTo">{{ t("ly.hdr.deals", "Deals") }}</router-link></li>
              <li v-for="f in formats" :key="f.key"><router-link :to="f.to">{{ f.title }}</router-link></li>
              <li v-if="hasBrands && !isMarket"><router-link :to="{ name: 'RrBrands' }">{{ t("rr.hdr.publishers", "Publishers") }}</router-link></li>
            </ul>
          </nav>

          <nav v-if="cats.length" :aria-label="t('rr.hdr.categories', 'Categories')" class="rr-ft-col">
            <h3>{{ t("rr.hdr.categories", "Categories") }}</h3>
            <ul>
              <li v-for="c in cats.slice(0, 6)" :key="c.id">
                <router-link :to="catTo(c)"><bdi>{{ catTitle(c) }}</bdi></router-link>
              </li>
            </ul>
          </nav>

          <nav v-if="isMarket" :aria-label="t('rr.hdr.sellers', 'Sellers')" class="rr-ft-col">
            <h3>{{ t("rr.hdr.sellers", "Sellers") }}</h3>
            <ul>
              <li v-for="v in market.vendors.slice(0, 4)" :key="v.id">
                <router-link :to="vendorTo(v)"><bdi>{{ v.name }}</bdi></router-link>
              </li>
              <li><router-link :to="{ name: 'RrSellers' }">{{ t("rr.ftr.allSellers", "All sellers") }}</router-link></li>
              <li v-if="hasBrands"><router-link :to="{ name: 'RrBrands' }">{{ t("rr.hdr.publishers", "Publishers") }}</router-link></li>
            </ul>
          </nav>

          <nav :aria-label="t('rr.hdr.help', 'Help')" class="rr-ft-col">
            <h3>{{ t("rr.hdr.help", "Help") }}</h3>
            <ul>
              <li><router-link :to="basketTo">{{ t("rr.ftr.basket", "Your basket") }}</router-link></li>
              <li><router-link :to="{ name: r.HISTORY_ORDERS_PHYSICAL }">{{ t("rr.ftr.orders", "Orders") }}</router-link></li>
              <li v-if="hasFaq"><router-link :to="{ name: 'ShopFAQ' }">{{ t("rr.ftr.questions", "Questions") }}</router-link></li>
              <li><router-link :to="{ name: r.SHOP_CONTACT_US }">{{ t("rr.ftr.contact", "Contact us") }}</router-link></li>
              <li><router-link :to="{ name: r.SHOP_PROFILE_PAGE_ABOUT_US }">{{ t("rr.ftr.about", "About") }}</router-link></li>
              <li v-if="shell.hasPosts"><router-link :to="blogTo">{{ t("ly.hdr.journal", "Journal") }}</router-link></li>
            </ul>
          </nav>
        </div>

        <!-- The theme switcher (the owner, 10 November 2026: in the footer on every Layout), where the shop shows it. -->
        <div v-if="theme.enabled" class="dts-row rr-ft-theme">
          <div class="dts-in"><theme-switcher-row /></div>
        </div>

        <div class="ftr-bot rr-ft-base">
          <span>© {{ year }} <bdi>{{ shopName }}</bdi></span>
          <div class="fb-end">
            <nav :aria-label="t('rr.ftr.legal', 'Legal')">
              <router-link :to="{ name: r.SHOP_PROFILE_PAGE_TERMS }">{{ t("rr.ftr.terms", "Terms") }}</router-link>
              <router-link :to="{ name: r.SHOP_PROFILE_PAGE_PRIVACY }">{{ t("rr.ftr.privacy", "Privacy") }}</router-link>
            </nav>
            <s-storefront-social-buttons class="ly-social"></s-storefront-social-buttons>
            <s-footer-section-gdpr class="ly-gdpr"></s-footer-section-gdpr>
            <s-footer-section-selldone class="ly-made"></s-footer-section-selldone>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script>
import RrIcon from "../room/shell/RrIcon.vue";
import ThemeSwitcherRow from "../../theme-switcher/ThemeSwitcherRow.vue";
import { themeState } from "../../theme-switcher/theme-switcher";
import SStorefrontSocialButtons from "@selldone/components-vue/storefront/social/SStorefrontSocialButtons.vue";
import SFooterSectionGdpr from "@selldone/components-vue/storefront/footer/section/gdpr/SFooterSectionGdpr.vue";
import SFooterSectionSelldone from "@selldone/components-vue/storefront/footer/section/selldone/SFooterSectionSelldone.vue";
import { catTitle, catTo, loadDm, ly } from "../ly";
import { loadDepts, loadVendors, market, vendorTo } from "../room/rr-market";
import { catalogueRoute, dealsRoute } from "../../kalio/kalio-catalog";
import { journalRoute } from "../../kalio/pages/kalio-journal";
import { regionState } from "../../region-switcher/region";
import { brands } from "../room/rr";
import { t } from "../../kalio/i18n/kalio-i18n";
import { formatTo, loadPosts, shell, shopFormats } from "../room/shell/rr-shell";

export default {
  name: "LyFooter",
  components: { RrIcon, ThemeSwitcherRow, SStorefrontSocialButtons, SFooterSectionGdpr, SFooterSectionSelldone },
  data: () => ({ theme: themeState, ly, region: regionState, market, shell, aboveTint: false }),
  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    r() {
      return window.$storefront.routes;
    },
    shopName() {
      const n = this.shop?.title || "";
      return n.charAt(0).toUpperCase() + n.slice(1);
    },
    year() {
      return new Date().getFullYear();
    },
    /* the categories that hold books (rr-market.ts), else the shop's non-empty root categories */
    cats() {
      return this.market.deptsReady ? this.market.depts : this.ly.cats.filter((c) => !c.is_empty);
    },
    isMarket() {
      return this.market.vendors.length > 0;
    },
    hasBrands() {
      void this.ly.products.length;
      return brands().length > 0;
    },
    /* the file formats only (print is "All books" to a reader), and only those the shop has */
    formats() {
      void this.region.language;
      const title = { ebook: t("rr.hdr.ebooks", "Ebooks"), audio: t("rr.hdr.audiobooks", "Audiobooks") };
      return (this.ly.ready ? shopFormats() : []).filter((f) => f !== "print").map((f) => ({ key: f, title: title[f], to: formatTo(f) }));
    },
    cols() {
      return 2 + (this.cats.length ? 1 : 0) + (this.isMarket ? 1 : 0);
    },
    hasFaq() {
      return this.$router.hasRoute("ShopFAQ");
    },
    shopTo() {
      return catalogueRoute({ sort: "featured" });
    },
    dealsTo() {
      return dealsRoute();
    },
    blogTo() {
      return journalRoute();
    },
    basketTo() {
      return { name: this.r.BASKET_PAGE, params: { type: "PHYSICAL" } };
    },
  },
  watch: {
    "$route.fullPath"() {
      this.lookAbove();
    },
  },
  created() {
    loadDm();
    loadDepts();
    loadVendors();
    loadPosts();
  },
  mounted() {
    this.lookAbove();
  },
  beforeUnmount() {
    clearTimeout(this.aboveT1);
    clearTimeout(this.aboveT2);
  },
  methods: {
    t,
    catTitle,
    catTo,
    vendorTo,
    /* the corners of the footer show what is above it: the tint when the page ends on a tinted band (the mockup's
       --ft-above), else the page's ground */
    lookAbove() {
      const look = () => {
        let el = document.querySelector(".v-main");
        let tint = false;
        for (let i = 0; el && i < 8; i++) {
          if (el.classList?.contains("rr-band-tint") || el.getAttribute?.("data-ft-above") === "tint") {
            tint = true;
            break;
          }
          el = el.lastElementChild;
        }
        this.aboveTint = tint;
      };
      this.$nextTick(look);
      clearTimeout(this.aboveT1);
      clearTimeout(this.aboveT2);
      this.aboveT1 = setTimeout(look, 600);
      this.aboveT2 = setTimeout(look, 2500);
    },
  },
};
</script>
