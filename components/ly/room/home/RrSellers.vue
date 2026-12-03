<!--
  Reading Room, home 6: "Meet the sellers". Each seller with books on sale as a wide card, all from the seller's
  public profile (Selldone's vendor record and its profile rows): the cover photo (a tinted band until it has one),
  the logo (its initials until it loads), the name, the tagline, the about text (else the seller's description),
  the facts it really has, and four of their books; "Visit the shop" opens the seller's page. A seller without
  books is not shown; an odd one out spans the row.
-->
<template>
  <section v-if="sellers.length" :class="['rr-sec', { 'rr-band-tint': band }]" aria-labelledby="rr-h-sellers">
    <div class="rr-wrap">
      <rr-head id="rr-h-sellers" :eyebrow="t('rr.home.sellersKick', 'Independent booksellers')" :more="t('rr.home.allSellers', 'All sellers')" :sub="t('rr.home.sellersSub', 'Every book here is sold and sent by one of these shops.')" :title="t('rr.home.meetSellers', 'Meet the sellers')" :to="{ name: 'RrSellers' }" />
      <div :class="['rr-sellers', { 'rr-sellers-odd': shown.length % 2 }]">
        <article v-for="v in shown" :key="v.id" class="rr-sell">
          <router-link :class="['rr-sell-cover', { 'rr-sell-cover-none': !profileOf(v).cover }]" :to="vendorTo(v)" aria-hidden="true" tabindex="-1"
            ><img v-if="profileOf(v).cover" :src="profileOf(v).cover" alt="" decoding="async" height="450" loading="lazy" width="1200" /><rr-icon v-else :size="56" name="store"
          /></router-link>
          <div class="rr-sell-id">
            <span :class="['rr-sell-logo', { 'rr-is-loaded': loaded[v.id] }]"
              >{{ vendorInitials(v) }}<img v-if="vendorIcon(v)" :alt="t('rr.home.logoOf', '{name} logo', { name: v.name })" :src="vendorIcon(v)" height="84" loading="lazy" width="84" @load="loaded[v.id] = true"
            /></span>
            <div class="rr-sell-name">
              <h3>
                <router-link :to="vendorTo(v)"><bdi>{{ v.name }}</bdi></router-link>
              </h3>
              <p v-if="profileOf(v).tagline">{{ profileOf(v).tagline }}</p>
            </div>
          </div>
          <div class="rr-sell-body">
            <p v-if="about(v)" class="rr-sell-about">{{ about(v) }}</p>
            <div v-if="facts(v).length" class="rr-sell-facts">
              <span v-for="x in facts(v)" :key="x.key" class="rr-tag rr-tag-line">{{ x.value }}</span>
            </div>
            <div class="rr-sell-books">
              <router-link v-for="p in books(v)" :key="p.id" :title="p.title" :to="productTo(p)" class="rr-sell-book"><img :alt="p.title" :src="img(p)" decoding="async" height="420" loading="lazy" width="420" /></router-link>
            </div>
            <div class="rr-sell-foot">
              <span class="rr-muted"><template v-if="known(v)">{{ t("rr.home.knownFor", "Known for: {what}", { what: known(v) }) }}</template></span>
              <router-link :to="vendorTo(v)" class="rr-btn rr-btn-outline rr-btn-sm">{{ t("rr.home.visitShop", "Visit the shop") }}<rr-icon :size="16" name="arrowRight" /></router-link>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script>
import RrHead from "./RrHead.vue";
import RrIcon from "../shell/RrIcon.vue";
import rrHome, { loadProfile, sellerBooks } from "./rr-home";

export default {
  name: "RrSellers",
  components: { RrHead, RrIcon },
  mixins: [rrHome],
  data: () => ({ loaded: {} }),
  computed: {
    /* the home shows a few; the directory has them all */
    shown() {
      return this.sellers.slice(0, 4);
    },
  },
  watch: {
    shown: {
      immediate: true,
      handler(list) {
        list.forEach((v) => loadProfile(v));
      },
    },
  },
  methods: {
    about(v) {
      return this.profileOf(v).about || this.vendorLine(v);
    },
    /* the seller's own facts as quiet pills; what they are known for goes in the foot */
    facts(v) {
      return this.profileOf(v).facts.filter((x) => !/^special/i.test(x.key)).slice(0, 3);
    },
    known(v) {
      return this.profileOf(v).facts.find((x) => /^special/i.test(x.key))?.value || "";
    },
    books(v) {
      const l = this.plan.shelves[v.id] || [];
      return (l.length ? l : sellerBooks(v)).slice(0, 4);
    },
  },
};
</script>
