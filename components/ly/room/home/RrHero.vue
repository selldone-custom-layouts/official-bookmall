<!--
  Reading Room, home 1: the hero. The skin's `hero` photo (phones: `hero-sq`) fills the rounded frame behind the
  words; the headline sits on the photo's calm left side. "Search by mood" lists the shop's real tags that have
  books on sale, each opening the all-books listing filtered by that tag. "Meet the sellers" only when the shop
  has sellers with books. No numbers about the shop. On a phone the photo sits above the words.
-->
<template>
  <section :aria-label="t('rr.home.welcome', 'Welcome')" class="rr-sec rr-sec-hero">
    <div class="rr-wrap">
      <div :class="['rr-hero', { 'rr-hero-plain': !photo }]">
        <picture v-if="photo" class="rr-hero-ph">
          <source v-if="photoSq" :srcset="photoSq" media="(max-width: 760px)" />
          <img :alt="t('rr.home.heroAlt', 'A reader in an armchair by a tall window, a stack of books beside her')" :src="photo" decoding="async" fetchpriority="high" loading="eager" />
        </picture>
        <div class="rr-hero-copy">
          <p v-if="sellers.length" class="rr-eyebrow">{{ t("rr.home.heroKick", "Independent booksellers, one basket") }}</p>
          <h1 class="rr-h1">
            <template v-for="(part, i) in headline" :key="i"><em v-if="i % 2">{{ part }}</em><template v-else>{{ part }}</template></template>
          </h1>
          <p v-if="lead" class="rr-hero-lead">{{ lead }}</p>
          <div v-if="tags.length" class="rr-hero-moods">
            <p>{{ t("rr.home.moods", "Search by mood") }}</p>
            <div class="rr-chip-row">
              <router-link v-for="tag in tags" :key="tag" :to="tagTo(tag)" class="rr-chip">{{ tagLabel(tag) }}</router-link>
            </div>
          </div>
          <div class="rr-hero-acts">
            <router-link :to="shopTo" class="rr-btn rr-btn-primary rr-btn-lg">{{ t("rr.home.browseAll", "Browse all books") }}<rr-icon :size="18" name="arrowRight" /></router-link>
            <router-link v-if="sellers.length" :to="{ name: 'RrSellers' }" class="rr-btn rr-btn-paper rr-btn-lg">{{ t("rr.home.meetSellers", "Meet the sellers") }}</router-link>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import RrIcon from "../shell/RrIcon.vue";
import rrHome, { formatOf, liveTags } from "./rr-home";

export default {
  name: "RrHero",
  components: { RrIcon },
  mixins: [rrHome],
  computed: {
    photo() {
      return this.slot("hero");
    },
    photoSq() {
      return this.slot("hero-sq");
    },
    /* "Find your *next* read." : the starred word is set in italics */
    headline() {
      return this.t("rr.home.h1", "Find your *next* read.").split("*");
    },
    tags() {
      void this.home.tagsReady;
      void this.ly.ready;
      return liveTags();
    },
    /* the formats the shop really sells, in one sentence */
    lead() {
      const has = (f) => this.ly.products.some((p) => formatOf(p) === f);
      const kinds = [];
      if (has("print")) kinds.push(this.t("rr.home.kPrint", "paperbacks, hardcovers"));
      if (has("ebook")) kinds.push(this.t("rr.home.kEbook", "ebooks"));
      if (has("audio")) kinds.push(this.t("rr.home.kAudio", "audiobooks"));
      if (!kinds.length) return "";
      const last = kinds.pop();
      let list = kinds.length ? this.t("rr.home.kAnd", "{a} and {b}", { a: kinds.join(", "), b: last }) : last.replace(", ", " " + this.t("rr.home.kAndWord", "and") + " ");
      list = list.charAt(0).toUpperCase() + list.slice(1);
      return this.sellers.length ? this.t("rr.home.leadSellers", "{kinds}, each one chosen and sent by the bookseller who sells it.", { kinds: list }) : this.t("rr.home.leadPlain", "{kinds}, chosen with care.", { kinds: list });
    },
  },
};
</script>
