<!--
  Reading Room: the top of a seller's page (bookmall-design/a/seller.html): the breadcrumb, the cover, the round
  logo, the name and tagline, "Browse their books" / "Their deals"; then "About the shop" beside the facts the
  seller's public profile really has (Selldone's vendor augment rows: ships from, dispatch, returns … each only when
  written); the categories they sell in; their discounted books as a row. The page's listing (every book of the
  seller, with the filters) follows it.

  No count of books anywhere. Nothing names a seller: another marketplace gets its own.
-->
<template>
  <div class="rr-s">
    <section :aria-label="t('rr.sl.seller', 'Seller')" class="rr-s-top">
      <div class="rr-wrap">
        <nav :aria-label="t('rr.ls.crumbs', 'Breadcrumb')" class="rr-crumbs">
          <router-link :to="{ path: '/' }">{{ t("rr.ls.home", "Home") }}</router-link><span class="rr-sep"><rr-icon :size="12" name="chevRight" /></span
          ><router-link :to="{ name: 'RrSellers' }">{{ t("rr.sl.sellers", "Sellers") }}</router-link><span class="rr-sep"><rr-icon :size="12" name="chevRight" /></span
          ><span aria-current="page"><bdi>{{ name }}</bdi></span>
        </nav>
        <div v-if="profile.cover" class="rr-s-cover"><img :alt="t('rr.sl.coverAlt', 'Inside {name}’s bookshop', { name })" :src="profile.cover" height="340" width="1280" /></div>
        <div :class="['rr-s-id', { 'rr-s-nocover': !profile.cover }]">
          <span :class="['rr-s-logo', { 'rr-is-loaded': logoOk }]"
            >{{ initials }}<img v-if="logo" :key="logo" :alt="t('rr.sl.logoAlt', '{name} logo', { name })" :src="logo" height="148" width="148" @error="logoFail" @load="logoOk = true"
          /></span>
          <div class="rr-s-name">
            <p class="rr-eyebrow">{{ t("rr.sl.kick", "Independent bookseller") }}</p>
            <h1><bdi>{{ name }}</bdi></h1>
            <p v-if="tagline" data-shop-text><bdi>{{ tagline }}</bdi></p>
          </div>
          <div class="rr-s-acts">
            <a class="rr-btn rr-btn-primary" href="#rr-books" @click.prevent="jump('rr-books')"><rr-icon :size="18" name="book" />{{ t("rr.sl.browse", "Browse their books") }}</a>
            <a v-if="deals.length" class="rr-btn rr-btn-outline" href="#rr-s-deals" @click.prevent="jump('rr-s-deals')"><rr-icon :size="18" name="tag" />{{ t("rr.sl.theirDeals", "Their deals") }}</a>
          </div>
        </div>
      </div>
    </section>

    <section v-if="about || profile.facts.length" aria-labelledby="rr-s-about" class="rr-sec">
      <div class="rr-wrap">
        <div :class="['rr-s-about', { 'rr-s-about-1': !about || !profile.facts.length }]">
          <div v-if="about">
            <p class="rr-eyebrow">{{ t("rr.sl.aboutKick", "About the shop") }}</p>
            <h2 id="rr-s-about" class="rr-h2">{{ t("rr.sl.meet", "Meet {name}", { name }) }}</h2>
            <p class="rr-s-about-text" data-shop-text><bdi>{{ about }}</bdi></p>
            <p v-for="n in profile.notes" :key="n" class="rr-s-note" data-shop-text>{{ n }}</p>
            <div class="rr-s-spec">
              <rr-icon :size="20" name="info" />
              <div>
                <b>{{ t("rr.sl.buyingFrom", "Buying from {name}", { name }) }}</b
                ><span>{{ t("rr.sl.buyingP", "Books from this shop arrive in their own parcel. Choose its delivery method at checkout.") }}</span>
              </div>
            </div>
          </div>
          <div v-if="profile.facts.length" :aria-label="t('rr.sl.facts', 'Shop facts')" class="rr-s-facts">
            <div v-for="f in profile.facts" :key="f.key" class="rr-s-fact">
              <span class="rr-s-fact-ic"><rr-icon :name="f.icon" :size="19" /></span
              ><span
                ><small>{{ factLabel(f.key) }}</small><b data-shop-text><bdi>{{ f.value }}</bdi></b></span
              >
            </div>
          </div>
        </div>
      </div>
    </section>

    <section v-if="cats.length" aria-labelledby="rr-s-shelves" class="rr-sec rr-band-tint">
      <div class="rr-wrap">
        <rr-head :eyebrow="t('rr.sl.shelvesKick', 'Their shelves')" :title="t('rr.sl.shelvesH', 'Categories {name} sells in', { name })" id="rr-s-shelves" />
        <div class="rr-s-shelves">
          <router-link v-for="c in cats" :key="c.id" :to="catRoute(c)" class="rr-s-shelf"
            ><span class="rr-s-shelf-ph"><img v-if="catPhoto(c)" :src="catPhoto(c)" alt="" loading="lazy" /></span><b><bdi>{{ catTitle(c) }}</bdi></b><rr-icon :size="16" name="chevRight"
          /></router-link>
        </div>
      </div>
    </section>

    <section v-if="deals.length" id="rr-s-deals" aria-labelledby="rr-s-deals-h" class="rr-sec">
      <div class="rr-wrap">
        <rr-head
          :eyebrow="t('rr.ls.deals', 'Deals')"
          :nav="nav"
          :sub="t('rr.sl.dealsP', 'Discounted books {name} sells, largest saving first.', { name })"
          :title="t('rr.sl.dealsH', 'On offer at {name}', { name })"
          id="rr-s-deals-h"
        />
        <rr-row :nav="nav">
          <ly-card v-for="p in deals" :key="p.id" :product="p" :vendor="vendor" />
        </rr-row>
      </div>
    </section>
  </div>
