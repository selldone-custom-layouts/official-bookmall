<!-- Regent: the brand wall (Acme's): every brand of the products as a tile in the family's colours, then "All brands". -->
<template>
  <section v-if="brandNames.length" :aria-label="t('rr.home.byBrand', 'Shop by brand')" class="rr-sec rr-brandwall">
    <div class="wrap">
      <rr-shead :more="t('rr.hdr.allBrands', 'All brands')" :title="t('rr.home.byBrand', 'Shop by brand')" :to="{ name: 'RrBrands' }" icon="layers" />
      <div class="rr-bw">
        <router-link v-for="(b, i) in brandNames.slice(0, 11)" :key="b" :class="['rr-bw-t', 's' + (i % 3)]" :to="brandTo(b)"><span class="brand-word"><bdi>{{ b }}</bdi></span></router-link>
        <router-link :to="{ name: 'RrBrands' }" class="rr-bw-t all"><span>{{ t("rr.hdr.allBrands", "All brands") }}</span><ly-icon name="arrow" /></router-link>
      </div>
    </div>
  </section>
</template>

<script>
import LyIcon from "../../LyIcon.vue";
import RrShead from "./RrShead.vue";
import raHome from "./rr-home";

export default { name: "RrBrandWall", components: { LyIcon, RrShead }, mixins: [raHome] };
</script>
