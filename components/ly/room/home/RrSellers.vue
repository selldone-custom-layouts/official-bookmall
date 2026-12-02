<!--
  Regent: the arcade, the marketplace's sellers as shopfronts. Each front is the seller's arched window with three
  of its own goods on a plate, its sign (the seller's icon, else its initials) on the sill, the name, its own line
  (placeholder or test text is left out) and "Visit the shop". Only sellers with goods on sale (rr-market.ts). Up
  to eight on the home; the grid's first fronts take a double width so the last row is always full, then "All
  sellers" opens the sellers' page. The whole section hides itself in a shop without sellers.
-->
<template>
  <section v-if="list.length" id="sellers" :aria-label="t('rr.home.arcade', 'The arcade')" class="rr-sec rr-arcade-s">
    <div class="wrap">
      <rr-shead :more="all ? '' : t('rr.home.allSellers', 'All sellers')" :sub="t('rr.home.arcadeP', 'Independent shops, one checkout')" :title="t('rr.home.arcade', 'The arcade')" :to="all ? null : { name: 'RrSellers' }" />
      <div :class="['rr-fronts', 'n' + (shown.length % 4)]">
        <rr-front v-for="(v, i) in shown" :key="v.id" :class="{ wide: wide(i) }" :vendor="v" />
      </div>
    </div>
  </section>
</template>

<script>
import RrShead from "./RrShead.vue";
import RrFront from "./RrFront.vue";
import raHome from "./rr-home";

export default {
  name: "RrSellers",
  components: { RrShead, RrFront },
  mixins: [raHome],
  props: { all: { type: Boolean, default: false } },
  computed: {
    list() {
      return this.sellers;
    },
    shown() {
      return this.all ? this.list : this.list.slice(0, 8);
    },
  },
  methods: {
    /* four a row: n % 4 == 3 → the first front is double; == 2 → the first two; == 1 → the first spans the row */
    wide(i) {
      const r = this.shown.length % 4;
      return (r === 3 && i === 0) || (r === 2 && i < 2) || (r === 1 && i === 0 && this.shown.length > 1);
    },
  },
};
</script>
