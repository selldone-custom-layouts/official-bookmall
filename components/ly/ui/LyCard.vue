<!--
  Reading Room: the product card, the "plate" (bookmall-design/a/shell.js card(), shell.css part 7). One component
  everywhere: home rows, listings, a seller's page, cross-sells.

  - the cover on its own square plate (the plate's ground, 24px corners, the picture contained, a thin shelf line
    under the book), the wishlist heart in the plate's corner (Selldone's wishlist) and, when the page asks for it
    (compare), the compare toggle under it;
  - the title (two lines, then an ellipsis), the author (the book's own "Author" row), a quiet format line
    ("Paperback · Hardcover", "Ebook · PDF", "Audiobook · MP3 file");
  - the price, the price before struck through, the saving as words in the accent colour (never a badge on the cover);
  - "Sold by <seller>" ("<seller> & more sellers" when several sell it): Selldone's product list carries no sellers,
    so the line shows when rr-list.ts has read who sells what (the card never waits for it). vendor: the seller whose
    page the card is on;
  - the basket control (LyAdd): "Add to basket" -> "− 1 in basket +" in place, "See options" for a book with
    options, and a quiet "Out of stock" line under the price.

  variant "row": the small horizontal card (the kit's mini). Nothing names a product, a seller or a price.
-->
<template>
  <div v-if="variant === 'row'" :class="['rr-mini', cls]">
    <router-link :to="to" aria-hidden="true" class="rr-mini-plate" tabindex="-1"><img :src="img" alt="" decoding="async" loading="lazy" /></router-link>
    <div class="rr-mini-body">
      <p class="rr-mini-title">
        <router-link :to="to"><bdi>{{ product.title }}</bdi></router-link>
      </p>
      <p v-if="author || format" class="rr-mini-meta">{{ [author, format].filter(Boolean).join(" · ") }}</p>
      <p class="rr-mini-price"><rr-price :product="product" /></p>
    </div>
  </div>

  <article v-else :class="['rr-card', cls]" :data-id="product.id" @click="onCard">
    <div class="rr-card-plate">
      <router-link :to="to" aria-hidden="true" class="rr-card-img" tabindex="-1">
        <img :loading="eager ? 'eager' : 'lazy'" :src="img" alt="" decoding="async" draggable="false" height="640" width="640" />
      </router-link>
      <div class="rr-card-corner">
        <button
          :aria-label="isSaved ? t('rr.card.unsave', 'Remove {name} from your wishlist', { name: product.title }) : t('rr.card.save', 'Save {name} to your wishlist', { name: product.title })"
          :aria-pressed="isSaved ? 'true' : 'false'"
          class="rr-card-icon"
          type="button"
          @click.stop="save"
        >
          <rr-icon :name="isSaved ? 'heartFill' : 'heart'" :size="17" />
        </button>
        <button
          v-if="compare"
          :aria-label="comparing ? t('rr.card.uncompare', 'Remove {name} from the comparison', { name: product.title }) : t('rr.card.compareAria', 'Compare {name}', { name: product.title })"
          :aria-pressed="comparing ? 'true' : 'false'"
          :title="t('rr.card.compare', 'Compare')"
          class="rr-card-icon"
          type="button"
          @click.stop="toggleCompare"
        >
          <rr-icon :size="17" name="compare" />
        </button>
      </div>
    </div>
    <div class="rr-card-body">
      <h3 class="rr-card-title">
        <router-link :to="to"><bdi>{{ product.title }}</bdi></router-link>
      </h3>
      <p class="rr-card-author">
        <bdi>{{ author }}</bdi>
      </p>
      <p class="rr-card-format">{{ format }}</p>
      <p class="rr-card-price">
        <span class="rr-price-line"
          ><span v-if="from" class="rr-price-from">{{ t("rr.card.from", "From") }}</span><span class="rr-price">{{ money(pv.now) }}</span><s v-if="pv.was" class="rr-price-was">{{ money(pv.was) }}</s></span
        ><span v-if="pv.save > 0" class="rr-price-save">{{ t("rr.card.saveAmt", "Save {amount}", { amount: money(pv.save) }) }}</span>
      </p>
      <p class="rr-card-seller">
        <template v-if="vendor && shared"
          ><router-link :to="vendorTo(vendor)" @click.stop><bdi>{{ vendor.name }}</bdi></router-link> {{ t("rr.card.moreSellers", "& more sellers") }}</template
        >
        <template v-else-if="vendor"
          >{{ t("rr.card.soldBy", "Sold by") }} <router-link :to="vendorTo(vendor)" @click.stop><bdi>{{ vendor.name }}</bdi></router-link></template
        >
        <template v-else-if="sellers.length > 1"
          ><router-link :to="vendorTo(sellers[0])" @click.stop><bdi>{{ sellers[0].name }}</bdi></router-link> {{ t("rr.card.moreSellers", "& more sellers") }}</template
        >
        <template v-else-if="sellers.length === 1"
          >{{ t("rr.card.soldBy", "Sold by") }} <router-link :to="vendorTo(sellers[0])" @click.stop><bdi>{{ sellers[0].name }}</bdi></router-link></template
        >
      </p>
      <div class="rr-cta"><ly-add :pick="shared" :product="product" :vendor-id="vendor ? vendor.id : null" /></div>
    </div>
  </article>
</template>

<script>
import LyAdd from "../LyAdd.vue";
import RrIcon from "../room/shell/RrIcon.vue";
import RrPrice from "../room/home/RrPrice.vue";
import { money, priceView, productImage, productTo } from "../ly";
import { currentCurrency } from "../../region-switcher/region";
import { saved, toggleSaved } from "../../bakini/bakini";
import { vendorTo } from "../room/rr-market";
import { authorOf, formatLine, loadSoldBy, sellersOf } from "../room/list/rr-list";
import { t } from "../../kalio/i18n/kalio-i18n";

export default {
  name: "LyCard",
  components: { LyAdd, RrIcon, RrPrice },
  props: {
    product: { type: Object, required: true },
    variant: { type: String, default: "grid" },
    /** the compare toggle in the plate's corner (the listings) */
    compare: Boolean,
    /** the seller whose page this card is on: "Sold by" names it */
    vendor: { type: Object, default: null },
    noCat: Boolean,
    eager: Boolean,
    cls: { type: [String, Array, Object], default: "" },
    delay: { type: Number, default: null },
  },
  computed: {
    to() {
      return productTo(this.product);
    },
    img() {
      return productImage(this.product);
    },
    /* Selldone's own price rules, in the shopper's currency */
    pv() {
      void currentCurrency();
      return priceView(this.$store.getters.getShop, this.product);
    },
    /* "From": a book with options, or one several sellers price */
    from() {
      return (this.product.product_variants || this.product.variants || []).length > 1 || this.sellers.length > 1 || this.shared;
    },
    author() {
      return authorOf(this.product);
    },
    format() {
      return formatLine(this.product, (type) => t("rr.card.fileOf", "{type} file", { type }));
    },
    sellers() {
      return this.vendor ? [] : sellersOf(this.product.id);
    },
    /* on a seller's own page, a book that other sellers sell too: the list has one price (the lowest of all
       sellers), so the card says "From" and opens the options sheet, where each seller's own price is */
    shared() {
      return !!this.vendor && sellersOf(this.product.id).length > 1;
    },
    isSaved() {
      return saved[this.product.id] ?? !!this.product.wishlist;
    },
    comparing() {
      return (this.$store.getters.getProductsComparison || []).some((p) => p.id === this.product.id);
    },
  },
  created() {
    if (this.variant !== "row") loadSoldBy();
  },
  methods: {
    t,
    money,
    vendorTo,
    /* the whole card opens the book; its own links and buttons keep their job */
    onCard(e) {
      if (e.defaultPrevented || e.target?.closest?.("a, button, input, label, [role=group]")) return;
      this.$router.push(this.to);
    },
    save() {
      toggleSaved(this, this.product);
    },
    toggleCompare() {
      if (this.comparing) this.removeFromProductComparison(this.product, null);
      else this.addToProductComparison(this.product, null, true);
    },
  },
};
</script>
