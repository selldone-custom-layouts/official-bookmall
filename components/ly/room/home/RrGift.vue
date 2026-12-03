<!--
  Reading Room, home 10: the gift band. The skin's `gift` photo (phones: `gift-sq`) behind a short invitation, then
  a row of the books tagged as gift ideas (HOME.tags.gift). Hidden while no book on sale carries the tag.
-->
<template>
  <section v-if="list.length" :class="['rr-sec', { 'rr-band-tint': band }]" aria-labelledby="rr-h-gift">
    <div class="rr-wrap">
      <rr-head id="rr-h-gift" :eyebrow="t('rr.home.giftKick', 'Gift ideas')" :nav="nav" :title="t('rr.home.gift', 'Books worth wrapping')" :to="to" />
      <div :class="['rr-gift', { 'rr-gift-plain': !photo }]">
        <picture v-if="photo" class="rr-gift-ph">
          <source v-if="photoSq" :srcset="photoSq" media="(max-width: 760px)" />
          <img :alt="t('rr.home.giftAlt', 'A book wrapped in brown paper and string on a table')" :src="photo" decoding="async" loading="lazy" />
        </picture>
        <div class="rr-gift-copy">
          <h3>{{ t("rr.home.giftH", "For birthdays, thank-yous and quiet Tuesdays.") }}</h3>
          <p>{{ t("rr.home.giftP", "Handsome hardcovers, illustrated editions and stories that are easy to love.") }}</p>
          <router-link :to="to" class="rr-btn rr-btn-primary"><rr-icon :size="18" name="gift" />{{ t("rr.home.giftGo", "Shop gift ideas") }}</router-link>
        </div>
      </div>
      <div class="rr-gift-row"><rr-row :nav="nav" :products="list" /></div>
    </div>
  </section>
</template>

<script>
import RrHead from "./RrHead.vue";
import RrRow from "./RrRow.vue";
import RrIcon from "../shell/RrIcon.vue";
import rrHome, { HOME, rowNav } from "./rr-home";

export default {
  name: "RrGift",
  components: { RrHead, RrRow, RrIcon },
  mixins: [rrHome],
  data: () => ({ nav: rowNav() }),
  computed: {
    list() {
      void this.home.tagsReady;
      return this.plan.gift;
    },
    to() {
      return this.tagTo(HOME.tags.gift);
    },
    photo() {
      return this.slot("gift");
    },
    photoSq() {
      return this.slot("gift-sq");
    },
  },
};
</script>
