<!--
  Reading Room: Delivery and returns, from the shop's own settings: each delivery way the shop runs (its name, where
  it reaches, its fee or "free", its windows, cash on delivery), the ways to pay (the shop's gateways) and how a
  return starts (from the order page). The mockup's title band and panels. Nothing invented: a way without windows
  says nothing about windows, no fee is guessed, and a part without data is not shown.
-->
<template>
  <div class="ly rr-rd rr-hpp">
    <section :aria-label="t('rr.read.delivery', 'Delivery and returns')" class="rr-sec rr-rd-top">
      <div class="rr-wrap">
        <rd-crumbs :items="[{ label: t('rr.read.help', 'Help') }, { label: t('rr.read.delivery', 'Delivery and returns') }]" />
        <div class="rr-title-band rr-rd-band">
          <p class="rr-eyebrow">{{ t("rr.read.help", "Help") }}</p>
          <h1>{{ t("rr.read.delivery", "Delivery and returns") }}</h1>
          <p>{{ t("rr.read.dlLead", "How your books reach you, what delivery costs and how to return one. The fee for your address is always shown at checkout before you pay.") }}</p>
        </div>

        <section v-if="ways.length" aria-labelledby="dl-ways" class="rr-hp-sec">
          <h2 id="dl-ways">{{ t("rr.read.dlWays", "Delivery ways") }}</h2>
          <div class="rr-hp-ways">
            <article v-for="w in ways" :key="w.id" class="rr-panel rr-hp-way">
              <span class="rr-hp-ic"><rr-icon :name="w.pickup ? 'store' : 'truck'" :size="21" /></span>
              <div>
                <h3><bdi>{{ w.title }}</bdi></h3>
                <p v-if="note(w)">{{ note(w) }}</p>
                <dl class="rr-hp-dl">
                  <div>
                    <dt>{{ t("rr.read.dlFee", "Fee") }}</dt>
                    <dd>{{ fee(w) }}</dd>
                  </div>
                  <div v-if="w.windows.length">
                    <dt>{{ t("rr.read.dlWindows", "Delivery windows") }}</dt>
                    <dd>{{ w.windows.map(windowWord).join(", ") }}</dd>
                  </div>
                  <div v-if="w.cod">
                    <dt>{{ t("rr.read.dlPayment", "Payment") }}</dt>
                    <dd>{{ t("rr.read.cod", "Cash on delivery") }}</dd>
                  </div>
                </dl>
                <router-link v-if="w.pickup" :to="{ name: 'RrPickup' }" class="rr-link-arrow">{{ t("rr.read.seePoint", "See the pickup point") }}<rr-icon name="arrowRight" :size="16" /></router-link>
              </div>
            </article>
          </div>
        </section>

        <section v-if="gateways.length" aria-labelledby="dl-pay" class="rr-hp-sec">
          <h2 id="dl-pay">{{ t("rr.read.dlPay", "Ways to pay") }}</h2>
          <ul class="rr-hp-pay">
            <li v-for="g in gateways" :key="g.code || g.name" class="rr-rd-way">
              <span><rr-icon name="lock" :size="20" /></span>
              <div>
                <b><bdi>{{ payName(g) }}</bdi></b>
                <p v-if="g.description" data-shop-text dir="auto">{{ g.description }}</p>
              </div>
            </li>
          </ul>
        </section>

        <section aria-labelledby="dl-ret" class="rr-hp-sec">
          <h2 id="dl-ret">{{ t("rr.read.dlReturns", "Returns") }}</h2>
          <div class="rr-panel-tint rr-hp-ret">
            <p>{{ t("rr.read.dlReturnsP", "Each book is sent by its own seller. To start a return or ask about one, open your order and message the seller from the order page.") }}</p>
            <router-link :to="{ name: r.HISTORY_ORDERS_PHYSICAL }" class="rr-btn rr-btn-primary">{{ t("rr.read.yourOrders", "Your orders") }}</router-link>
          </div>
        </section>
      </div>
    </section>
  </div>
</template>

<script>
import RrIcon from "../shell/RrIcon.vue";
import RdCrumbs from "../../read/RdCrumbs.vue";
import { deliveryWays, money, payName, shopFacts } from "../../ly";
import { windowWord } from "../../buy/ly-cart";
import { regionState } from "../../../region-switcher/region";
import { wayNote } from "../rr";
import { t } from "../../../kalio/i18n/kalio-i18n";

export default {
  name: "RrDeliveryPage",
  components: { RrIcon, RdCrumbs },
  data: () => ({ region: regionState }),
  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    r() {
      return window.$storefront.routes;
    },
    ways() {
      return deliveryWays(this.shop);
    },
    gateways() {
      return shopFacts(this.shop).gateways || [];
    },
  },
  created() {
    this.setPageTitle?.(t("rr.read.delivery", "Delivery and returns"));
  },
  methods: {
    t,
    payName,
    windowWord,
    note(w) {
      void this.region.language;
      return wayNote(w, t);
    },
    fee(w) {
      void this.region.currency;
      if (w.free || (!w.fee && !w.freeOver)) return t("rr.read.free", "Free");
      const base = w.fee ? money(w.fee) : t("rr.read.atCheckout", "Shown at checkout");
      return w.freeOver ? t("rr.read.freeOver", "{fee}, free over {amount}", { fee: base, amount: money(w.freeOver, true) }) : base;
    },
  },
};
</script>
