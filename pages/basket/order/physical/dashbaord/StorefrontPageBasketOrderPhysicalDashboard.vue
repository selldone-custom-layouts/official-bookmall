<!--
  - Copyright (c) 2023-2024. Selldone® Business OS™
  -
  - Author: M.Pajuhaan
  - Web: https://selldone.com
  - ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  -
  - All rights reserved. In the weave of time, where traditions and innovations intermingle, this content was crafted.
  - From the essence of thought, through the corridors of creativity, each word, and sentiment has been molded.
  - Not just to exist, but to inspire. Like an artist's stroke or a sculptor's chisel, every nuance is deliberate.
  - Our journey is not just about reaching a destination, but about creating a masterpiece.
  - Tread carefully, for you're treading on dreams.
  -->

<!--
  Reading Room: a print order's page (bookmall-design/a/order.html). The order head is the parent page's
  (StorefrontPageBasketOrder). Here: the shipment panel (where the order stands, the progress with a NAME under
  every mark — a pickup order reads "Ready to collect · Collected", never courier words — the delivery way and its
  fee, then the books grouped by the seller who sells them, each group under the seller's chip), the messages
  (LyOrderChat), and beside them the receipt in Selldone's own sums with how it is paid (LyOrderPay) and who
  receives it (LyOrderReceiver). A bank transfer's details, the sellers' own orders (Selldone's vendor orders, when
  the order has them), returns and refunds stay Selldone's own, under the shipment.
-->
<template>
  <section :aria-label="t('ly.od.aria', 'Order')" class="rr-ord-sec">
    <div class="rr-wrap">
      <div class="rr-ord-grid">
        <div class="rr-ord-main">
          <article aria-labelledby="od-state" class="rr-ship">
            <div class="rr-ship-head">
              <div class="rr-ship-head-l">
                <span v-if="wayLine" class="rr-ship-no"><ly-icon :name="isPickup ? 'store' : 'truck'" />{{ wayLine }}{{ " · " }}{{ basket.delivery_price > 0 ? amount(basket.delivery_price) : t("rr.order.free", "Free") }}</span>
              </div>
              <div class="rr-ship-tools">
                <button :aria-disabled="busy_invoice ? 'true' : undefined" class="rr-btn rr-btn-quiet rr-btn-sm" type="button" @click="busy_invoice || downloadInvoice()"><rr-icon name="download" />{{ t("rr.order.invoice", "Invoice (PDF)") }}</button>
                <s-shop-share-order-button :basket="basket" class="ly-od-share"></s-shop-share-order-button>
              </div>
            </div>
            <template v-if="tone !== 'off'">
              <div class="rr-ship-state">
                <h2 id="od-state">{{ tone === "wait" ? t("rr.order.waiting", "Waiting for payment") : steps[stepAt].label }}</h2>
                <p v-if="lead">{{ lead }}</p>
              </div>
              <ol :aria-label="t('rr.order.progress', 'Order progress')" class="rr-steps">
                <li v-for="(s, i) in steps" :key="s.key" :aria-current="stateOf(i) === 'cur' ? 'step' : undefined" :class="['rr-step', { 'rr-is-done': stateOf(i) === 'done', 'rr-is-now': stateOf(i) === 'cur' }]">
                  <span class="rr-step-dot"><ly-icon :name="stateOf(i) === 'done' ? 'check' : s.icon" /></span>
                  <span class="rr-step-tx"
                    ><b>{{ s.label }}</b><small v-if="stepDate(s, i)">{{ stepDate(s, i) }}</small></span
                  >
                </li>
              </ol>
            </template>
            <div v-else class="rr-ship-state rr-ship-off">
              <h2 id="od-state">{{ t("rr.order.offT", "This order was cancelled") }}</h2>
              <p>{{ t("rr.order.offP", "Nothing more will happen with it. Send a message below if you have a question.") }}</p>
            </div>

            <div v-for="g in groups" :key="g.key" class="rr-ship-items">
              <div v-if="g.vendor || groups.length > 1" class="rr-ship-seller">
                <component :is="g.to ? 'router-link' : 'span'" :to="g.to || undefined" class="rr-seller-chip"
                  ><span class="rr-seller-logo">{{ g.initials }}<img v-if="g.logo" :src="g.logo" alt="" height="26" width="26" @error="$event.target.remove()" @load="$event.target.parentNode.classList.add('rr-is-loaded')" /></span
                  ><bdi>{{ g.name }}</bdi></component
                >
                <span class="rr-ship-no">{{ t("rr.order.booksN", { one: "{n} book", other: "{n} books" }, { n: g.count }) }}</span>
              </div>
              <div v-for="item in g.lines" :key="item.id" class="rr-it">
                <router-link :to="productRoute(item.product_id)" aria-hidden="true" class="rr-mini-plate" tabindex="-1"><img v-if="image(item)" :src="image(item)" alt="" /></router-link>
                <div class="rr-it-b">
                  <p class="rr-it-t"><router-link :to="productRoute(item.product_id)">{{ item.product?.title }}</router-link></p>
                  <p class="rr-it-m">{{ [size(item), t("rr.order.qty", "Qty {n}", { n: item.count })].filter(Boolean).join(" · ") }}</p>
                </div>
                <p class="rr-it-p">
                  <b>{{ amount(item.price * item.count - (item.offer_amount || 0)) }}</b
                  ><s v-if="item.dis > 0">{{ amount((item.price + item.dis) * item.count) }}</s>
                </p>
              </div>
            </div>
          </article>

          <div v-if="transfers.length" class="rr-ship ly-od-sd">
            <h2 class="rr-ord-h">{{ t("rr.order.transfer", "Pay by bank transfer") }}</h2>
            <table>
              <tbody>
                <s-shop-row-customer-pending-payment v-for="tr in transfers" :key="tr.id" :order="basket" :transaction="tr" />
              </tbody>
            </table>
          </div>
          <s-basket-vendor-orders v-if="basket.vendor_orders?.length" :basket="basket" class="rr-ship ly-od-sd"></s-basket-vendor-orders>
          <s-order-basket-return :basket="basket" class="ly-od-sd" />
          <s-shop-customer-order-withdraw :order="basket" :payment="basket.payment" class="ly-od-sd" @request:refresh="$emit('request:refresh')" />

          <ly-order-chat :basket="basket" class="rr-chat" />
        </div>

        <aside :aria-label="t('rr.order.summary', 'Order summary')" class="rr-ord-side">
          <div class="rr-side-card">
            <h2>{{ t("rr.order.receipt", "Receipt") }}</h2>
            <dl class="rr-receipt">
              <div>
                <dt>{{ t("rr.order.itemsN", "Items ({n})", { n: units }) }}</dt>
                <dd>{{ amount(sums.full) }}</dd>
              </div>
              <div v-if="sums.save > 0" class="rr-save">
                <dt>{{ t("rr.order.savings", "Seller discounts") }}</dt>
                <dd>−{{ amount(sums.save) }}</dd>
              </div>
              <div v-if="sums.other > 0.004" class="rr-save">
                <dt>{{ t("rr.order.offers", "Offers and codes") }}</dt>
                <dd>−{{ amount(sums.other) }}</dd>
              </div>
              <div>
                <dt>
                  {{ isPickup ? t("rr.order.pickup", "Pickup") : t("rr.order.delivery", "Delivery") }}<small v-if="wayName && !isPickup">{{ wayName }}</small>
                </dt>
                <dd>{{ basket.delivery_price > 0 ? amount(basket.delivery_price) : t("rr.order.free", "Free") }}</dd>
              </div>
              <div v-if="basket.tax > 0">
                <dt>{{ basket.tax_included ? t("rr.order.taxIn", "Tax (included)") : t("rr.order.tax", "Tax") }}</dt>
                <dd>{{ amount(basket.tax) }}</dd>
              </div>
              <div class="rr-total">
                <dt>{{ t("rr.order.total", "Total") }}</dt>
                <dd>{{ amount(basket.price) }}</dd>
              </div>
            </dl>
            <template v-if="groups.length > 1">
              <p class="rr-eyebrow rr-by-seller">{{ t("rr.order.bySeller", "By seller") }}</p>
              <dl class="rr-receipt">
                <div v-for="g in groups" :key="g.key" class="rr-by-row">
                  <dt><bdi>{{ g.name }}</bdi></dt>
                  <dd>{{ amount(g.sum) }}</dd>
                </div>
              </dl>
            </template>
            <ly-order-pay :basket="basket" class="rr-side-pay" />
          </div>
          <ly-order-receiver :basket="basket" class="rr-side-card rr-side-rcv" />
        </aside>
      </div>
    </div>
  </section>
</template>

<script lang="ts">
import SOrderBasketReturn from "@selldone/components-vue/storefront/order/basket/return/SOrderBasketReturn.vue";
import SShopRowCustomerPendingPayment from "@selldone/components-vue/storefront/order/payment/rows/SShopRowCustomerPendingPayment.vue";
import SShopCustomerOrderWithdraw from "@selldone/components-vue/storefront/order/payment/withdraw/SShopCustomerOrderWithdraw.vue";
import LyOrderReceiver from "../../../../../components/ly/order/LyOrderReceiver.vue";
import LyOrderChat from "../../../../../components/ly/order/LyOrderChat.vue";
import LyOrderPay from "../../../../../components/ly/order/LyOrderPay.vue";
import LyIcon from "../../../../../components/ly/LyIcon.vue";
import LyEmpty from "../../../../../components/ly/ui/LyEmpty.vue";

import SShopShareOrderButton from "@selldone/components-vue/storefront/order/share-order/SShopShareOrderButton.vue";
import { ProductType } from "@selldone/core-js/enums/product/ProductType";
import SBasketVendorOrders from "@selldone/components-vue/storefront/order/vendor-order/SBasketVendorOrders.vue";
import NotificationService from "@selldone/components-vue/plugins/notification/NotificationService.ts";
import { Basket } from "@selldone/core-js";
import { productImage } from "../../../../../components/kalio/kalio-catalog";
import { t } from "../../../../../components/kalio/i18n/kalio-i18n";
import { loadDm, wayTitle } from "../../../../../components/ly/ly";
import { money } from "../../../../../components/region-switcher/region";
import { isPickupWay, shopWay, wayIcon, wayWindowLine } from "../../../../../components/ly/buy/ly-cart";
import { orderWords, orderStep, orderSteps, orderTone } from "../../../../../components/ly/order/od";
import RrIcon from "../../../../../components/ly/room/shell/RrIcon.vue";
import { loadVendors, market, vendorIcon, vendorInitials, vendorTo } from "../../../../../components/ly/room/rr-market";

/* The size of a variant in words: its volume, weight, pack, colour or style. */
function sizeOf(variant) {
  if (!variant) return null;
  return variant.volume || variant.weight || variant.pack || variant.type || variant.style || null;
}

export default {
  name: "StorefrontPageBasketOrderPhysicalDashboard",
  components: {
    SBasketVendorOrders: SBasketVendorOrders,
    SShopShareOrderButton,
    SShopRowCustomerPendingPayment,
    SShopCustomerOrderWithdraw,
    SOrderBasketReturn,
    LyOrderReceiver,
    LyOrderChat,
    LyOrderPay,
    LyIcon,
    LyEmpty,
    RrIcon,
  },

  emits: ["request:refresh"],

  props: {
    basket: {
      type: Object,
      require: true,
    },
  },

  data: function () {
    return {
      ProductType: ProductType,

      orderType: ProductType.PHYSICAL,
      busy_invoice: false,
      rr_market: market,
    };
  },
  computed: {
    shop() {
      return this.getShop();
    },

    // ▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅ the Layout ▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅
    steps() {
      return orderSteps(isPickupWay(this.basket?.delivery_info), this.basket?.delivery_info?.type);
    },
    stepAt() {
      return orderStep(this.basket);
    },
    tone() {
      return orderTone(this.basket);
    },
    // ▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅ Reading Room ▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅
    isPickup() {
      return isPickupWay(this.basket?.delivery_info);
    },
    lead() {
      return this.tone === "ok" ? orderWords(this.basket) : "";
    },
    units() {
      return (this.basket?.items || []).reduce((n, it) => n + (it.count || 0), 0);
    },
    /* The order lines by the seller who sells them (item.vendor_id; 0 is the shop itself). */
    groups() {
      const map = new Map();
      for (const it of this.basket?.items || []) {
        const id = it.vendor_id || 0;
        if (!map.has(id)) {
          const v = id ? (this.rr_market.vendors || []).find((x) => x.id === id) : null;
          const name = v?.name || this.shop?.title || "";
          map.set(id, { key: id, vendor: v, name, to: v ? vendorTo(v) : null, logo: v ? vendorIcon(v) : null, initials: vendorInitials({ name }), lines: [], count: 0, sum: 0 });
        }
        const g = map.get(id);
        g.lines.push(it);
        g.count += it.count || 0;
        g.sum += (Number(it.price) || 0) * (it.count || 0) - (it.offer_amount || 0);
      }
      return [...map.values()];
    },
    currency() {
      return this.basket?.currency;
    },
    /* Selldone's sums: the items at full price, their savings, any other
       discount (offers, codes, coupons, the club, the wallet) as what is
       left between them and the order's price. */
    sums() {
      const items = this.basket?.items || [];
      const full = items.reduce((s, it) => s + (it.price + (it.dis || 0)) * it.count, 0);
      const save = items.reduce((s, it) => s + (it.dis || 0) * it.count, 0);
      const delivery = this.basket?.delivery_price > 0 ? this.basket.delivery_price : 0;
      const other = full - save + delivery + (this.basket?.tax_included ? 0 : this.basket?.tax || 0) - (this.basket?.price || 0);
      return { full, save, other: other > 0 ? other : 0 };
    },
    wayLine() {
      return this.basket?.delivery_info?.type ? wayWindowLine(this.shop, this.basket.delivery_info) : "";
    },
    wayName() {
      const type = this.basket?.delivery_info?.type;
      return type ? wayTitle(shopWay(this.shop, { type }), this.shop) : "";
    },
    /** Bank transfers still waiting: their details and the receipt upload. */
    transfers() {
      return (this.basket?.transactions_pending || []).filter((t) => t.dir && t.status !== "Succeeded");
    },
  },
  created() {
    loadDm();
    loadVendors();
  },
  methods: {
    t,
    wayIcon,
    /* done · cur · next; the last step reached is done. */
    stateOf(i) {
      const at = this.stepAt;
      if (i < at || (i === at && at === this.steps.length - 1)) return "done";
      return i === at ? "cur" : "next";
    },
    /* a date under a mark only where the order has one: when it was placed, when it arrived */
    stepDate(s, i) {
      const short = (at) => (at ? new Date(String(at).replace(" ", "T")).toLocaleDateString(document.documentElement.lang || "en", { day: "numeric", month: "short" }) : "");
      if (i === 0) return short(this.basket?.reserved_at || this.basket?.created_at);
      if (s.key === "done" && this.stateOf(i) === "done") return short(this.basket?.delivery_at);
      return "";
    },
    amount(n) {
      return money(Number(n) || 0, this.currency);
    },
    image(item) {
      if (item.variant?.image) return window.CDN.GET_SHOP_IMAGE_PATH(item.variant.image, 128);
      return productImage(item.product, true);
    },
    size(item) {
      return sizeOf(item.variant);
    },
    productRoute(id) {
      return { name: window.$storefront.routes.PRODUCT_PAGE, params: { product_id: id } };
    },

    downloadInvoice() {
      this.busy_invoice = true;

      axios
        .get(
          window.XAPI.GET_ORDER_BASKET_RECEIPT(
            this.shop.name,
            this.basket.id,
          ),
          {
            params: {
              code: this.basket.code || undefined,
              signature: this.$route.query.signature,
              timestamp: this.$route.query.timestamp,
            },
            responseType: "blob",
          },
        )
        .then(({ data }) => {
          const download_url = window.URL.createObjectURL(
            new Blob([data], { type: "application/pdf" }),
          );
          const link = document.createElement("a");
          link.href = download_url;
          link.download = `${this.getBasketOrderCode(this.basket)}.pdf`;
          document.body.appendChild(link);
          link.click();
          link.remove();
          window.setTimeout(
            () => window.URL.revokeObjectURL(download_url),
            0,
          );
        })
        .catch((error) => {
          NotificationService.showLaravelError(error);
        })
        .finally(() => {
          this.busy_invoice = false;
        });
    },
  },
};
</script>

<style lang="scss" scoped></style>
