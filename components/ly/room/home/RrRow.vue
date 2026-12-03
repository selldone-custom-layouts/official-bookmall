<!--
  Reading Room: a sideways row of product cards (the mockup's .row): about six across on a desktop, five, four,
  then 2.2 on a phone where it scrolls edge to edge (rr-kit.css --n). The two arrows are drawn by the section's
  head (RrHead, through the shared nav object) and only when the row has something to scroll; a new list starts
  from its first card again.
-->
<template>
  <div class="rr-row">
    <div ref="track" class="rr-row-track" @scroll.passive="upd">
      <slot>
        <ly-card v-for="(p, i) in products" :key="p.id" :eager="eager && i < 6" :product="p" />
      </slot>
    </div>
  </div>
</template>

<script>
import LyCard from "../../ui/LyCard.vue";
import { scrollBehavior } from "../../ly";

export default {
  name: "RrRow",
  components: { LyCard },
  props: {
    products: { type: Array, default: () => [] },
    nav: { type: Object, default: null },
    eager: Boolean,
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
    if (this.nav) this.nav.go = (dir) => this.$refs.track?.scrollBy({ left: dir * this.$refs.track.clientWidth * 0.9, behavior: scrollBehavior() });
    this.ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => this.upd()) : null;
    this.ro?.observe(this.$refs.track);
    this.upd();
  },
  beforeUnmount() {
    this.ro?.disconnect();
    if (this.nav) this.nav.go = null;
  },
  methods: {
    upd() {
      const el = this.$refs.track;
      if (!el || !this.nav) return;
      const max = el.scrollWidth - el.clientWidth - 2;
      const x = Math.abs(el.scrollLeft);
      this.nav.can = max > 0;
      this.nav.start = x <= 2;
      this.nav.end = x >= max;
    },
  },
};
</script>
