<!-- Regent: "Explore products" on the family-dark band (Acme's tabbed band): Featured (the live offers, else the best
     sellers), the departments with the most tools, New products; horizontal cards, eight a tab. -->
<template>
  <section v-if="tabs.length" :aria-label="t('rr.home.explore', 'In the spotlight')" class="rr-explore">
    <div class="wrap">
      <rr-shead :sub="t('rr.home.exploreP', 'What shoppers are choosing across the arcade')" :title="t('rr.home.explore', 'In the spotlight')" />
      <div :aria-label="t('rr.home.explore', 'In the spotlight')" class="rr-tabs" role="tablist">
        <button v-for="x in tabs" :id="'rax-' + x.k" :key="x.k" :aria-controls="'raxp-' + x.k" :aria-selected="x.k === cur ? 'true' : 'false'" role="tab" type="button" @click="cur = x.k">
          <bdi>{{ x.label }}</bdi>
        </button>
      </div>
      <div v-for="x in tabs" v-show="x.k === cur" :id="'raxp-' + x.k" :key="x.k" :aria-labelledby="'rax-' + x.k" class="rr-ex-g" role="tabpanel">
        <ly-card v-for="p in x.items" :key="p.id" :product="p" variant="h" />
      </div>
    </div>
  </section>
</template>

<script>
import RrShead from "./RrShead.vue";
import LyCard from "../../ui/LyCard.vue";
import raHome from "./rr-home";

export default {
  name: "RrExplore",
  components: { RrShead, LyCard },
  mixins: [raHome],
  data: () => ({ cur: "best" }),
  computed: {
    /* the products with real ratings, best first (rate_count > 0 only: no rating is ever made up) */
    rated() {
      return this.products.filter((p) => Number(p.rate_count) > 0 && Number(p.rate) > 0).sort((a, b) => b.rate - a.rate || b.rate_count - a.rate_count);
    },
    tabs() {
      void this.region.language;
      if (!this.products.length) return [];
      return [
        { k: "best", label: this.t("rr.home.bestSellers", "Best sellers"), items: this.best.slice(0, 8) },
        { k: "new", label: this.t("rr.home.newIn", "New in"), items: this.newest.slice(0, 8) },
        { k: "rated", label: this.t("rr.home.topRated", "Top rated"), items: this.rated.slice(0, 8) },
      ].filter((x) => x.items.length >= 4);
    },
  },
};
</script>
