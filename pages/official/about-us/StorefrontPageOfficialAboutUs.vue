<!--
  Reading Room: About (bookmall-design/a/about.html): the breadcrumb; the intro (About <shop>, the headline, the
  words, two buttons) beside the skin's "story" photo; "How it works" (one basket, many shelves: three steps); "Who
  you buy from" (the shop's live sellers, each with their own line when they have written one); "What we care
  about" (four promises); and the closing panel.

  The intro's words are the shop's own About page (Selldone dashboard › Shop › Profile) when it has written one,
  shown in .rr-prose. Until then sample copy for a marketplace of booksellers under the "Sample text" tag; the
  promises (sample copy too) show only then. Never invented history, awards, names or counts. The sellers are
  read live and the section hides without any.
-->
<template>
  <div class="ly rr-rd rr-abp">
    <section :aria-label="t('rr.read.aboutT', 'About {shop}', { shop: name })" class="rr-sec rr-rd-top">
      <div class="rr-wrap">
        <rd-crumbs :items="[{ label: t('rr.read.about', 'About') }]" />
        <div class="rr-ab-intro">
          <div>
            <p class="rr-eyebrow">{{ t("rr.read.aboutT", "About {shop}", { shop: name }) }}</p>
            <template v-if="own">
              <h1>{{ t("rr.read.aboutT", "About {shop}", { shop: name }) }}</h1>
              <div class="rr-prose" data-shop-text v-html="ownHtml"></div>
            </template>
            <template v-else>
              <h1>{{ t("rr.read.aboutH1", "A bookshop made of") }} <em>{{ t("rr.read.aboutH2", "bookshops") }}</em>.</h1>
              <p class="rr-lead">{{ t("rr.read.aboutLead", "{shop} brings independent booksellers together in one place. Each one chooses their own books, sets their own prices and sends their own parcels. You get one basket and one checkout.", { shop: name }) }}</p>
              <span v-if="loaded" class="rr-tag">{{ t("rr.read.sample", "Sample text") }}</span>
            </template>
            <div class="rr-ab-acts">
              <router-link :to="{ name: 'RrSellers' }" class="rr-btn rr-btn-primary rr-btn-lg">{{ t("rr.read.meetSellers", "Meet the sellers") }}<rr-icon name="arrowRight" :size="18" /></router-link>
              <router-link :to="shopTo" class="rr-btn rr-btn-quiet rr-btn-lg">{{ t("rr.read.browseBooks", "Browse books") }}</router-link>
            </div>
          </div>
          <figure class="rr-ab-pic">
            <span class="rr-scene"><img v-if="photo" :alt="t('rr.read.aboutAlt', 'A bookseller wrapping an order at a wooden table in a small shop')" :src="photo" decoding="async" /></span>
            <figcaption>{{ t("rr.read.aboutCap", "Every order is packed by its seller") }}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section aria-labelledby="ab-how" class="rr-sec">
      <div class="rr-wrap">
        <div class="rr-sec-head">
          <div>
            <p class="rr-eyebrow">{{ t("rr.read.howE", "How it works") }}</p>
            <h2 id="ab-how" class="rr-sec-title">{{ t("rr.read.howH", "One basket, many shelves") }}</h2>
            <p class="rr-sec-sub">{{ t("rr.read.howP", "Shopping here feels like one shop. Behind it, each order is split by seller.") }}</p>
          </div>
        </div>
        <ol class="rr-ab-how">
          <li v-for="(s, i) in steps" :key="i">
            <span class="rr-ab-n">{{ i + 1 }}</span><rr-icon :name="s.icon" :size="22" />
            <h3>{{ s.title }}</h3>
            <p>{{ s.text }}</p>
          </li>
        </ol>
      </div>
    </section>

    <section v-if="sellers.length" aria-labelledby="ab-sell" class="rr-sec rr-band-tint">
      <div class="rr-wrap">
        <div class="rr-sec-head">
          <div>
            <p class="rr-eyebrow">{{ t("rr.read.sellE", "The booksellers") }}</p>
            <h2 id="ab-sell" class="rr-sec-title">{{ t("rr.read.sellH", "Who you buy from") }}</h2>
          </div>
          <div class="rr-sec-tools">
            <router-link :to="{ name: 'RrSellers' }" class="rr-link-arrow">{{ t("rr.read.allSellers", "All sellers") }}<rr-icon name="arrowRight" :size="16" /></router-link>
          </div>
        </div>
        <div class="rr-ab-sellers">
          <article v-for="v in sellers" :key="v.id" class="rr-ab-sel">
            <span class="rr-ab-logo">{{ initials(v) }}<img v-if="icon(v)" :src="icon(v)" alt="" height="96" loading="lazy" width="96" @error="drop" /></span>
            <div>
              <h3>
                <router-link :to="vendorTo(v)"><bdi>{{ v.name }}</bdi></router-link>
              </h3>
              <p v-if="line(v)" class="rr-ab-line" data-shop-text dir="auto">{{ line(v) }}</p>
              <router-link :to="vendorTo(v)" class="rr-link-arrow">{{ t("rr.read.visit", "Visit {name}", { name: v.name }) }}<rr-icon name="arrowRight" :size="16" /></router-link>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section v-if="loaded && !own" aria-labelledby="ab-val" class="rr-sec">
      <div class="rr-wrap">
        <div class="rr-ab-split">
          <div>
            <p class="rr-eyebrow">{{ t("rr.read.valE", "What we care about") }}</p>
            <h2 id="ab-val" class="rr-sec-title">{{ t("rr.read.valH", "Quiet, honest and easy to use") }}</h2>
            <p class="rr-lead">{{ t("rr.read.valP", "A few promises that shape every page of the shop.") }}</p>
            <span class="rr-tag">{{ t("rr.read.sample", "Sample text") }}</span>
          </div>
          <div class="rr-ab-values">
            <div v-for="(v, i) in values" :key="i" class="rr-ab-val">
              <span><rr-icon :name="v.icon" :size="21" /></span>
              <div>
                <h3>{{ v.title }}</h3>
                <p>{{ v.text }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section aria-labelledby="ab-cta" class="rr-sec rr-band-tint">
      <div class="rr-wrap">
        <div class="rr-rd-cta">
          <div>
            <h2 id="ab-cta">{{ t("rr.read.ctaH", "A question before you order?") }}</h2>
            <p>{{ t("rr.read.ctaP", "The answers to the usual questions are one page away, and a person reads every message.") }}</p>
          </div>
          <div class="rr-rd-cta-b">
            <router-link :to="contactTo" class="rr-btn rr-btn-primary rr-btn-lg">{{ t("rr.read.contactUs", "Contact us") }}</router-link>
            <router-link v-if="hasFaq" :to="{ name: 'ShopFAQ' }" class="rr-btn rr-btn-quiet rr-btn-lg">{{ t("rr.read.readQuestions", "Read the questions") }}</router-link>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script lang="ts">
import RrIcon from "@app-storefront/components/ly/room/shell/RrIcon.vue";
import RdCrumbs from "@app-storefront/components/ly/read/RdCrumbs.vue";
import { slotPhoto } from "@app-storefront/components/ly/ly-photos";
import { ownText, shopName, shopProfile } from "@app-storefront/components/ly/read/rd";
import { loadVendors, market, vendorIcon, vendorInitials, vendorLine, vendorTo } from "@app-storefront/components/ly/room/rr-market";
import { catalogueRoute } from "@app-storefront/components/kalio/kalio-catalog";
import { t } from "@app-storefront/components/kalio/i18n/kalio-i18n";

export default {
  name: "StorefrontPageOfficialAboutUs",
  components: { RrIcon, RdCrumbs },
  inject: ["$shop"],

  data: () => ({ market, profile: null as any, loaded: false }),

  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    name() {
      return shopName(this.shop);
    },
    own() {
      return ownText(this.profile?.body);
    },
    ownHtml() {
      return String(this.profile?.body || "").replace(/\scontenteditable="[^"]*"/g, "");
    },
    photo() {
      return slotPhoto("story");
    },
    sellers() {
      return this.market.vendors;
    },
    steps() {
      return [
        { icon: "store", title: t("rr.read.how1T", "Booksellers list their shelves"), text: t("rr.read.how1P", "Each seller adds the books they want to sell, in the formats they have: paperback, hardcover, ebook or audiobook.") },
        { icon: "bag", title: t("rr.read.how2T", "You fill one basket"), text: t("rr.read.how2P", "Add books from any seller. When two sellers offer the same book, you see both prices on the book page and choose.") },
        { icon: "truck", title: t("rr.read.how3T", "Each seller sends their part"), text: t("rr.read.how3P", "Your order is split into one parcel per seller. You can follow each parcel and message its seller from the order page.") },
      ];
    },
    values() {
      return [
        { icon: "book", title: t("rr.read.val1T", "Books first"), text: t("rr.read.val1P", "Covers and words do the talking. Everything else stays quiet so you can see what you are buying.") },
        { icon: "info", title: t("rr.read.val2T", "Plain descriptions"), text: t("rr.read.val2P", "Sellers describe each book plainly. What you read on the page is what arrives.") },
        { icon: "tag", title: t("rr.read.val3T", "Prices set by sellers"), text: t("rr.read.val3P", "Every price and discount comes from the bookseller who offers it. When two sellers have the same book, you see both.") },
        { icon: "returns", title: t("rr.read.val4T", "Easy to put right"), text: t("rr.read.val4P", "You can message the seller about any order from its order page.") },
      ];
    },
    shopTo() {
      return catalogueRoute({});
    },
    contactTo() {
      return { name: window.$storefront.routes.SHOP_CONTACT_US };
    },
    hasFaq() {
      return this.$router.hasRoute("ShopFAQ");
    },
  },

  created() {
    this.setPageTitle?.(t("rr.read.aboutT", "About {shop}", { shop: shopName(this.$store.getters.getShop) }));
    shopProfile(this.$shop.name, "about-us").then((p) => {
      this.profile = p;
      this.loaded = true;
    });
    loadVendors();
  },

  methods: {
    t,
    vendorTo,
    icon: (v: any) => vendorIcon(v),
    initials: vendorInitials,
    line: vendorLine,
    drop(e: Event) {
      (e.target as HTMLElement).remove();
    },
  },
};
</script>
