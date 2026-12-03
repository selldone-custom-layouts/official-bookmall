<!--
  Reading Room: a row of books on the product page (bookmall-design/a/shell.js head() + row()): the section heading
  (eyebrow, title, one line, an optional link) with the two round arrows, and the sideways track of product cards.
  The arrows hide when the row does not scroll. Renders nothing without products (no heading, no empty box).
-->
<template>
  <section v-if="products.length" :aria-labelledby="uid" :class="['rr-sec', { 'rr-band-tint': tint }]">
    <div class="rr-wrap">
      <div class="rr-sec-head">
        <div>
          <p v-if="eyebrow" class="rr-eyebrow">{{ eyebrow }}</p>
          <h2 :id="uid" class="rr-sec-title"><bdi>{{ title }}</bdi></h2>
          <p v-if="sub" class="rr-sec-sub" data-shop-text><bdi>{{ sub }}</bdi></p>
        </div>
        <div class="rr-sec-tools">
          <router-link v-if="to" :to="to" class="rr-link-arrow">{{ more }}<rr-icon :size="16" name="arrowRight" /></router-link>
          <div v-show="scrolls" class="rr-row-arrows">
            <button :aria-label="t('rr.row.back', 'Scroll back')" :disabled="atStart" class="rr-row-arrow" type="button" @click="by(-1)"><rr-icon :size="18" name="chevLeft" /></button>
            <button :aria-label="t('rr.row.forward', 'Scroll forward')" :disabled="atEnd" class="rr-row-arrow" type="button" @click="by(1)"><rr-icon :size="18" name="chevRight" /></button>
          </div>
        </div>
      </div>
      <div class="rr-row">
        <div ref="track" class="rr-row-track" @scroll.passive="upd">
          <ly-card v-for="p in products" :key="p.id" :product="p" />
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import LyCard from "../../ui/LyCard.vue";
import RrIcon from "../shell/RrIcon.vue";
import { t } from "../../../kalio/i18n/kalio-i18n";

let n = 0;
export default {
  name: "RrPdRow",
  components: { LyCard, RrIcon },
  props: {
    products: { type: Array, default: () => [] },
    eyebrow: { type: String, default: "" },
    title: { type: String, required: true },
    sub: { type: String, default: "" },
    to: { type: Object, default: null },
    more: { type: String, default: "" },
    tint: { type: Boolean, default: false },
  },
  data() {
    return { uid: "rr-pdrow-" + ++n, scrolls: false, atStart: true, atEnd: false };
  },
  watch: {
    products() {
      this.$nextTick(() => {
        if (this.$refs.track) this.$refs.track.scrollLeft = 0;
        this.upd();
      });
    },
  },
  mounted() {
    window.addEventListener("resize", this.upd, { passive: true });
    this.$nextTick(this.upd);
  },
  beforeUnmount() {
    window.removeEventListener("resize", this.upd);
  },
  methods: {
    t,
    upd() {
      const el = this.$refs.track;
      if (!el) return;
      const max = el.scrollWidth - el.clientWidth - 2;
      const x = Math.abs(el.scrollLeft);
      this.scrolls = max > 0;
      this.atStart = x <= 2;
      this.atEnd = x >= max;
    },
    by(d) {
      const el = this.$refs.track;
      if (!el) return;
      const rtl = getComputedStyle(el).direction === "rtl";
      el.scrollBy({ left: d * (rtl ? -1 : 1) * el.clientWidth * 0.9, behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? "auto" : "smooth" });
    },
  },
};
</script>
