<!--
  Reading Room: the pickup point, from the shop's own Pickup way (Selldone's pickup points): its name, its place on
  a map, its address, phone, when to collect (the way's own days and windows), what it costs and the shop's own
  note; each only when it exists. The mockup's title band and fact cards; the map and the facts end on the same
  line. A shop without a pickup point gets an honest empty state, never an invented shop or hours.
-->
<template>
  <div class="ly rr-rd rr-hpp">
    <section :aria-label="t('rr.read.pickupPoint', 'Pickup point')" class="rr-sec rr-rd-top">
      <div class="rr-wrap">
        <rd-crumbs :items="[{ label: t('rr.read.help', 'Help') }, { label: t('rr.read.pickupPoint', 'Pickup point') }]" />
        <template v-if="point">
          <div class="rr-title-band rr-rd-band">
            <p class="rr-eyebrow">{{ t("rr.read.pkE", "Order online, collect in person") }}</p>
            <h1><bdi>{{ name }}</bdi></h1>
            <p>{{ t("rr.read.pkLead", "Choose the pickup point at checkout. You are told when your order is ready to collect.") }}</p>
          </div>
          <div class="rr-hp-pk">
            <div class="rr-hp-map"><ly-map :line="address" :location="point.location || null" :title="name" :zoom="15" /></div>
            <div class="rr-hp-facts">
              <div v-if="address" class="rr-rd-way">
                <span><rr-icon name="pin" :size="20" /></span>
                <div>
                  <b>{{ t("rr.read.address", "Address") }}</b>
                  <p data-shop-text dir="auto"><bdi>{{ address }}</bdi></p>
                </div>
              </div>
              <div v-if="point.phone" class="rr-rd-way">
                <span><ly-icon name="phone" /></span>
                <div>
                  <b>{{ t("rr.read.phone", "Phone") }}</b>
                  <p><a :href="'tel:' + String(point.phone).replace(/[^\d+]/g, '')" dir="ltr">{{ point.phone }}</a></p>
                </div>
              </div>
              <div v-if="when" class="rr-rd-way">
                <span><rr-icon name="clock" :size="20" /></span>
                <div>
                  <b>{{ t("rr.read.pkWhen", "When to collect") }}</b>
                  <p>{{ when }}</p>
                </div>
              </div>
              <div v-if="way" class="rr-rd-way">
                <span><rr-icon name="tag" :size="20" /></span>
                <div>
                  <b>{{ t("rr.read.pkCost", "Cost") }}</b>
                  <p>{{ cost }}</p>
                </div>
              </div>
              <div v-if="point.message" class="rr-rd-way">
                <span><rr-icon name="info" :size="20" /></span>
                <div>
                  <b>{{ t("rr.read.pkNote", "A note from the shop") }}</b>
                  <p data-shop-text dir="auto">{{ point.message }}</p>
                </div>
              </div>
              <a v-if="directions" :href="directions" class="rr-btn rr-btn-outline" rel="noopener" target="_blank"><rr-icon name="pin" :size="18" />{{ t("rr.read.pkDirections", "Directions") }}</a>
            </div>
          </div>
        </template>
        <div v-else class="rr-empty rr-rd-body">
          <span class="rr-empty-ic"><rr-icon name="store" :size="24" /></span>
          <h1 class="rr-empty-title">{{ t("rr.read.pkNoneT", "No pickup point") }}</h1>
          <p class="rr-empty-text">{{ t("rr.read.pkNoneP", "Orders from this shop are delivered to your door. The delivery ways and their fees are shown at checkout.") }}</p>
          <div class="rr-empty-act">
            <router-link :to="{ name: 'RrDelivery' }" class="rr-btn rr-btn-primary">{{ t("rr.read.delivery", "Delivery and returns") }}</router-link>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import LyIcon from "../../LyIcon.vue";
import RrIcon from "../shell/RrIcon.vue";
import RdCrumbs from "../../read/RdCrumbs.vue";
import LyMap from "../../read/LyMap.vue";
import { deliveryWays, money, pickupName } from "../../ly";
import { windowWord } from "../../buy/ly-cart";
import { regionState } from "../../../region-switcher/region";
import { firstPickupPoint } from "../rr";
import { t } from "../../../kalio/i18n/kalio-i18n";

const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default {
  name: "RrPickupPage",
  components: { LyIcon, RrIcon, RdCrumbs, LyMap },
  data: () => ({ region: regionState }),
  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    point() {
      return firstPickupPoint(this.shop);
    },
    way() {
      return deliveryWays(this.shop).find((w) => w.pickup) || null;
    },
    name() {
      return pickupName(this.point);
    },
    address() {
      const p = this.point || {};
      return [p.address, p.city, [p.state, p.postal].filter(Boolean).join(" ")].filter(Boolean).join(", ");
    },
    when() {
      void this.region.language;
      const w = this.way;
      if (!w) return "";
      const lang = document.documentElement.lang || "en";
      const dayName = (d) => {
        const i = WEEK.indexOf(d);
        if (i < 0) return d;
        try {
          return new Intl.DateTimeFormat(lang, { weekday: "long" }).format(new Date(Date.UTC(2024, 0, 1 + i)));
        } catch {
          return d;
        }
      };
      const days = w.days.length === 7 ? t("rr.read.everyDay", "Every day") : w.days.map(dayName).join(", ");
      const wins = w.windows.map(windowWord).join(", ");
      return [days, wins].filter(Boolean).join(" · ");
    },
    cost() {
      void this.region.currency;
      const w = this.way;
      return !w || w.free || !w.fee ? t("rr.read.free", "Free") : money(w.fee);
    },
    directions() {
      const loc = this.point?.location;
      return loc?.lat ? `https://www.openstreetmap.org/?mlat=${loc.lat}&mlon=${loc.lng}#map=16/${loc.lat}/${loc.lng}` : "";
    },
  },
  created() {
    this.setPageTitle?.(t("rr.read.pickupPoint", "Pickup point"));
  },
  methods: { t },
};
</script>
