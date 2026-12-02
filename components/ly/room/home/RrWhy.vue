<!-- Regent: "Why shop <shop>" (Acme's): specs first; kit or bare tool (only when the products' spec says so); door
     delivery (from the shop's ways); the pickup point (only with one) else order tracking; pay on delivery (only when
     the shop takes cash on delivery). -->
<template>
  <section :aria-label="t('rr.home.why', 'Shopping at {shop}', { shop: shopName })" class="rr-sec rr-why">
    <div class="wrap">
      <h2 class="rr-h rr-why-h">{{ t("rr.home.why", "Shopping at {shop}", { shop: shopName }) }}</h2>
      <div :class="['rr-why-g', 'n' + items.length]">
        <div v-for="x in items" :key="x.k">
          <span class="rr-disc"><ly-icon :name="x.icon" /></span>
          <b>{{ x.h }}</b>
          <p>{{ x.p }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import LyIcon from "../../LyIcon.vue";
import raHome from "./rr-home";

export default {
  name: "RrWhy",
  components: { LyIcon },
  mixins: [raHome],
  computed: {
    items() {
      void this.region.language;
      const t = this.t;
      const out = [];
      if (this.sellers.length > 1) out.push({ k: "sellers", icon: "store", h: t("rr.why.sellers", "Independent sellers"), p: t("rr.why.sellersP", "Each seller keeps its own shopfront; the product page shows every seller's price.") });
      out.push({ k: "one", icon: "cart", h: t("rr.why.one", "One cart, one checkout"), p: t("rr.why.oneP", "Buy from several sellers at once; the order is split by seller for you.") });
      if (this.doorWays.length) out.push({ k: "door", icon: "truck", h: t("rr.hdr.toDoor", "Delivered to your door"), p: t("rr.why.doorP", "Delivery to your address, with the fee shown before you pay.") });
      if (this.point) out.push({ k: "pickup", icon: "store", h: t("rr.why.pickup", "Or collect it"), p: t("rr.why.pickupP", "Choose the pickup point at checkout and collect when it's ready.") });
      else out.push({ k: "track", icon: "order", h: t("rr.why.track", "Track every order"), p: t("rr.why.trackP", "Follow your order and message the shop from the order page.") });
      if (this.cod) out.push({ k: "cod", icon: "cash", h: t("rr.hdr.payOnDelivery", "Pay on delivery"), p: t("rr.why.codP", "Pay in cash when your order arrives.") });
      return out;
    },
  },
};
</script>
