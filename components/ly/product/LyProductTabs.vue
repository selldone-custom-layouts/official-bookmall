<!--
  Reading Room: the product's sections under the gallery and the story, left of the buy box
  (bookmall-design/a/product.html: "About this book", "Pros and cons", "Ratings and reviews"). No tab bar: one
  section under the other, each with the mockup's heading and panels.

  - About: the product's own article (Selldone's) in a tinted panel beside the full specification (every spec group
    of the product in the shop's own order, the publisher and the category as links, the SKU);
  - Pros and cons: only when the product has them (its own pros / cons records);
  - Ratings and reviews: with none yet, the honest "Not rated yet" card (outline stars, never a number) and
    "No reviews yet"; the button asks a guest to sign in and opens Selldone's own review box for a signed-in
    shopper. With reviews: Selldone's.
-->
<template>
  <div class="rr-pd-secs">
    <section v-if="articleBody || groups.length" id="about" aria-labelledby="h-about" class="rr-pd-part">
      <div class="rr-sec-head">
        <div>
          <p class="rr-eyebrow">{{ t("rr.pd.details", "Details") }}</p>
          <h2 id="h-about" class="rr-sec-title">{{ aboutTitle }}</h2>
        </div>
      </div>
      <div :class="['rr-about', { 'rr-is-one': !articleBody || !groups.length }]">
        <article v-if="articleBody" class="rr-panel-tint rr-ov">
          <p class="rr-eyebrow">{{ t("rr.pd.overview", "Overview") }}</p>
          <div class="rr-prose rr-ov-body" data-shop-text v-html="articleBody"></div>
        </article>
        <article v-if="groups.length" id="specs" class="rr-panel-tint rr-spec-panel">
          <p class="rr-eyebrow">{{ t("rr.pd.specs", "Specifications") }}</p>
          <template v-for="(g, gi) in groups" :key="g.group || gi">
            <h3 v-if="g.group && groups.length > 1" class="rr-specs-g"><bdi>{{ g.group }}</bdi></h3>
            <dl class="rr-specs" data-shop-text>
              <div v-for="r in g.rows" :key="r[0]">
                <dt><bdi>{{ r[0] }}</bdi></dt>
                <dd>
                  <router-link v-if="isBrandRow(r)" :to="brandTo"><bdi>{{ r[1] }}</bdi></router-link>
                  <bdi v-else>{{ r[1] }}</bdi>
                </dd>
              </div>
            </dl>
          </template>
          <dl class="rr-specs rr-specs-x">
            <div v-if="cat">
              <dt>{{ t("rr.pd.category", "Category") }}</dt>
              <dd>
                <router-link :to="catTo(cat)"><bdi>{{ catTitle(cat) }}</bdi></router-link>
              </dd>
            </div>
            <div v-if="product.sku">
              <dt>{{ t("rr.pd.sku", "SKU") }}</dt>
              <dd dir="ltr">{{ product.sku }}</dd>
            </div>
          </dl>
        </article>
      </div>
    </section>

    <section v-if="pros.length || cons.length" id="pros" aria-labelledby="h-pc" class="rr-pd-part">
      <div class="rr-sec-head">
        <div>
          <p class="rr-eyebrow">{{ t("rr.pd.beforeBuy", "Before you buy") }}</p>
          <h2 id="h-pc" class="rr-sec-title">{{ pros.length && cons.length ? t("rr.pd.prosCons", "Pros and cons") : pros.length ? t("rr.pd.prosOnly", "Why readers pick it") : t("rr.pd.consOnly", "Worth knowing") }}</h2>
        </div>
      </div>
      <div :class="['rr-pc', { 'rr-is-one': !pros.length || !cons.length }]" data-shop-text>
        <div v-if="pros.length" class="rr-pc-col">
          <h3><span class="rr-pc-ic"><rr-icon :size="18" name="check" /></span>{{ t("rr.pd.prosOnly", "Why readers pick it") }}</h3>
          <ul>
            <li v-for="(x, i) in pros" :key="i">
              <rr-icon :size="18" name="check" /><span
                ><b v-if="x[0]"><bdi>{{ x[0] }}</bdi></b
                ><template v-if="x[0] && x[1]">: </template><bdi v-if="x[1]">{{ x[1] }}</bdi></span
              >
            </li>
          </ul>
        </div>
        <div v-if="cons.length" class="rr-pc-col rr-is-con">
          <h3><span class="rr-pc-ic"><rr-icon :size="18" name="info" /></span>{{ t("rr.pd.consOnly", "Worth knowing") }}</h3>
          <ul>
            <li v-for="(x, i) in cons" :key="i">
              <rr-icon :size="18" name="minus" /><span
                ><b v-if="x[0]"><bdi>{{ x[0] }}</bdi></b
                ><template v-if="x[0] && x[1]">: </template><bdi v-if="x[1]">{{ x[1] }}</bdi></span
              >
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section id="reviews" aria-labelledby="h-rv" class="rr-pd-part">
      <div class="rr-sec-head">
        <div>
          <p class="rr-eyebrow">{{ t("rr.pd.fromBuyers", "From buyers") }}</p>
          <h2 id="h-rv" class="rr-sec-title">{{ t("rr.pd.ratings", "Ratings and reviews") }}</h2>
        </div>
      </div>
      <div v-if="!rated" class="rr-rv">
        <div class="rr-rv-sum">
          <span :aria-label="t('rr.pd.notRated', 'Not rated yet')" class="rr-stars" role="img"><rr-icon v-for="n in 5" :key="n" :size="24" name="star" /></span>
          <h3>{{ t("rr.pd.notRated", "Not rated yet") }}</h3>
          <p>{{ t("rr.pd.notRatedP", "Ratings are given by buyers, so this one has none yet.") }}</p>
          <ul v-if="criteria.length" class="rr-rv-crit">
            <li v-for="c in criteria" :key="c"><bdi>{{ c }}</bdi></li>
          </ul>
        </div>
        <div class="rr-empty">
          <span class="rr-empty-ic"><rr-icon :size="24" name="chat" /></span>
          <h3 class="rr-empty-title">{{ t("rr.pd.noReviews", "No reviews yet") }}</h3>
          <p class="rr-empty-text">{{ t("rr.pd.noReviewsP", "Bought this one? Tell other readers what you thought.") }}</p>
          <div v-if="!writing" class="rr-empty-act">
            <button class="rr-btn rr-btn-outline" type="button" @click="write"><rr-icon :size="18" name="star" />{{ user ? t("rr.pd.writeFirst", "Write the first review") : t("rr.pd.signInReview", "Sign in to write a review") }}</button>
          </div>
        </div>
      </div>
      <div v-if="rated || writing" class="rr-rv-sd ly-rv-sd"><kalio-reviews /></div>
    </section>
  </div>
</template>

<script>
import RrIcon from "../room/shell/RrIcon.vue";
import KalioReviews from "../../kalio/product/KalioReviews.vue";
import { catalogueRoute } from "../../kalio/kalio-catalog";
import { catOf, catTitle, catTo, ratingNames, specGroups } from "../ly";
import { bookKind, pairsOf } from "./pd";
import { EventBus } from "@selldone/components-vue/utils/events/EventBus.ts";
import { t } from "../../kalio/i18n/kalio-i18n";

export default {
  name: "LyProductTabs",
  components: { RrIcon, KalioReviews },
  props: { product: { type: Object, required: true } },
  data: () => ({ writing: false }),
  computed: {
    user() {
      return this.$store.getters.getUser;
    },
    rated() {
      return Number(this.product.rate_count) > 0;
    },
    criteria() {
      return ratingNames(this.product);
    },
    pros() {
      return pairsOf(this.product.pros);
    },
    cons() {
      return pairsOf(this.product.cons);
    },
    groups() {
      return specGroups(this.product);
    },
    cat() {
      return this.product.category || catOf(this.product.category_id);
    },
    brand() {
      return String(this.product.brand || "").trim();
    },
    brandTo() {
      return catalogueRoute({ brand: this.brand });
    },
    aboutTitle() {
      const k = bookKind(this.product);
      if (k === "ebook") return t("rr.pd.aboutEbook", "About this ebook");
      if (k === "audio") return t("rr.pd.aboutAudio", "About this audiobook");
      return k === "print" ? t("rr.pd.aboutBook", "About this book") : t("rr.pd.about", "About this");
    },
    articleBody() {
      const body = this.product?.article_pack?.article?.body;
      if (!body || !String(body).replace(/<[^>]*>/g, "").trim()) return null;
      /* the panel already says "Overview": an article that opens with that same heading does not say it twice */
      return String(body).replace(/^\s*<h[1-4][^>]*>\s*overview\s*<\/h[1-4]>/i, "");
    },
  },
  watch: {
    "product.id"() {
      this.writing = false;
    },
  },
  methods: {
    t,
    catTo,
    catTitle,
    /* the spec row that names the publisher (the product's brand) links to that publisher's books */
    isBrandRow(r) {
      return !!this.brand && String(r[1]).trim().toLowerCase() === this.brand.toLowerCase();
    },
    /* "No reviews yet" and "Rate this book" in the story column scroll here */
    open() {
      this.go("reviews");
    },
    go(k) {
      document.getElementById(k)?.scrollIntoView({ behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? "auto" : "smooth", block: "start" });
    },
    write() {
      if (!this.user) {
        EventBus.$emit("need-login", true);
        return;
      }
      this.writing = true;
    },
  },
};
</script>
