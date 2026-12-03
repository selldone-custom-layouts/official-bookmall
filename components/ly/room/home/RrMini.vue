<!--
  Reading Room: the small horizontal book card (the mockup's .mini): the cover on a plate, the title, the author
  and format, the price, and (cta) the basket control.
-->
<template>
  <div class="rr-mini">
    <router-link :to="to" aria-hidden="true" class="rr-mini-plate" tabindex="-1"><img :src="img" alt="" decoding="async" height="420" loading="lazy" width="420" /></router-link>
    <div class="rr-mini-body">
      <p class="rr-mini-title">
        <router-link :to="to"><bdi>{{ product.title }}</bdi></router-link>
      </p>
      <p v-if="meta" class="rr-mini-meta">{{ meta }}</p>
      <p class="rr-mini-price"><rr-price :product="product" /></p>
      <div v-if="cta" class="rr-cta rr-cta-sm"><ly-add :product="product" /></div>
    </div>
  </div>
</template>

<script>
import LyAdd from "../../LyAdd.vue";
import RrPrice from "./RrPrice.vue";
import { productImage, productTo } from "../../ly";
import { authorOf, formatLine } from "./rr-home";

export default {
  name: "RrMini",
  components: { LyAdd, RrPrice },
  props: {
    product: { type: Object, required: true },
    cta: Boolean,
  },
  computed: {
    to() {
      return productTo(this.product);
    },
    img() {
      return productImage(this.product);
    },
    meta() {
      return [authorOf(this.product), formatLine(this.product)].filter(Boolean).join(" · ");
    },
  },
};
</script>
