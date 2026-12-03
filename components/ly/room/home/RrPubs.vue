<!--
  Reading Room, home 9: the publishers (the products' own brand) as wordmarks drawn in type, one row; five ways
  of setting a name, in turn. A wordmark opens that publisher's books; "See all" opens the publishers page.
-->
<template>
  <section v-if="brandNames.length" :class="['rr-sec', { 'rr-band-tint': band }]" aria-labelledby="rr-h-pubs">
    <div class="rr-wrap">
      <rr-head id="rr-h-pubs" :eyebrow="t('rr.home.pubsKick', 'Publishers')" :title="t('rr.home.pubs', 'From the presses we carry')" :to="{ name: 'RrBrands' }" />
      <div :style="{ '--n': list.length }" class="rr-pubs">
        <router-link v-for="(b, i) in list" :key="b" :aria-label="b" :to="brandTo(b)" class="rr-pub">
          <span :class="['rr-pw', 'rr-pw-' + ((i % 5) + 1)]">
            <svg v-if="i % 5 === 4" aria-hidden="true" class="rr-leaf" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" viewBox="0 0 32 32"><path d="M7 25C7 13 14 6 26 6c0 12-7 19-19 19Z" /><path d="M7 25 18 14" /></svg>
            <span
              ><b><bdi>{{ first(b, i) }}</bdi></b
              ><i v-if="i % 5 === 1"></i><small v-if="rest(b, i)">{{ rest(b, i) }}</small></span
            >
          </span>
        </router-link>
      </div>
    </div>
  </section>
</template>

<script>
import RrHead from "./RrHead.vue";
import rrHome from "./rr-home";

export default {
  name: "RrPubs",
  components: { RrHead },
  mixins: [rrHome],
  computed: {
    /* one row: at most eight names (the publishers page has every one) */
    list() {
      return this.brandNames.slice(0, 8);
    },
  },
  methods: {
    /* the third way sets the whole name on one line; the others set the first word large and the rest small */
    first(b, i) {
      return i % 5 === 2 ? b : b.split(" ")[0];
    },
    rest(b, i) {
      return i % 5 === 2 ? "" : b.split(" ").slice(1).join(" ");
    },
  },
};
</script>
