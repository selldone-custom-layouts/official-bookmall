<!--
  Regent: the departments as arched shop windows in one row that scrolls sideways (arrows on a wide screen, a swipe
  on a phone), so any number of departments fills the row without a half-empty line. Only the departments that
  hold goods (rr-market.ts); each window shows the skin's photo for it (col-<slug>), else the department's own
  image, and under it the name and how many sub-departments it has.
-->
<template>
  <section v-if="depts.length" :aria-label="t('rr.home.byDept', 'Shop by department')" class="rr-sec rr-arches-s">
    <div class="wrap">
      <rr-shead :more="t('rr.home.allDepts', 'Everything in the shop')" :title="t('rr.home.byDept', 'Shop by department')" :to="shopTo" />
      <div class="rr-rail">
        <button :aria-label="t('rr.home.prev', 'Previous')" :disabled="atStart" class="rr-rail-btn prev" type="button" @click="step(-1)"><ly-icon name="left" /></button>
        <div ref="track" class="rr-arches" @scroll.passive="onScroll">
          <router-link v-for="c in depts" :key="c.id" :to="catTo(c)" class="rr-arch">
            <span class="rr-arch-w"><img v-if="deptIcon(c)" :src="deptIcon(c)" alt="" loading="lazy" /></span>
            <b><bdi>{{ catTitle(c) }}</bdi></b>
          </router-link>
        </div>
        <button :aria-label="t('rr.home.next', 'Next')" :disabled="atEnd" class="rr-rail-btn next" type="button" @click="step(1)"><ly-icon name="right" /></button>
      </div>
    </div>
  </section>
</template>

<script>
import LyIcon from "../../LyIcon.vue";
import RrShead from "./RrShead.vue";
import raHome from "./rr-home";

export default {
  name: "RrDepts",
  components: { LyIcon, RrShead },
  mixins: [raHome],
  data: () => ({ atStart: true, atEnd: false }),
  watch: {
    "market.depts.length"() {
      this.$nextTick(this.onScroll);
    },
  },
  mounted() {
    this.$nextTick(this.onScroll);
    window.addEventListener("resize", this.onScroll, { passive: true });
  },
  beforeUnmount() {
    window.removeEventListener("resize", this.onScroll);
  },
  methods: {
    rtl() {
      return getComputedStyle(this.$refs.track || document.body).direction === "rtl";
    },
    onScroll() {
      const el = this.$refs.track;
      if (!el) return;
      const x = Math.abs(el.scrollLeft);
      this.atStart = x < 4;
      this.atEnd = x + el.clientWidth >= el.scrollWidth - 4;
    },
    step(dir) {
      const el = this.$refs.track;
      if (!el) return;
      el.scrollBy({ left: dir * (this.rtl() ? -1 : 1) * el.clientWidth * 0.85, behavior: "smooth" });
    },
  },
};
</script>
