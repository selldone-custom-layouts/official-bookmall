<!--
  Regent: the arcade's entrance, a slider of up to three chapters (the owner picked mockup A on 29 Nov 2026):
    1. The marketplace: the arcade photo, the headline (the page's h1) and two doors (the departments; the sellers);
    2. The sellers (only when the shop has sellers with goods): a seller at the counter, Meet the sellers;
    3. To your door (only when the shop has delivery ways): the packing room, today's offers (or the departments
       when nothing is on offer) and Every delivery way.
  Chapter tabs with a progress line, arrows and pause sit on the photo's foot; on a phone the chapters are story bars
  across the top and a swipe turns the slide. Seven seconds a slide; the slider stops while the pointer or the focus
  is inside it, when paused, and never moves by itself for a visitor who asks for less motion. No counts and no tags
  on the slides (the owner's rules). Every word through t().
-->
<template>
  <section :aria-label="t('rr.home.heroAria', 'Welcome')" class="rr-hero">
    <div class="wrap">
      <div
        :aria-label="t('rr.home.heroSlides', 'The marketplace')"
        :class="['rr-hero-f', { one: slides.length < 2 }]"
        aria-roledescription="carousel"
        role="region"
        @focusin="hold = true"
        @focusout="hold = false"
        @keydown.left="go(at - dirStep)"
        @keydown.right="go(at + dirStep)"
        @pointerenter="onEnter"
        @pointerleave="hold = false"
        @touchend="swipeEnd"
        @touchstart.passive="swipeStart"
      >
        <div
          v-for="(s, i) in slides"
          :key="s.k"
          :aria-hidden="i === at ? 'false' : 'true'"
          :aria-label="t('rr.home.slideOf', 'Slide {n} of {total}', { n: i + 1, total: slides.length })"
          :class="['rr-hs', s.cls, { on: i === at }]"
          :inert="i !== at"
          aria-roledescription="slide"
          role="group"
        >
          <picture v-if="s.photo" class="rr-hero-ph">
            <source v-if="s.sq" :srcset="s.sq" media="(max-width: 640px)" />
            <img :fetchpriority="i === 0 ? 'high' : 'low'" :loading="i === 0 ? 'eager' : 'lazy'" :src="s.photo" alt="" decoding="async" />
          </picture>
          <div class="rr-hero-t">
            <span class="rr-kick">{{ s.kick }}</span>
            <component :is="i === 0 ? 'h1' : 'h2'" class="rr-hero-h">{{ s.h }}</component>
            <p class="rr-hero-p">{{ s.p }}</p>
            <div class="rr-hero-b">
              <router-link v-for="(d, j) in s.doors" :key="j" :class="['btn', { 'rr-btn-glass': j > 0 }]" :to="d.to"
                >{{ d.label }}<ly-icon v-if="j === 0" name="arrow"
              /></router-link>
            </div>
          </div>
        </div>

        <div v-if="slides.length > 1" class="rr-hero-foot">
          <div :aria-label="t('rr.home.chapters', 'Chapters')" class="rr-chap" role="group">
            <button
              v-for="(s, i) in slides"
              :key="s.k"
              :aria-current="i === at ? 'true' : undefined"
              :aria-label="t('rr.home.showSlide', 'Show: {name}', { name: s.chap })"
              :class="{ on: i === at }"
              type="button"
              @click="go(i)"
            >
              <span class="lbl"><span class="n">{{ String(i + 1).padStart(2, "0") }}</span>{{ s.chap }}</span>
              <span :ref="(el) => setBar(i, el)" class="bar"></span>
            </button>
          </div>
          <div class="rr-hero-nav">
            <button :aria-label="t('rr.home.prev', 'Previous')" class="rr-pv" type="button" @click="go(at - 1)"><ly-icon name="left" /></button>
            <button
              :aria-label="paused ? t('rr.home.play', 'Play the slides') : t('rr.home.pause', 'Pause the slides')"
              :aria-pressed="paused ? 'true' : 'false'"
              type="button"
              @click="paused = !paused"
            >
              <svg v-if="paused" aria-hidden="true" class="i" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" /></svg>
              <svg v-else aria-hidden="true" class="i" fill="currentColor" viewBox="0 0 24 24"><rect height="12" rx="1" width="3.2" x="7" y="6" /><rect height="12" rx="1" width="3.2" x="13.8" y="6" /></svg>
            </button>
            <button :aria-label="t('rr.home.next', 'Next')" class="rr-nx" type="button" @click="go(at + 1)"><ly-icon name="right" /></button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import LyIcon from "../../LyIcon.vue";
import raHome from "./rr-home";

const DUR = 7000;

export default {
  name: "RrHero",
  components: { LyIcon },
  mixins: [raHome],
  data: () => ({ at: 0, paused: false, hold: false }),
  created() {
    /* the clock and the progress lines stay outside Vue's reactivity: they change every frame */
    Object.assign(this, { barEls: [], t0: 0, done: 0, raf: 0, x0: null });
  },
  computed: {
    dirStep() {
      return this.$vuetify?.locale?.isRtl ? -1 : 1;
    },
    slides() {
      void this.region.language;
      const out = [
        {
          k: "market",
          cls: "",
          photo: this.slot("hero"),
          sq: this.slot("hero-sq"),
          chap: this.t("rr.home.chMarket", "The marketplace"),
          kick: this.t("rr.home.heroKick", "The marketplace"),
          h: this.t("rr.home.heroH", "Every shop, under one roof"),
          p: this.t("rr.home.heroP", "Independent sellers in every department, one cart and one checkout."),
          doors: [
            { label: this.t("rr.home.shopDepts", "Shop the departments"), to: this.shopTo },
            ...(this.sellers.length ? [{ label: this.t("rr.home.meetSellers", "Meet the sellers"), to: { name: "RrSellers" } }] : []),
          ],
        },
      ];
      if (this.sellers.length)
        out.push({
          k: "sellers",
          cls: "rr-hs-sellers",
          photo: this.slot("slide-sellers") || this.slot("arcade"),
          sq: this.slot("slide-sellers-sq"),
          chap: this.t("rr.home.chSellers", "The sellers"),
          kick: this.t("rr.home.slSellersKick", "The arcade"),
          h: this.t("rr.home.slSellersH", "Real sellers, their own shopfronts"),
          p: this.t("rr.home.slSellersP", "Compare every seller's offer on a product, then pay for it all in one checkout."),
          doors: [{ label: this.t("rr.home.meetSellers", "Meet the sellers"), to: { name: "RrSellers" } }],
        });
      if (this.ways.length)
        out.push({
          k: "door",
          cls: "rr-hs-door",
          photo: this.slot("slide-door") || this.slot("about"),
          sq: this.slot("slide-door-sq"),
          chap: this.t("rr.home.chDoor", "To your door"),
          kick: this.t("rr.home.slDoorKick", "Delivery"),
          h: this.t("rr.home.slDoorH", "From their shelf to your door"),
          p: this.t("rr.home.slDoorP", "Pick how your order reaches you when you check out."),
          doors: [
            this.offers.length
              ? { label: this.t("rr.home.slDoorDeals", "Shop today's offers"), to: this.dealsTo }
              : { label: this.t("rr.home.shopDepts", "Shop the departments"), to: this.shopTo },
            { label: this.t("rr.ftr.allWays", "Every delivery way"), to: { name: "RrDelivery" } },
          ],
        });
      return out;
    },
  },
  watch: {
    "slides.length"(n) {
      if (this.at >= n) this.go(0);
    },
  },
  mounted() {
    /* a visitor who asks for less motion turns the slides by hand */
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) this.paused = true;
    this.t0 = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  },
  beforeUnmount() {
    cancelAnimationFrame(this.raf);
  },
  methods: {
    go(n) {
      const len = this.slides.length;
      if (!len) return;
      this.at = (n + len) % len;
      this.t0 = performance.now();
      this.done = 0;
      this.paint();
    },
    setBar(i, el) {
      this.barEls[i] = el;
    },
    paint() {
      this.barEls.forEach((el, i) => el && el.style.setProperty("--p", i < this.at ? 1 : i === this.at ? this.done : 0));
    },
    tick(now) {
      if (this.slides.length > 1) {
        if (this.paused || this.hold) this.t0 = now - this.done * DUR;
        else {
          this.done = Math.min((now - this.t0) / DUR, 1);
          if (this.done >= 1) this.go(this.at + 1);
          else this.paint();
        }
      }
      this.raf = requestAnimationFrame(this.tick);
    },
    onEnter(e) {
      /* a mouse resting on the slide holds it; a finger's tap does not */
      if (e.pointerType === "mouse") this.hold = true;
    },
    swipeStart(e) {
      this.x0 = e.touches[0].clientX;
    },
    swipeEnd(e) {
      if (this.x0 == null) return;
      const d = e.changedTouches[0].clientX - this.x0;
      this.x0 = null;
      if (Math.abs(d) > 40) this.go(this.at + (d < 0 ? this.dirStep : -this.dirStep));
    },
  },
};
</script>
