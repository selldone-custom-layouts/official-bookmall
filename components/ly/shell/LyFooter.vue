<!--
  Regent: the superstore footer (design depot.js footer()):

  - the service band on the brand colour: every delivery way the shop runs (its icon, name and line, from the shop's
    own settings; pickup only with a pickup point) and cash on delivery when the shop takes it;
  - the family-dark body: the glyph and the wordmark with one line about the shop, then Shop (all tools, deals,
    brands, compare, tool kits when the products' own spec has kits), Departments (the first six), Help (delivery and
    returns, the pickup point, track order, help and FAQ, contact) and Company (about, the journal, terms, privacy);
  - the Theme band (the owner's rule of 10 November 2026: palettes, a custom colour and Light / Dark, only in the
    footer, only on the Layout's showcase shop);
  - the legal row: the copyright, the shop's social links, Selldone's cookie settings and the "made with" credit.
-->
<template>
  <div class="ly ly-ftrwrap">
    <footer class="ftr rr-foot">
      <div v-if="ways.length || cod" class="rr-foot-svc">
        <div class="wrap rr-svc">
          <div v-for="w in svcWays" :key="w.id">
            <ly-icon :name="wayIcon(w.type)" /><span><b><bdi>{{ w.title }}</bdi></b><small>{{ note(w) }}</small></span>
          </div>
          <div v-if="cod">
            <ly-icon name="cash" /><span><b>{{ t("ly.pay.cod", "Cash on delivery") }}</b><small>{{ codLine }}</small></span>
          </div>
          <router-link v-if="ways.length > svcWays.length" :to="{ name: 'RrDelivery' }" class="rr-svc-all"
            ><ly-icon name="truck" /><span><b>{{ t("rr.ftr.allWays", "Every delivery way") }}</b></span></router-link
          >
        </div>
      </div>

      <div class="wrap rr-foot-in">
        <div class="rr-foot-brand">
          <router-link :to="{ path: '/' }" class="rr-logo"><span aria-hidden="true" class="rr-mark"><ly-icon name="store" /></span><span class="ftr-wm"><bdi>{{ shopName }}</bdi></span></router-link>
          <p>{{ t("rr.ftr.line", "Independent sellers in every department, one cart and one checkout. Compare the sellers' prices, then choose how it reaches you.") }}</p>
        </div>
        <nav :aria-label="t('ly.ftr.shop', 'Shop')" class="ftr-col">
          <h3>{{ t("ly.ftr.shop", "Shop") }}</h3>
          <ul class="ftr-l">
            <li><router-link :to="shopTo">{{ t("rr.ftr.allTools", "Shop everything") }}</router-link></li>
            <li><router-link :to="dealsTo">{{ t("ly.hdr.deals", "Deals") }}</router-link></li>
            <li v-if="hasBrands"><router-link :to="{ name: 'RrBrands' }">{{ t("rr.hdr.brands", "Brands") }}</router-link></li>
            <li><router-link :to="{ name: r.COMPARISON_PAGE }">{{ t("rr.ftr.compare", "Compare") }}</router-link></li>
            <li v-if="hasKits"><router-link :to="kitsTo">{{ t("rr.ftr.kits", "Kits") }}</router-link></li>
          </ul>
        </nav>
        <nav v-if="cats.length" :aria-label="t('rr.hdr.departments', 'Departments')" class="ftr-col">
          <h3>{{ t("rr.hdr.departments", "Departments") }}</h3>
          <ul class="ftr-l">
            <li v-for="c in cats.slice(0, 6)" :key="c.id">
              <router-link :to="catTo(c)"><bdi>{{ catTitle(c) }}</bdi></router-link>
            </li>
          </ul>
        </nav>
        <nav :aria-label="t('rr.hdr.help', 'Help')" class="ftr-col">
          <h3>{{ t("rr.hdr.help", "Help") }}</h3>
          <ul class="ftr-l">
            <li><router-link :to="{ name: 'RrDelivery' }">{{ t("rr.hdr.delivery", "Delivery and returns") }}</router-link></li>
            <li v-if="point"><router-link :to="{ name: 'RrPickup' }">{{ t("rr.hdr.pickupPoint", "Pickup point") }}</router-link></li>
            <li><router-link :to="{ name: r.HISTORY_ORDERS_PHYSICAL }">{{ t("rr.hdr.track", "Track order") }}</router-link></li>
            <li><router-link :to="faqTo">{{ t("rr.hdr.faq", "Help and FAQ") }}</router-link></li>
            <li><router-link :to="{ name: r.SHOP_CONTACT_US }">{{ t("rr.ftr.contact", "Contact us") }}</router-link></li>
          </ul>
        </nav>
        <nav :aria-label="t('rr.ftr.company', 'Company')" class="ftr-col">
          <h3>{{ t("rr.ftr.company", "Company") }}</h3>
          <ul class="ftr-l">
            <li><router-link :to="{ name: r.SHOP_PROFILE_PAGE_ABOUT_US }">{{ t("rr.ftr.about", "About us") }}</router-link></li>
            <li><router-link :to="blogTo">{{ t("rr.ftr.journal", "The journal") }}</router-link></li>
            <li><router-link :to="{ name: r.SHOP_PROFILE_PAGE_TERMS }">{{ t("rr.ftr.terms", "Terms of service") }}</router-link></li>
            <li><router-link :to="{ name: r.SHOP_PROFILE_PAGE_PRIVACY }">{{ t("rr.ftr.privacy", "Privacy policy") }}</router-link></li>
          </ul>
        </nav>
      </div>

      <!-- The theme switcher (the owner, 10 November 2026: in the footer on every Layout), only on the showcase shop. -->
      <div v-if="theme.enabled" class="dts-row">
        <div class="wrap dts-in"><theme-switcher-row /></div>
      </div>

      <div class="ftr-bot">
        <div class="wrap fb-in">
          <span>© {{ year }} <bdi>{{ shopName }}</bdi></span>
          <div class="fb-end">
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
import LyIcon from "../LyIcon.vue";
import ThemeSwitcherRow from "../../theme-switcher/ThemeSwitcherRow.vue";
import { themeState } from "../../theme-switcher/theme-switcher";
import SStorefrontSocialButtons from "@selldone/components-vue/storefront/social/SStorefrontSocialButtons.vue";
import SFooterSectionGdpr from "@selldone/components-vue/storefront/footer/section/gdpr/SFooterSectionGdpr.vue";
import SFooterSectionSelldone from "@selldone/components-vue/storefront/footer/section/selldone/SFooterSectionSelldone.vue";
import { catTitle, catTo, deliveryWays, loadDm, ly, shopFacts, wayIconOf } from "../ly";
import { loadDepts, market } from "../room/rr-market";
import { catalogueRoute, dealsRoute } from "../../kalio/kalio-catalog";
import { journalRoute } from "../../kalio/pages/kalio-journal";
import { currencies, regionState } from "../../region-switcher/region";
import { brands, firstPickupPoint, kitOf, wayNote } from "../room/rr";
import { t } from "../../kalio/i18n/kalio-i18n";

export default {
  name: "LyFooter",
  components: { LyIcon, ThemeSwitcherRow, SStorefrontSocialButtons, SFooterSectionGdpr, SFooterSectionSelldone },
  data: () => ({ theme: themeState, ly, region: regionState, market }),
  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    r() {
      return window.$storefront.routes;
    },
    facts() {
      return shopFacts(this.shop);
    },
    /* the band shows a few ways, one of each kind (door, courier, post, pickup), the rest on the delivery page */
    svcWays() {
      const seen = new Set();
      return this.ways.filter((w) => { const k = (w.pickup ? "p" : "") + this.wayIcon(w.type); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 3);
    },
    ways() {
      return deliveryWays(this.shop);
    },
    cod() {
      const f = this.facts;
      return !!(f.gateway?.cod || (f.gateways || []).some((g) => g.cod) || this.ways.some((w) => w.cod));
    },
    codLine() {
      void this.region.language;
      const n = currencies().length;
      return n > 1 ? t("rr.ftr.codN", "In {n} currencies", { n }) : t("rr.ftr.cod1", "Pay when your order arrives");
    },
    point() {
      return firstPickupPoint(this.shop);
    },
    shopName() {
      const n = this.shop?.title || "";
      return n.charAt(0).toUpperCase() + n.slice(1);
    },
    year() {
      return new Date().getFullYear();
    },
    /* the departments that hold goods (rr-market.ts), else the shop's non-empty root categories */
    cats() {
      return this.market.deptsReady ? this.market.depts : this.ly.cats.filter((c) => !c.is_empty);
    },
    hasBrands() {
      return brands().length > 0;
    },
    hasKits() {
      return this.ly.products.some((p) => kitOf(p)?.kind === "kit");
    },
    shopTo() {
      return catalogueRoute({ sort: "featured" });
    },
    dealsTo() {
      return dealsRoute();
    },
    kitsTo() {
      return catalogueRoute({ kit: "kit" });
    },
    blogTo() {
      return journalRoute();
    },
    faqTo() {
      return this.$router.hasRoute("ShopFAQ") ? { name: "ShopFAQ" } : { name: this.r.SHOP_CONTACT_US };
    },
  },
  created() {
    loadDm();
    loadDepts();
  },
  methods: {
    t,
    catTitle,
    catTo,
    wayIcon: wayIconOf,
    note(w) {
      void this.region.language;
      return wayNote(w, t);
    },
  },
};
</script>
