<!--
  Reading Room: one seller on the sellers directory (the mockup's .vend), all from the seller's public profile
  (Selldone's vendor record and its profile rows): the cover photo (a tinted band until it has one), the logo, the
  name and tagline, "Visit the shop", the about text beside the facts the profile really has (ships from, dispatch,
  returns … each only when it is there), and a sideways row of their books.
-->
<template>
  <section :id="'seller-' + vendor.id" :aria-labelledby="'rr-h-seller-' + vendor.id" :class="['rr-sec', { 'rr-band-tint': tint }]">
    <div class="rr-wrap">
      <article class="rr-vend">
        <div>
          <router-link :class="['rr-vend-cover', { 'rr-vend-cover-none': !profile.cover }]" :to="to" aria-hidden="true" tabindex="-1"
            ><img v-if="profile.cover" :loading="eager ? 'eager' : 'lazy'" :src="profile.cover" alt="" decoding="async" height="330" width="1280" /><rr-icon v-else :size="64" name="store"
          /></router-link>
          <div class="rr-vend-id">
            <span :class="['rr-vend-logo', { 'rr-is-loaded': loaded }]"
              >{{ vendorInitials(vendor) }}<img v-if="logo" :alt="t('rr.home.logoOf', '{name} logo', { name: vendor.name })" :src="logo" height="128" width="128" @load="loaded = true"
            /></span>
            <div class="rr-vend-name">
              <h2 :id="'rr-h-seller-' + vendor.id">
                <router-link :to="to"><bdi>{{ vendor.name }}</bdi></router-link>
              </h2>
              <p v-if="profile.tagline">{{ profile.tagline }}</p>
            </div>
            <div class="rr-vend-acts">
              <router-link :to="to" class="rr-btn rr-btn-primary">{{ t("rr.home.visitShop", "Visit the shop") }}<rr-icon :size="18" name="arrowRight" /></router-link>
            </div>
          </div>
        </div>
        <div v-if="about || profile.facts.length" :class="['rr-vend-body', { 'rr-vend-body-one': !about || !profile.facts.length }]">
          <div v-if="about">
            <p class="rr-vend-about">{{ about }}</p>
          </div>
          <div v-if="profile.facts.length">
            <p class="rr-vend-facts-h">{{ t("rr.sl.howWork", "How they work") }}</p>
            <div class="rr-vend-facts">
              <div v-for="x in profile.facts" :key="x.key" class="rr-vfact">
                <span class="rr-vfact-ic"><rr-icon :name="x.icon" :size="19" /></span>
                <span
                  ><small>{{ t("rr.fact." + x.key, humanKey(x.key)) }}</small><b>{{ x.value }}</b></span
                >
              </div>
            </div>
          </div>
        </div>
        <div v-if="books.length" class="rr-vend-strip">
          <div class="rr-strip-head">
            <div>
              <h3>{{ t("rr.sl.onShelves", "On {name}’s shelves", { name: vendor.name }) }}</h3>
            </div>
            <div class="rr-sec-tools">
              <router-link :to="to" class="rr-link-arrow">{{ t("rr.sl.allTheirs", "All their books") }}<rr-icon :size="16" name="arrowRight" /></router-link>
              <div v-if="nav.can" class="rr-row-arrows">
                <button :aria-label="t('rr.row.back', 'Scroll back')" :disabled="nav.start" class="rr-row-arrow" type="button" @click="nav.go && nav.go(-1)"><rr-icon :size="18" name="chevLeft" /></button>
                <button :aria-label="t('rr.row.forward', 'Scroll forward')" :disabled="nav.end" class="rr-row-arrow" type="button" @click="nav.go && nav.go(1)"><rr-icon :size="18" name="chevRight" /></button>
              </div>
            </div>
          </div>
          <rr-row :eager="eager" :nav="nav" :products="books" />
        </div>
      </article>
    </div>
  </section>
</template>

<script>
import RrRow from "./RrRow.vue";
import RrIcon from "../shell/RrIcon.vue";
import { home, inStock, loadProfile, loadSellerShelf, profileOf, rowNav, sellerBooks } from "./rr-home";
import { humanKey, loadSoldBy, sold } from "../list/rr-list";
import { mixed } from "../../ly";
import { vendorIcon, vendorInitials, vendorLine, vendorTo } from "../rr-market";
import { ly } from "../../ly";
import { t } from "../../../kalio/i18n/kalio-i18n";

export default {
  name: "RrVend",
  components: { RrRow, RrIcon },
  props: {
    vendor: { type: Object, required: true },
    tint: Boolean,
    eager: Boolean,
  },
  data: () => ({ nav: rowNav(), loaded: false, home, ly, sold }),
  computed: {
    to() {
      return vendorTo(this.vendor);
    },
    logo() {
      return vendorIcon(this.vendor, false);
    },
    profile() {
      return profileOf(this.vendor);
    },
    about() {
      return this.profile.about || vendorLine(this.vendor);
    },
    books() {
      void this.home.shelves;
      void this.ly.products.length;
      void this.sold.ready;
      const l = sellerBooks(this.vendor);
      const on = l.filter(inStock);
      const list = on.length ? on : l;
      /* the books only this seller offers come first, so two sellers' rows do not open with the same books */
      const own = new Set(sellerBooks(this.vendor, true).map((p) => p.id));
      return [...mixed(list.filter((p) => own.has(p.id))), ...mixed(list.filter((p) => !own.has(p.id)))].slice(0, 12);
    },
  },
  created() {
    loadSellerShelf(this.vendor);
    loadProfile(this.vendor);
    loadSoldBy();
  },
  methods: { t, vendorInitials, humanKey },
};
</script>
