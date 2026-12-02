<!--
  Regent: delivery and returns, from the shop's own settings: each delivery way the shop runs (its name, where it
  reaches, its fee or "free", its windows and days, cash on delivery), the pickup point (only with one), the ways to
  pay (the shop's gateways) and how a return starts (from the order page). Nothing invented: a way without windows
  says nothing about windows; no fee is guessed.
-->
<template>
  <div class="ly rr-page rr-help-p">
    <div class="wrap rr-lwrap">
      <nav :aria-label="t('rr.ls.crumbs', 'Breadcrumb')" class="rr-crumbs">
        <router-link :to="{ path: '/' }">{{ t("rr.ls.home", "Home") }}</router-link><ly-icon cls="sep" name="right" /><span aria-current="page">{{ t("rr.hdr.delivery", "Delivery and returns") }}</span>
      </nav>
      <div class="rr-lhead plain">
        <h1 class="rr-lh1">{{ t("rr.hdr.delivery", "Delivery and returns") }}</h1>
        <p class="rr-ld">{{ t("rr.dl.lead", "How your order reaches you, what it costs and how to return it. The fee for your address is always shown at checkout before you pay.") }}</p>
      </div>

      <section :aria-label="t('rr.dl.ways', 'Delivery ways')" class="rr-psec rr-dl">
        <h2 class="rr-h">{{ t("rr.dl.ways", "Delivery ways") }}</h2>
        <div v-if="ways.length" class="rr-dl-g">
          <article v-for="w in ways" :key="w.id" class="rr-dl-c">
            <span class="rr-disc"><ly-icon :name="wayIcon(w.type)" /></span>
            <div>
              <h3><bdi>{{ w.title }}</bdi></h3>
              <p class="rr-ld">{{ note(w) }}</p>
              <dl>
                <div><dt>{{ t("rr.dl.fee", "Fee") }}</dt><dd>{{ fee(w) }}</dd></div>
                <div v-if="w.windows.length"><dt>{{ t("rr.dl.windows", "Delivery windows") }}</dt><dd>{{ w.windows.map(windowWord).join(", ") }}</dd></div>
                <div v-if="w.cod"><dt>{{ t("rr.dl.payment", "Payment") }}</dt><dd>{{ t("ly.pay.cod", "Cash on delivery") }}</dd></div>
              </dl>
              <router-link v-if="w.pickup" :to="{ name: 'RrPickup' }" class="qlink">{{ t("rr.dl.seePoint", "See the pickup point") }}<ly-icon name="arrow" /></router-link>
            </div>
          </article>
        </div>
        <ly-empty v-else :text="t('rr.dl.noneP', 'The shop shows its delivery ways at checkout.')" :title="t('rr.dl.noneT', 'Delivery ways come at checkout')" icon="truck" />
      </section>

      <section v-if="gateways.length" :aria-label="t('rr.dl.pay', 'Ways to pay')" class="rr-psec">
        <h2 class="rr-h">{{ t("rr.dl.pay", "Ways to pay") }}</h2>
        <ul class="rr-buy-n rr-dl-pay">
          <li v-for="g in gateways" :key="g.code || g.name"><ly-icon name="cash" /><span><b>{{ payName(g) }}</b><small v-if="g.description" data-shop-text dir="auto">{{ g.description }}</small></span></li>
        </ul>
      </section>

      <section :aria-label="t('rr.dl.returns', 'Returns')" class="rr-psec">
        <h2 class="rr-h">{{ t("rr.dl.returns", "Returns") }}</h2>
        <div class="rr-dl-r">
          <p>{{ t("rr.dl.returnsP", "Returns follow the shop's return policy for each product. To start a return or ask about one, open your order and message the shop from the order page.") }}</p>
          <router-link :to="{ name: r.HISTORY_ORDERS_PHYSICAL }" class="btn sm">{{ t("rr.dl.myOrders", "Your orders") }}</router-link>
        </div>
      </section>
    </div>
  </div>
</template>

<script>
import LyIcon from "../../LyIcon.vue";
import LyEmpty from "../../ui/LyEmpty.vue";
import { deliveryWays, money, payName, shopFacts, wayIconOf } from "../../ly";
import { windowWord } from "../../buy/ly-cart";
import { regionState } from "../../../region-switcher/region";
import { wayNote } from "../ra";
import { t } from "../../../kalio/i18n/kalio-i18n";

export default {
  name: "RrDeliveryPage",
  components: { LyIcon, LyEmpty },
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
    this.setPageTitle?.(t("rr.hdr.delivery", "Delivery and returns"));
  },
  methods: {
    t,
    payName,
    windowWord,
    wayIcon: wayIconOf,
    note(w) {
      void this.region.language;
      return wayNote(w, t);
    },
    fee(w) {
      void this.region.currency;
      if (w.free || (!w.fee && !w.freeOver)) return t("rr.pk.free", "Free");
      const base = w.fee ? money(w.fee) : t("rr.dl.atCheckout", "Shown at checkout");
      return w.freeOver ? t("rr.dl.freeOver", "{fee}, free over {amount}", { fee: base, amount: money(w.freeOver, true) }) : base;
    },
  },
};
</script>
