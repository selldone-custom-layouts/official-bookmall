<!--
  Reading Room, home 2: "Shop by category". The live categories that hold books as round photos (the skin's
  col-<slug> photo; a category without one gets the tinted disc with its initial), names under them. Rows are
  always full: five across when the count allows it, else the column count that divides it, else an "All books"
  tile fills the last row. On a phone the same rows scroll sideways, edge to edge.
-->
<template>
  <section v-if="tiles.cats.length" :class="['rr-sec', { 'rr-band-tint': band }]" aria-labelledby="rr-h-cats">
    <div class="rr-wrap">
      <rr-head id="rr-h-cats" :eyebrow="t('rr.home.catsKick', 'Browse the shelves')" :more="t('rr.home.allBooks', 'All books')" :title="t('rr.home.cats', 'Shop by category')" :to="shopTo" />
      <div :style="{ '--cols': tiles.cols }" class="rr-cats">
        <router-link v-for="c in tiles.cats" :key="c.id" :to="catTo(c)" class="rr-cat-tile">
          <span class="rr-cat-disc"
            ><span class="rr-scene"><img v-if="colPhoto(c)" :src="colPhoto(c)" alt="" decoding="async" loading="lazy" /><b v-else aria-hidden="true">{{ catTitle(c).charAt(0) }}</b></span></span
          >
          <span class="rr-cat-name"><bdi>{{ catTitle(c) }}</bdi></span>
        </router-link>
        <router-link v-if="tiles.all" :to="shopTo" class="rr-cat-tile">
          <span class="rr-cat-disc"
            ><span class="rr-scene"><rr-icon :size="40" name="book" /></span
          ></span>
          <span class="rr-cat-name">{{ t("rr.home.allBooks", "All books") }}</span>
        </router-link>
      </div>
    </div>
  </section>
</template>

<script>
import RrHead from "./RrHead.vue";
import RrIcon from "../shell/RrIcon.vue";
import rrHome from "./rr-home";

export default {
  name: "RrCats",
  components: { RrHead, RrIcon },
  mixins: [rrHome],
  computed: {
    tiles() {
      const list = this.cats;
      const n = list.length;
      if (n <= 6) return { cats: list, cols: Math.max(n, 1), all: false };
      for (const cols of [5, 6, 4]) if (n % cols === 0) return { cats: list, cols, all: false };
      for (const cols of [5, 6, 4]) if ((n + 1) % cols === 0) return { cats: list, cols, all: true };
      /* no even split: full rows of five, the last place is "All books" */
      return { cats: list.slice(0, Math.floor((n + 1) / 5) * 5 - 1), cols: 5, all: true };
    },
  },
};
</script>
