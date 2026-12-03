<!--
  Reading Room, home 4: the deals bento. One tall feature (the biggest live saving on a book in stock) beside a
  4 x 2 grid of cards, equal heights. Only real discounts on books in stock; the price, the struck price and the
  saving are the card's own (priceView). Without a full row for the grid the feature stands alone, laid wide.
-->
<template>
  <section v-if="f" :class="['rr-sec', { 'rr-band-tint': band }]" aria-labelledby="rr-h-deals">
    <div class="rr-wrap">
      <rr-head id="rr-h-deals" :eyebrow="t('rr.home.dealsKick', 'Deals')" :more="t('rr.home.allDeals', 'All deals')" :sub="sellers.length ? t('rr.home.dealsSub', 'Each discount is set by the bookseller who offers it.') : ''" :title="sellers.length ? t('rr.home.dealsSellers', 'Savings from our sellers') : t('rr.home.deals', 'Savings on the shelves')" :to="dealsTo" />
      <div :class="['rr-bento', { 'rr-bento-solo': !grid.length }]">
        <article class="rr-feat">
          <router-link :to="productTo(f)" aria-hidden="true" class="rr-feat-plate" tabindex="-1"><img :src="img(f)" alt="" decoding="async" height="900" loading="lazy" width="900" /></router-link>
          <div class="rr-feat-body">
            <span v-if="pv(f).off > 0" class="rr-tag rr-feat-flag">{{ t("rr.home.dealFlag", "Largest saving · {n}% off", { n: pv(f).off }) }}</span>
            <h3>
              <router-link :to="productTo(f)"><bdi>{{ f.title }}</bdi></router-link>
            </h3>
            <p v-if="by" class="rr-feat-by">{{ by }}</p>
            <div v-if="facts.length" class="rr-feat-facts">
              <span v-for="x in facts" :key="x[0]"><rr-icon :name="x[0]" :size="15" />{{ x[1] }}</span>
            </div>
            <div class="rr-feat-buy">
              <p class="rr-card-price"><rr-price :product="f" /></p>
              <p v-if="soldBy.length" class="rr-card-seller">
                <template v-if="soldBy.length > 1"
                  ><router-link :to="vendorTo(soldBy[0])"><bdi>{{ soldBy[0].name }}</bdi></router-link> {{ t("rr.card.moreSellers", "& more sellers") }}</template
                >
                <template v-else
                  >{{ t("rr.card.soldBy", "Sold by") }} <router-link :to="vendorTo(soldBy[0])"><bdi>{{ soldBy[0].name }}</bdi></router-link></template
                >
              </p>
              <div class="rr-cta rr-cta-lg"><ly-add :product="f" fill /></div>
            </div>
          </div>
        </article>
        <div v-if="grid.length" class="rr-bento-grid">
          <ly-card v-for="p in grid" :key="p.id" :product="p" />
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import LyAdd from "../../LyAdd.vue";
import LyCard from "../../ui/LyCard.vue";
import RrHead from "./RrHead.vue";
import RrPrice from "./RrPrice.vue";
import RrIcon from "../shell/RrIcon.vue";
import rrHome from "./rr-home";
import { specValue } from "../../ly";
import { sellersOf, sold } from "../list/rr-list";

export default {
  name: "RrDeals",
  components: { LyAdd, LyCard, RrHead, RrPrice, RrIcon },
  mixins: [rrHome],
  data: () => ({ sold }),
  computed: {
    /* who sells the feature (the card's own "Sold by" line) */
    soldBy() {
      void this.sold.by;
      return sellersOf(this.f.id);
    },
    f() {
      return this.plan.feature;
    },
    grid() {
      return this.plan.dealGrid;
    },
    by() {
      return [this.authorOf(this.f), this.formatLine(this.f)].filter(Boolean).join(" · ");
    },
    /* the book's own rows: pages and year, its publisher */
    facts() {
      const p = this.f;
      const pages = specValue(p, "Pages");
      const year = specValue(p, "Publication year");
      const out = [];
      const a = [pages ? this.t("rr.home.pages", "{n} pages", { n: pages }) : "", year].filter(Boolean).join(" · ");
      if (a) out.push(["book", a]);
      if (String(p.brand || "").trim()) out.push(["feather", String(p.brand).trim()]);
      return out;
    },
  },
};
</script>
