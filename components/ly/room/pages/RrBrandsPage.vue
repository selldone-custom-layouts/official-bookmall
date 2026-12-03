<!--
  Reading Room: Publishers (the shop's live brands: every book's own brand field). The breadcrumb, the title band,
  then each publisher as a type-drawn wordmark tile (its name set in the serif, in italics or in spaced capitals by
  turn; no logo files, no counts) that opens that publisher's books. The tiles stretch so every row is full. A shop
  whose books name no publisher gets an honest empty state.
-->
<template>
  <div class="ly rr-rd rr-pbp">
    <section :aria-label="t('rr.read.publishers', 'Publishers')" class="rr-sec rr-rd-top">
      <div class="rr-wrap">
        <rd-crumbs :items="[{ label: t('rr.read.publishers', 'Publishers') }]" />
        <div class="rr-title-band rr-rd-band">
          <p class="rr-eyebrow">{{ t("rr.read.pbE", "Browse") }}</p>
          <h1>{{ t("rr.read.publishers", "Publishers") }}</h1>
          <p>{{ t("rr.read.pbP", "The houses behind the books. Pick one to see its books from every seller.") }}</p>
        </div>
        <div v-if="!ly.ready" aria-hidden="true" class="rr-pb-g"><span v-for="i in 4" :key="i" class="rr-pb-sk"></span></div>
        <div v-else-if="list.length" class="rr-pb-g">
          <router-link v-for="b in list" :key="b" :to="brandTo(b)" class="rr-pb-t">
            <span class="rr-pb-w"><bdi>{{ b }}</bdi></span>
            <span class="rr-pb-go">{{ t("rr.read.pbGo", "See the books") }}<rr-icon name="arrowRight" :size="15" /></span>
          </router-link>
        </div>
        <div v-else class="rr-empty rr-rd-body">
          <span class="rr-empty-ic"><rr-icon name="book" :size="24" /></span>
          <h2 class="rr-empty-title">{{ t("rr.read.pbNoneT", "No publishers yet") }}</h2>
          <p class="rr-empty-text">{{ t("rr.read.pbNoneP", "The books in the shop do not name a publisher yet.") }}</p>
          <div class="rr-empty-act">
            <router-link :to="allTo" class="rr-btn rr-btn-primary">{{ t("rr.read.browseAll", "Browse all books") }}</router-link>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import RrIcon from "../shell/RrIcon.vue";
import RdCrumbs from "../../read/RdCrumbs.vue";
import { loadDm, ly } from "../../ly";
import { catalogueRoute } from "../../../kalio/kalio-catalog";
import { brands } from "../rr";
import { t } from "../../../kalio/i18n/kalio-i18n";

export default {
  name: "RrBrandsPage",
  components: { RrIcon, RdCrumbs },
  data: () => ({ ly }),
  computed: {
    list() {
      void this.ly.products.length;
      return brands();
    },
    allTo() {
      return catalogueRoute({});
    },
  },
  created() {
    loadDm();
    this.setPageTitle?.(t("rr.read.publishers", "Publishers"));
  },
  methods: {
    t,
    /* the publisher's listing: the catalogue narrowed by brand (?brand=<name>), as this page always linked */
    brandTo(b) {
      return catalogueRoute({ brand: b });
    },
  },
};
</script>
