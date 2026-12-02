<!--
  Regent: every seller of the marketplace as a shopfront (the arcade's full directory), the same fronts as the
  home's arcade. Only sellers with goods on sale; while the shelves are read, plain placeholders; a shop without
  sellers gets an honest empty state with a way back to the whole shop.
-->
<template>
  <div class="ly rr-page rr-sellers-p">
    <div class="wrap rr-lwrap">
      <nav :aria-label="t('rr.ls.crumbs', 'Breadcrumb')" class="rr-crumbs">
        <router-link :to="{ path: '/' }">{{ t("rr.ls.home", "Home") }}</router-link><ly-icon cls="sep" name="right" /><span aria-current="page">{{ t("rr.hdr.sellers", "Sellers") }}</span>
      </nav>
      <div :class="['rr-lhead', { plain: !photo }]">
        <div>
          <span class="rr-kick">{{ t("rr.home.arcade", "The arcade") }}</span>
          <h1 class="rr-lh1">{{ t("rr.sl.h", "The sellers") }}</h1>
          <p class="rr-ld">{{ t("rr.sl.p", "Independent shops under one roof. Visit a shop to see everything it sells.") }}</p>
        </div>
        <span v-if="photo" class="rr-lhead-ph"><img :src="photo" alt="" /></span>
      </div>
      <div v-if="list.length" :class="['rr-fronts', 'n' + (list.length % 4)]">
        <rr-front v-for="(v, i) in list" :key="v.id" :class="{ wide: wide(i) }" :vendor="v" />
      </div>
      <div v-else-if="!market.shelvesReady" aria-hidden="true" class="rr-fronts n0"><div v-for="i in 4" :key="i" class="rr-front ly-skel"></div></div>
      <ly-empty v-else :text="t('rr.sl.noneP', 'No seller has goods on sale right now.')" :title="t('rr.sl.noneT', 'No sellers yet')" cls="boxed" icon="store">
        <template #acts><router-link :to="allTo" class="btn">{{ t("rr.ftr.allGoods", "Shop everything") }}</router-link></template>
      </ly-empty>
    </div>
  </div>
</template>

<script>
import LyIcon from "../../LyIcon.vue";
import LyEmpty from "../../ui/LyEmpty.vue";
import RrFront from "../home/RrFront.vue";
import { catalogueRoute } from "../../../kalio/kalio-catalog";
import { loadShelves, market, openSellers } from "../rr-market";
import { t } from "../../../kalio/i18n/kalio-i18n";
import { regionState } from "../../../region-switcher/region";
import { slotPhoto } from "../../ly-photos";

export default {
  name: "RrSellersPage",
  components: { LyIcon, LyEmpty, RrFront },
  data: () => ({ market, region: regionState }),
  computed: {
    list() {
      void this.market.shelvesReady;
      return openSellers();
    },
    photo() {
      return slotPhoto("arcade");
    },
    allTo() {
      return catalogueRoute({ sort: "featured" });
    },
  },
  created() {
    loadShelves();
    this.setPageTitle?.(t("rr.sl.h", "The sellers"));
  },
  methods: {
    t(...a) {
      void this.region.language;
      return t(...a);
    },
    wide(i) {
      const r = this.list.length % 4;
      return (r === 3 && i === 0) || (r === 2 && i < 2) || (r === 1 && i === 0 && this.list.length > 1);
    },
  },
};
</script>
