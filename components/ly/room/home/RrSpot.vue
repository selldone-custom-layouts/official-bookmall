<!--
  Reading Room, home 8: the spotlight. One category (HOME.spot in rr-home.ts, the category the skin's `spot` photo
  was shot for) with the photo on one side and, on the other, the category's own title and description and four
  of its books as small cards. Hidden when the shop has no such category or it holds no books on sale.
-->
<template>
  <section v-if="cat && books.length" :class="['rr-sec', { 'rr-band-tint': band }]" aria-labelledby="rr-h-spot">
    <div class="rr-wrap">
      <div class="rr-spot">
        <figure class="rr-spot-pic">
          <span class="rr-scene"><img v-if="photo" :src="photo" alt="" decoding="async" loading="lazy" /></span>
        </figure>
        <div class="rr-spot-copy">
          <p class="rr-eyebrow">{{ t("rr.home.spotKick", "Spotlight") }}</p>
          <h2 id="rr-h-spot" class="rr-h2"><bdi>{{ catTitle(cat) }}</bdi></h2>
          <p v-if="cat.description" class="rr-lead">{{ cat.description }}</p>
          <div class="rr-spot-list">
            <rr-mini v-for="p in books" :key="p.id" :product="p" cta />
          </div>
          <router-link :to="catTo(cat)" class="rr-link-arrow rr-spot-more">{{ t("rr.home.moreIn", "More in {name}", { name: catTitle(cat) }) }}<rr-icon :size="16" name="arrowRight" /></router-link>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import RrMini from "./RrMini.vue";
import RrIcon from "../shell/RrIcon.vue";
import rrHome from "./rr-home";

export default {
  name: "RrSpot",
  components: { RrMini, RrIcon },
  mixins: [rrHome],
  computed: {
    cat() {
      return this.plan.cat;
    },
    books() {
      const l = this.plan.spot;
      return l.length >= 4 ? l.slice(0, 4) : l.slice(0, 2);
    },
    photo() {
      return this.slot("spot") || this.colPhoto(this.cat);
    },
  },
};
</script>
