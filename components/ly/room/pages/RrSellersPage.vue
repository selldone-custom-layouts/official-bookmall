<!--
  Reading Room: the sellers directory (/sellers; the mockup's sellers.html). A title band with a chip per seller,
  then every seller with books on sale as a wide card (RrVend: cover band, logo, name, their own description, a row
  of their books, "Visit the shop"), white and tint in turn, then how buying from several sellers works. No counts
  of sellers or books. While the shelves are read, a quiet placeholder; a shop without sellers gets an honest
  empty state with a way back to every book.
-->
<template>
  <div class="ly rr-page rr-sellers-p">
    <section :aria-label="t('rr.hdr.sellers', 'Sellers')" class="rr-top-sec">
      <div class="rr-wrap">
        <nav :aria-label="t('rr.ls.crumbs', 'Breadcrumb')" class="rr-crumbs">
          <router-link :to="{ path: '/' }">{{ t("rr.ls.home", "Home") }}</router-link><span class="rr-sep"><rr-icon :size="12" name="chevRight" /></span><span aria-current="page">{{ t("rr.hdr.sellers", "Sellers") }}</span>
        </nav>
        <div class="rr-title-band">
          <p class="rr-eyebrow">{{ t("rr.hdr.sellers", "Sellers") }}</p>
          <h1>{{ title }}</h1>
          <p>{{ t("rr.sl.lead", "Every book here is chosen, priced, packed and sent by an independent bookshop. Visit a shop to see its shelves.") }}</p>
          <div v-if="list.length > 1" class="rr-tb-acts">
            <a v-for="v in list" :key="v.id" :href="'#seller-' + v.id" class="rr-chip" @click.prevent="jump(v)"
              ><span :class="['rr-seller-logo', { 'rr-is-loaded': logos[v.id] }]">{{ vendorInitials(v) }}<img v-if="vendorIcon(v)" :src="vendorIcon(v)" alt="" height="26" width="26" @load="logos[v.id] = true" /></span><bdi>{{ v.name }}</bdi></a
            >
          </div>
        </div>
      </div>
    </section>

    <div v-if="list.length">
      <rr-vend v-for="(v, i) in list" :key="v.id" :eager="i === 0" :tint="i % 2 === 1" :vendor="v" />
    </div>
    <section v-else class="rr-sec">
      <div class="rr-wrap">
        <div v-if="!market.shelvesReady" aria-hidden="true" class="rr-vend-wait ly-skel"></div>
        <ly-empty v-else :text="t('rr.sl.noneP', 'No seller has books on sale right now.')" :title="t('rr.sl.noneT', 'No sellers yet')" cls="boxed" icon="store">
          <template #acts
            ><router-link :to="allTo" class="rr-btn rr-btn-primary">{{ t("rr.home.browseAll", "Browse all books") }}</router-link></template
          >
        </ly-empty>
      </div>
    </section>

    <section v-if="list.length" :class="['rr-sec', { 'rr-band-tint': list.length % 2 === 1 }]" aria-labelledby="rr-h-how">
      <div class="rr-wrap">
        <rr-head id="rr-h-how" :eyebrow="t('rr.sl.howKick', 'One basket, several shops')" :title="t('rr.sl.how', 'How buying from several sellers works')" />
        <div class="rr-how">
          <article v-for="x in steps" :key="x[0]" class="rr-how-step">
            <span class="rr-how-ic"><rr-icon :name="x[0]" :size="22" /></span>
            <h3>{{ x[1] }}</h3>
            <p>{{ x[2] }}</p>
          </article>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import LyEmpty from "../../ui/LyEmpty.vue";
import RrHead from "../home/RrHead.vue";
import RrVend from "../home/RrVend.vue";
import RrIcon from "../shell/RrIcon.vue";
import { catalogueRoute } from "../../../kalio/kalio-catalog";
import { loadShelves, market, openSellers, vendorIcon, vendorInitials } from "../rr-market";
import { loadDm, scrollBehavior } from "../../ly";
import { t } from "../../../kalio/i18n/kalio-i18n";
import { regionState } from "../../../region-switcher/region";

export default {
  name: "RrSellersPage",
  components: { LyEmpty, RrHead, RrVend, RrIcon },
  data: () => ({ market, region: regionState, logos: {} }),
  computed: {
    list() {
      void this.market.shelvesReady;
      return openSellers();
    },
    shopName() {
      const n = this.$store.getters.getShop?.title || "";
      return n.charAt(0).toUpperCase() + n.slice(1);
    },
    title() {
      return this.shopName ? this.t("rr.sl.h", "The booksellers behind {shop}", { shop: this.shopName }) : this.t("rr.sl.hPlain", "The booksellers");
    },
    allTo() {
      return catalogueRoute({ sort: "featured" });
    },
    steps() {
      return [
        ["bag", this.t("rr.sl.s1", "Fill one basket"), this.t("rr.sl.s1p", "Add books from any seller. Your basket groups them by shop, so you always see who sends what.")],
        ["truck", this.t("rr.sl.s2", "Each seller ships their own"), this.t("rr.sl.s2p", "Every seller packs and sends the books you bought from them.")],
        ["check", this.t("rr.sl.s3", "Pay once"), this.t("rr.sl.s3p", "One checkout covers every seller in your basket.")],
      ];
    },
  },
  created() {
    loadDm();
    loadShelves();
    this.setPageTitle?.(this.t("rr.hdr.sellers", "Sellers"));
  },
  methods: {
    t(...a) {
      void this.region.language;
      return t(...a);
    },
    vendorIcon,
    vendorInitials,
    jump(v) {
      document.getElementById("seller-" + v.id)?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    },
  },
};
</script>