</template>

<script>
import { reactive } from "vue";
import RrIcon from "../shell/RrIcon.vue";
import RrHead from "../home/RrHead.vue";
import RrRow from "../home/RrRow.vue";
import LyCard from "../../ui/LyCard.vue";
import { catTitle, catTo, ly, priceView, scrollBehavior } from "../../ly";
import { collectionPhoto } from "../../ly-photos";
import { currentCurrency } from "../../../region-switcher/region";
import { catIcon, vendorIcon, vendorInitials, vendorLine } from "../rr-market";
import { humanKey, inStock } from "./rr-list";
import { t } from "../../../kalio/i18n/kalio-i18n";

export default {
  name: "RrSellerHead",
  components: { RrIcon, RrHead, RrRow, LyCard },
  props: {
    vendor: { type: Object, default: null },
    /** rr-list.ts sellerProfile(): { cover, tagline, about, facts, notes } */
    profile: { type: Object, required: true },
    /** the seller's books read so far */
    products: { type: Array, default: () => [] },
  },
  data: () => ({ ly, logoOk: false, small: true, nav: reactive({ can: false, start: true, end: false, go: null }) }),
  computed: {
    name() {
      return this.vendor?.name || "";
    },
    initials() {
      return this.vendor ? vendorInitials(this.vendor) : "";
    },
    logo() {
      return this.vendor ? vendorIcon(this.vendor, this.small) : null;
    },
    tagline() {
      return this.profile.tagline || (this.profile.about ? vendorLine(this.vendor) : "");
    },
    about() {
      return this.profile.about || (this.profile.tagline ? vendorLine(this.vendor) : vendorLine(this.vendor));
    },
    cats() {
      const ids = new Set(this.products.map((p) => p.category_id));
      return this.ly.cats.filter((c) => ids.has(c.id));
    },
    deals() {
      void currentCurrency();
      const shop = this.$store.getters.getShop;
      return this.products
        .filter((p) => inStock(p) && priceView(shop, p).save > 0)
        .sort((a, b) => priceView(shop, b).off - priceView(shop, a).off || a.id - b.id)
        .slice(0, 14);
    },
  },
  watch: {
    logo() {
      this.logoOk = false;
    },
  },
  methods: {
    t,
    catTitle,
    catPhoto(c) {
      return collectionPhoto(c) || catIcon(c, 128);
    },
    /* the category, narrowed to this seller (the listing's own seller filter) */
    catRoute(c) {
      return this.vendor ? { ...catTo(c), query: { vendor_id: String(this.vendor.id) } } : catTo(c);
    },
    factLabel(key) {
      const known = {
        ships_from: t("rr.sl.f.shipsFrom", "Ships from"),
        dispatch_time: t("rr.sl.f.dispatch", "Dispatch"),
        return_policy: t("rr.sl.f.returns", "Returns"),
        speciality: t("rr.sl.f.speciality", "Speciality"),
        specialty: t("rr.sl.f.speciality", "Speciality"),
        packaging: t("rr.sl.f.packaging", "Packaging"),
        languages: t("rr.sl.f.languages", "Languages"),
        founded: t("rr.sl.f.founded", "Founded"),
        opening_hours: t("rr.sl.f.hours", "Opening hours"),
      };
      return known[key] || humanKey(key);
    },
    /* a seller image exists as the original and a 128px copy; the copy is the one that always answers */
    logoFail() {
      this.logoOk = false;
      if (!this.small) this.small = true;
    },
    jump(id) {
      document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    },
  },
};
</script>
