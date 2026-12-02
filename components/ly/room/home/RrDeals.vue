<!-- Regent: today's offers as tiles in the family's colours (only while the shop has live offers): the brand, the
     tool on a white plate, "Save $x" and its short name, the biggest saving first. -->
<template>
  <section v-if="offers.length" :aria-label="t('rr.home.topDeals', 'Today\'s offers')" class="rr-sec rr-deals">
    <div class="wrap">
      <rr-shead :more="t('rr.home.allDeals', 'All offers')" :sub="t('rr.home.dealsP', 'Price drops from sellers across the arcade')" :title="t('rr.home.topDeals', 'Today\'s offers')" :to="dealsTo" />
      <div class="rr-tiles">
        <router-link v-for="(p, i) in offers.slice(0, 7)" :key="p.id" :class="['rr-tile', 's' + (i % 3)]" :to="productTo(p)">
          <span v-if="p.brand" class="brand-plate"><bdi>{{ p.brand }}</bdi></span>
          <span class="rr-pic"><img :src="img(p)" :srcset="srcset(p)" alt="" loading="lazy" sizes="(max-width: 760px) 44vw, 200px" @error="dropSrcset" /></span>
          <b>{{ t("rr.home.saveAmt", "Save {amount}", { amount: money(pv(p).save) }) }}</b>
          <span class="rr-tile-n"><bdi>{{ shortTitle(p) }}</bdi></span>
          <ly-icon name="arrow" />
        </router-link>
      </div>
    </div>
  </section>
</template>

<script>
import LyIcon from "../../LyIcon.vue";
import RrShead from "./RrShead.vue";
import raHome from "./rr-home";

export default { name: "RrDeals", components: { LyIcon, RrShead }, mixins: [raHome] };
</script>
