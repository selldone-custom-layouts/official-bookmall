<!--
  Reading Room: the top of the product page (bookmall-design/a/product.html and product-digital.html; DESIGN.md
  "Product page"). Three columns on a desktop:

  1. the gallery: vertical thumbnails (the 128 px copies) beside the large cover on a tinted plate (the photo inside
     its box, never cropped); a book with many photos scrolls its thumbnails inside the column;
  2. the story: the category, the name, the author (the listing searched for that name) and the publisher (the brand's
     listing), the reviews line (never stars without reviews), Save and Compare, FORMAT (the product's real variants:
     the chosen one ringed and tinted; hidden when the product has none; a file product shows its edition line
     "Ebook · PDF" / "Audiobook · MP3 file" from its own type, files and spec), "At a glance" (the product's own spec
     rows) and the first paragraph of its own article;
  3. the buy box, which stays in view while the left side scrolls (it spans the grid's rows): the chosen seller's
     price, struck price and saving, the stock ("N in stock" / "Out of stock"), the sellers as selectable rows
     (RrSellerOffers), "Add to basket" (then − n in basket + in place, LyPdAdd), the shop's own delivery ways, the
     product's own returns days and the way to pay. A file product has no stock count and no delivery lines.

  The sections under the gallery and the story come in the default slot (LyProductTabs), left of the buy box.
  On a phone: one column, the gallery swipes, and a buy bar floats at the foot while the Add control is out of view.

  Every behaviour is Selldone's SProductOverview (through Kalio's): the chosen variant, each seller's offer for it, the
  store, the basket line. A product that needs more than a count (a service, a valuation form, extra pricing, a
  subscription) keeps Selldone's own buy section here.
-->
<template>
  <div :style="{ '--rr-pd-top': stickTop + 'px' }" class="rr-pd">
    <!-- 1. gallery -->
    <div :class="['rr-gal', { 'rr-is-solo': photos.length < 2 }]">
      <div v-if="photos.length > 1" :aria-label="t('rr.pd.photos', 'Photos')" class="rr-gal-thumbs">
        <button
          v-for="(ph, i) in photos"
          :key="ph.src"
          :aria-current="i === at ? 'true' : 'false'"
          :aria-label="t('rr.pd.photoN', 'Photo {n} of {total}', { n: i + 1, total: photos.length })"
          class="rr-gal-th"
          type="button"
          @click="at = i"
        >
          <img :src="ph.thumb" alt="" height="128" loading="eager" width="128" @error="thumbFull($event, ph)" @load="thumbCheck($event, ph)" />
        </button>
      </div>
      <div class="rr-gal-main" @touchend.passive="swipeEnd" @touchstart.passive="swipeStart">
        <span v-if="flag" class="rr-tag rr-gal-flag"><rr-icon v-if="flag.icon" :name="flag.icon" :size="14" />{{ flag.label }}</span>
        <img v-if="photo" :key="photo.src" :alt="photo.alt" :src="photo.src" decoding="async" height="900" loading="eager" width="900" />
        <span v-if="photos.length > 1" class="rr-tag rr-tag-line rr-gal-count">{{ at + 1 }} / {{ photos.length }}</span>
        <div v-if="photos.length > 1" class="rr-gal-nav">
          <button :aria-label="t('rr.pd.photoPrev', 'Previous photo')" class="rr-icon-btn" type="button" @click="step(-1)"><rr-icon name="chevLeft" /></button>
          <button :aria-label="t('rr.pd.photoNext', 'Next photo')" class="rr-icon-btn" type="button" @click="step(1)"><rr-icon name="chevRight" /></button>
        </div>
      </div>
    </div>

    <!-- 2. the story column -->
    <div class="rr-pd-story">
      <p v-if="cat" class="rr-eyebrow">
        <router-link :to="catTo(cat)"><bdi>{{ catName }}</bdi></router-link>
      </p>
      <h1 class="rr-pd-title"><bdi>{{ $product.title }}</bdi></h1>
      <p v-if="author || brand" class="rr-pd-by" data-shop-text>
        <template v-if="author">{{ t("rr.pd.by", "by") }} <router-link :to="authorTo"><bdi>{{ author }}</bdi></router-link></template
        ><template v-if="author && brand"> · </template
        ><router-link v-if="brand" :to="brandTo"><bdi>{{ brand }}</bdi></router-link>
      </p>
      <p v-if="!has_original_warranty" class="rr-pd-warn">{{ $t("product_info.fake") }}</p>
      <div class="rr-pd-rate">
        <template v-if="rated">
          <span :style="{ '--k-rate': $product.rate }" class="k-stars"></span>
          <a href="#reviews" @click.prevent="goReviews">{{ t("rr.pd.reviewsN", { one: "{n} review", other: "{n} reviews" }, { n: Number($product.rate_count) }) }}</a>
        </template>
        <template v-else>
          <span aria-hidden="true" class="rr-stars"><rr-icon v-for="n in 5" :key="n" :size="16" name="star" /></span>
          <span>{{ t("rr.pd.noReviews", "No reviews yet") }}</span><span aria-hidden="true" class="rr-dot"></span>
          <a href="#reviews" @click.prevent="goReviews">{{ kind === "print" ? t("rr.pd.rateBook", "Rate this book") : t("rr.pd.rateThis", "Rate this") }}</a>
        </template>
      </div>
      <div class="rr-pd-acts">
        <button :aria-pressed="isSaved ? 'true' : 'false'" class="rr-chip" type="button" @click="save">
          <rr-icon :name="isSaved ? 'heartFill' : 'heart'" :size="16" /><span>{{ isSaved ? t("rr.pd.saved", "Saved") : t("rr.pd.save1", "Save") }}</span>
        </button>
        <button :aria-pressed="comparing ? 'true' : 'false'" class="rr-chip" type="button" @click="toggleCompare">
          <rr-icon :size="16" name="compare" /><span>{{ comparing ? t("rr.pd.inCompare", "In compare") : t("rr.card.compare", "Compare") }}</span>
        </button>
        <a v-if="comparing" class="rr-chip" href="#" @click.prevent="compareNow">{{ t("rr.pd.openCompare", "Open compare") }}<rr-icon :size="16" name="arrowRight" /></a>
        <a v-if="digital && files.sample" class="rr-chip" href="#rr-files" @click.prevent="goFiles"><rr-icon :size="16" name="download" />{{ t("rr.pd.sample", "Download a sample") }}</a>
      </div>

      <!-- FORMAT: the product's real variants -->
      <div v-if="tiles.length" class="rr-pd-block">
        <div class="rr-pd-label">
          <h2 :id="uid + '-fmt'">{{ dimWord }}</h2>
          <span v-if="currentLabel"><bdi>{{ currentLabel }}</bdi></span>
        </div>
        <div :aria-labelledby="uid + '-fmt'" class="rr-fopts" role="radiogroup">
          <button
            v-for="tl in tiles"
            :key="tl.v.id"
            :aria-checked="current_variant && current_variant.id === tl.v.id ? 'true' : 'false'"
            :data-variant="tl.v.id"
            class="rr-fopt"
            role="radio"
            type="button"
            @click="current_variant = tl.v"
          >
            <span class="rr-fopt-ic"><i v-if="tl.swatch" :style="{ background: tl.swatch }" aria-hidden="true" class="rr-fopt-sw"></i><rr-icon v-else :size="18" name="book" /></span>
            <span
              ><b><bdi>{{ tl.label }}</bdi></b
              ><small v-if="tl.stock && tl.from !== null">{{ tl.many ? t("rr.pd.from", "From") + " " : "" }}<strong class="money">{{ money(tl.from) }}</strong></small
              ><small v-else-if="!tl.stock">{{ t("rr.stock.out", "Out of stock") }}</small></span
            >
          </button>
        </div>
      </div>
      <div v-else-if="product_variants.length" class="rr-pd-block rr-sd-variants">
        <s-product-section-variants v-model:current-variant="current_variant" v-model:filter="filter" v-model:selection-values="selection_values"></s-product-section-variants>
      </div>

      <!-- a file product: the edition you buy -->
      <div v-if="digital" class="rr-pd-block">
        <div class="rr-pd-label">
          <h2>{{ t("rr.pd.edition", "Edition") }}</h2>
          <span>{{ kindName }}</span>
        </div>
        <div class="rr-dfmt">
          <span class="rr-dfmt-ic"><rr-icon :name="kind === 'audio' ? 'audio' : 'ebook'" :size="22" /></span>
          <span
            ><b>{{ editionLine }}</b
            ><small v-if="files.size">{{ t("rr.pd.fileSize", "File size: {size}", { size: files.size }) }}</small
            ><span class="rr-dfmt-tags"
              ><span class="rr-tag">{{ t("rr.pd.tagDownload", "Download after payment") }}</span><span class="rr-tag">{{ t("rr.pd.tagNoShip", "No shipping") }}</span></span
            ></span
          >
        </div>
      </div>

      <div v-if="glance.length" class="rr-pd-block" data-shop-text>
        <div class="rr-pd-label"><h2>{{ t("rr.pd.glance", "At a glance") }}</h2></div>
        <div class="rr-facts">
          <div v-for="f in glance" :key="f.label" class="rr-fact">
            <span class="rr-fact-ic"><rr-icon :name="f.icon" :size="18" /></span>
            <span class="rr-fact-t"
              ><small><bdi>{{ f.label }}</bdi></small
              ><b :title="f.value"><bdi>{{ f.value }}</bdi></b></span
            >
          </div>
        </div>
      </div>

      <div v-if="premise || tags.length" class="rr-pd-block">
        <div class="rr-pd-label"><h2>{{ t("rr.pd.story", "The story") }}</h2></div>
        <p v-if="premise" class="rr-premise" data-shop-text>{{ premise }}</p>
        <div v-if="tags.length" class="rr-pd-tags">
          <router-link v-for="tg in tags" :key="tg" :to="tagTo(tg)" class="rr-chip">{{ tagLabel(tg) }}</router-link>
        </div>
      </div>
    </div>

    <!-- 3. the buy box -->
    <aside :aria-label="kind === 'print' ? t('rr.pd.buyAria', 'Buy this book') : t('rr.pd.buyAriaD', 'Buy this')" class="rr-buy-col">
      <div class="rr-panel rr-buy">
        <div v-if="isSubscription" class="rr-sd-sub">
          <s-subscription-price-select v-model="selected_subscription_price" :disabled="!$product.quantity" :subscription-prices="subscription_prices" return-object></s-subscription-price-select>
        </div>
        <template v-else>
          <div class="rr-buy-price">
            <span class="rr-now money">{{ money(pv.now) }}</span><s v-if="pv.was" class="money">{{ money(pv.was) }}</s>
          </div>
          <p class="rr-buy-save">{{ saveLine }}</p>
          <p v-if="dealEndsAt" class="rr-buy-deal"><rr-icon :size="17" name="clock" />{{ t("rr.pd.dealEnds", "Deal ends in") }}{{ " " }}<bakini-deal-clock :end="dealEndsAt" mode="bare" /></p>
        </template>
        <s-product-section-tax></s-product-section-tax>
        <p v-if="digital" class="rr-buy-stock rr-is-file"><rr-icon :size="17" name="download" />{{ t("rr.pd.fileReady", "Ready to download after payment") }}</p>
        <p v-else :class="['rr-buy-stock', { 'rr-is-out': stock <= 0 }]">
          <i aria-hidden="true"></i>{{ stock > 0 ? t("rr.stock.n", "{n} in stock", { n: stock }) : t("rr.stock.out", "Out of stock") }}
        </p>

        <!-- who sells it: every seller's offer for the chosen format -->
        <rr-seller-offers
          v-if="vendor_products && vendor_products.length"
          v-model="selected_vendor_product_id"
          :digital="digital"
          :vendor-products="vendor_products"
          force-show-all
          @change="changeVendor"
        />

        <div class="rr-sd-more">
          <s-product-section-service v-model:preferences="preferences"></s-product-section-service>
          <s-product-section-valuation
            v-if="preferences && preferences.valuation"
            :correspondingBasketItem="corresponding_basket_item"
            :current-variant="current_variant"
            :preferences="preferences"
          ></s-product-section-valuation>
          <s-product-section-extra-pricings
            :current-variant="current_variant"
            :preferences="preferences"
            :quantity="corresponding_basket_item?.count"
            :selected-vendor-product="selected_vendor_product"
            @select="(val) => $refs.buy_section?.triggerBuyButton(val.min)"
          ></s-product-section-extra-pricings>
        </div>

        <div id="rr-pd-add" ref="add" class="rr-buy-cta">
          <ly-pd-add v-if="simple" :needs-choice="needsChoice" :offer="selected_vendor_product || null" :product="$product" :variant="current_variant" size="lg" />
          <s-product-section-buy-button
            v-else
            ref="buy_section"
            :can-buy="canBuy"
            :current-variant="current_variant"
            :hss-sticky-but-button="false"
            :preferences="preferences"
            :quick-buy-mode="quickBuyMode"
            :selected-subscription-price="selected_subscription_price"
            :selected-vendor-product="selected_vendor_product"
            class="rr-sd-buy"
          ></s-product-section-buy-button>
        </div>

        <div v-if="notes.length" class="rr-buy-notes">
          <p v-for="nt in notes" :key="nt.key" class="rr-note">
            <rr-icon :name="nt.icon" /><span
              ><b v-if="nt.title"><bdi>{{ nt.title }}</bdi></b
              ><template v-if="!nt.title">{{ nt.line }}</template
              ><span v-else-if="nt.line" class="rr-muted"><bdi>{{ nt.line }}</bdi></span></span
            >
          </p>
          <router-link v-if="moreWays" :to="{ name: 'RrDelivery' }" class="rr-link-arrow rr-buy-ways">{{ t("rr.ftr.allWays", "Every delivery way") }}<rr-icon :size="16" name="arrowRight" /></router-link>
        </div>

        <div v-if="seller" class="rr-buy-visit">
          <router-link :to="vendorTo(seller)" class="rr-seller-chip"
            ><span :class="['rr-seller-logo', { 'rr-is-loaded': sellerLogoOk === seller.id }]" aria-hidden="true"
              >{{ vendorInitials(seller) }}<img v-if="vendorIcon(seller)" :key="seller.id" :src="vendorIcon(seller)" alt="" height="26" width="26" @error="$event.target.remove()" @load="sellerLogoOk = seller.id" /></span
            ><span class="rr-buy-visit-t">{{ t("rr.pd.visitSeller", "Visit {name}'s shop", { name: seller.name }) }}</span></router-link
          >
        </div>
      </div>
    </aside>

    <!-- the product's sections (about, pros and cons, reviews) under the gallery and the story, so the buy box beside
         them stays in view while they scroll (the page passes LyProductTabs in this slot) -->
    <div v-if="$slots.default" class="rr-pd-rest"><slot /></div>

    <!-- The phone's buy bar, while the Add control is out of view. -->
    <teleport to="body">
      <div class="ly ly-layers rr-fbar-layer">
        <div :aria-hidden="barOn ? undefined : 'true'" :aria-label="t('rr.pd.buyBar', 'Buy bar')" :class="['rr-fbar', { 'rr-is-away': !barOn }]" :inert="barOn ? null : ''">
          <div class="rr-fbar-p">
            <b class="money">{{ money(pv.now) }}</b><small><bdi>{{ barLine }}</bdi></small>
          </div>
          <ly-pd-add v-if="simple" :needs-choice="needsChoice" :offer="selected_vendor_product || null" :product="$product" :variant="current_variant" compact />
          <button v-else class="rr-btn rr-btn-primary" type="button" @click="toAdd">{{ t("rr.pd.buyOptions", "Buying options") }}</button>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script>
import KalioProductOverview from "../../kalio/product/KalioProductOverview.vue";
import BakiniDealClock from "../../bakini/BakiniDealClock.vue";
import LyPdAdd from "./LyPdAdd.vue";
import RrIcon from "../room/shell/RrIcon.vue";
import RrSellerOffers from "../room/RrSellerOffers.vue";
import { catalogueRoute } from "../../kalio/kalio-catalog";
import { colourName, dealEnd, moneyOf, saved, swatchBg, toggleSaved, variantDimension } from "../../bakini/bakini";
import { vendorIcon, vendorInitials, vendorTo } from "../room/rr-market";
import { wayNote } from "../room/rr";
import { HOME, home, loadTags, tagLabel, tagTo } from "../room/home/rr-home";
import { catOf, catTitle, catTo, deliveryWays, ly, money, payName, priceView, shopFacts, specValue } from "../ly";
import { bookKind, fileFacts, galleryOf, glanceOf, premiseOf, sortOffers } from "./pd";
import { currentCurrency } from "../../region-switcher/region";
import { t } from "../../kalio/i18n/kalio-i18n";

let n = 0;

export default {
  name: "LyProductOverview",
  extends: KalioProductOverview,
  components: { BakiniDealClock, LyPdAdd, RrIcon, RrSellerOffers },
  emits: ["reviews", "seller"],

  data() {
    return { at: 0, barOn: false, stickTop: 16, sellerLogoOk: 0, uid: "rr-pd-" + ++n, ly, home };
  },

  computed: {
    currency() {
      return currentCurrency();
    },
    cat() {
      return this.$product?.category || catOf(this.$product?.category_id);
    },
    catName() {
      return catTitle(this.cat);
    },
    /* print, ebook or audio: from the product's own type, files and spec */
    kind() {
      return bookKind(this.$product);
    },
    digital() {
      return this.$product?.type === "FILE";
    },
    kindName() {
      if (this.kind === "audio") return t("rr.fmt.audio", "Audiobook");
      if (this.kind === "ebook") return t("rr.fmt.ebook", "Ebook");
      return "";
    },
    files() {
      return fileFacts(this.$product);
    },
    /* "Ebook · PDF" / "Audiobook · MP3 file" */
    editionLine() {
      const f = this.files.type;
      const file = !f ? "" : this.kind === "audio" ? t("rr.pd.fileOf", "{type} file", { type: f }) : f;
      return [this.kindName, file].filter(Boolean).join(" · ");
    },
    author() {
      return specValue(this.$product, "Author") || String(this.$product?.title_en || "").replace(/^by\s+/i, "").trim();
    },
    authorTo() {
      return { name: window.$storefront.routes.SHOP_PAGE, query: { search: this.author } };
    },
    brand() {
      return String(this.$product?.brand || "").trim();
    },
    brandTo() {
      return catalogueRoute({ brand: this.brand });
    },
    rated() {
      return Number(this.$product.rate_count) > 0 && Number(this.$product.rate) > 0;
    },
    /* the chosen seller's offer when the product has sellers (its own price and saving), else the product's */
    pv() {
      void this.currency;
      const vp = this.selected_vendor_product;
      return vp ? priceView(this.shop || this.$shop, vp, null) : priceView(this.shop || this.$shop, this.$product, this.current_variant);
    },
    seller() {
      return this.selected_vendor_product?.vendor || null;
    },
    saveLine() {
      const s = this.seller?.name;
      if (this.pv.save > 0) {
        const v = { amount: money(this.pv.save), n: this.pv.off, seller: s };
        return s ? t("rr.pd.youSaveWith", "You save {amount} ({n}%) with {seller}", v) : t("rr.pd.youSave", "You save {amount} ({n}%)", v);
      }
      const f = this.formatLabel;
      if (f && s) return t("rr.pd.formatFrom", "{format} from {seller}", { format: f, seller: s });
      return f || "";
    },
    dealEndsAt() {
      return dealEnd(this.$product, this.current_variant);
    },
    photos() {
      return galleryOf(this.$product, this.current_variant);
    },
    photo() {
      return this.photos[Math.min(this.at, this.photos.length - 1)] || null;
    },
    /* the chosen seller's own stock for the chosen format; without sellers, the format's (or the product's) */
    stock() {
      const vp = this.selected_vendor_product;
      const q = vp ? vp.quantity : this.current_variant ? this.current_variant.quantity : this.$product.quantity;
      return Number(q) || 0;
    },
    tags() {
      const id = this.$product?.id;
      return Object.keys(this.home.byTag).filter((k) => (this.home.byTag[k] || []).includes(id));
    },
    /* the plate's flag: the edition of a file product; "Out of stock"; else "New release" when the book has that tag */
    flag() {
      if (this.digital) return this.kindName ? { icon: this.kind === "audio" ? "audio" : "ebook", label: this.kindName } : null;
      const offers = (this.$product.vendor_products || []).filter((o) => o.enable !== false);
      const none = offers.length ? offers.every((o) => !(o.quantity > 0)) : !(Number(this.$product.quantity) > 0);
      if (none) return { icon: "", label: t("rr.stock.out", "Out of stock") };
      const fresh = this.tags.find((k) => k.toLowerCase() === String(HOME.tags.fresh).toLowerCase());
      return fresh ? { icon: "", label: tagLabel(fresh) } : null;
    },
    enabledVariants() {
      return this.product_variants.filter((v) => v.enable !== false && v.enable !== 0);
    },
    dimension() {
      return variantDimension(this.enabledVariants);
    },
    dimWord() {
      const k = this.dimension?.key;
      if (k === "color") return t("rr.pd.colour", "Colour");
      if (k === "type") return t("rr.pd.format", "Format");
      const w = this.dimension?.word || t("rr.pd.option", "Option");
      return w.charAt(0).toUpperCase() + w.slice(1);
    },
    /* One dimension: a pill per variant with the cheapest price among the sellers that have it in stock. */
    tiles() {
      void this.currency;
      const d = this.dimension;
      if (!d || d.key === "mixed") return [];
      const all = (this.$product.vendor_products || []).filter((o) => o.enable !== false);
      return this.enabledVariants.map((v) => {
        const offers = all.filter((o) => o.variant_id === v.id);
        const ins = sortOffers(offers).filter((o) => o.quantity > 0);
        let from = null;
        let stock = false;
        if (offers.length) {
          stock = ins.length > 0;
          if (stock) from = priceView(this.shop || this.$shop, ins[0], null).now;
        } else {
          stock = Number(v.quantity) > 0;
          from = moneyOf(this.shop, this.$product, v, this.currency).now;
        }
        return {
          v,
          swatch: d.key === "color" ? swatchBg(v.color) : null,
          label: d.key === "color" ? colourName(v.color) || t("rr.pd.colour", "Colour") : v[d.key],
          from,
          stock,
          many: ins.length > 1,
        };
      });
    },
    currentLabel() {
      const x = this.tiles.find((y) => this.current_variant && y.v.id === this.current_variant.id);
      return x ? x.label : "";
    },
    /* the format in words: the chosen variant, the file edition, else the product's own Format row */
    formatLabel() {
      return this.currentLabel || this.kindName || specValue(this.$product, "Format");
    },
    glance() {
      return glanceOf(this.$product, this.kind, this.currentLabel);
    },
    premise() {
      return premiseOf(this.$product);
    },
    needsChoice() {
      return this.product_variants.length > 0 && !this.current_variant;
    },
    /* A plain book (print, or a file not bought yet): the Layout's add control; anything Selldone's own button
       knows more about (a service, a valuation, extra pricing, a subscription, a file already bought) keeps it. */
    simple() {
      const p = this.$product;
      if (!p || this.isSubscription) return false;
      const type = p.type || "PHYSICAL";
      if (type !== "PHYSICAL" && !(type === "FILE" && !p.buy_file)) return false;
      if (this.preferences && (this.preferences.valuation || this.preferences.service)) return false;
      if (p.valuation || (p.extra_pricings && p.extra_pricings.length)) return false;
      return true;
    },
    comparing() {
      return (this.$store.getters.getProductsComparison || []).some((p) => p.id === this.$product.id);
    },
    isSaved() {
      return saved[this.$product.id] ?? !!this.$product.wishlist;
    },
    ways() {
      return this.digital ? [] : deliveryWays(this.shop || this.$shop);
    },
    moreWays() {
      return this.ways.length > 3;
    },
    /* the notes under the button: only what the shop and the product really say */
    notes() {
      void this.currency;
      const out = [];
      if (this.digital) {
        out.push({ key: "dl", icon: "download", title: t("rr.pd.noteDownload", "Download from your order page"), line: t("rr.pd.noteDownloadP", "The file is there once the order is paid.") });
        out.push({ key: "noship", icon: "truck", title: "", line: t("rr.pd.noteNoShip", "Nothing is posted, so there is no shipping charge") });
        return out;
      }
      for (const w of this.ways.slice(0, 3)) {
        const fee = w.free ? t("rr.pd.wayFree", "Free") : w.fee > 0 ? money(w.fee) : "";
        const over = w.freeOver ? t("rr.pd.wayFreeOver", "Free on orders over {amount}", { amount: money(w.freeOver, true) }) : "";
        out.push({ key: "way-" + w.id, icon: w.pickup ? "store" : "truck", title: w.title, line: [wayNote(w, t), fee, over].filter(Boolean).join(" · ") });
      }
      const days = Number(this.$product.return_warranty) || 0;
      if (days > 0) out.push({ key: "ret", icon: "returns", title: "", line: t("rr.pd.returnsDays", { one: "Returns accepted within {n} day", other: "Returns accepted within {n} days" }, { n: days }) });
      const f = shopFacts(this.shop || this.$shop);
      if (f.gateway && payName(f.gateway)) out.push({ key: "pay", icon: "lock", title: payName(f.gateway), line: f.gateway.description || "" });
      return out;
    },
    barLine() {
      return [this.formatLabel, this.seller?.name].filter(Boolean).join(" · ");
    },
  },

  watch: {
    "$product.id"() {
      this.at = 0;
    },
    "current_variant.id"() {
      this.at = 0;
    },
    "photos.length"(len) {
      if (this.at >= len) this.at = 0;
    },
    /* the page shows the chosen seller's other books */
    "seller.id": {
      handler() {
        this.$emit("seller", this.seller);
      },
      immediate: true,
    },
  },

  mounted() {
    loadTags();
    document.documentElement.classList.add("rr-pd-on");
    this.onScroll = () => {
      if (this.raf) return;
      this.raf = requestAnimationFrame(() => {
        this.raf = 0;
        this.measure();
      });
    };
    window.addEventListener("scroll", this.onScroll, { passive: true });
    window.addEventListener("resize", this.onScroll, { passive: true });
    this.$nextTick(() => this.measure());
    this.timer = setTimeout(() => this.measure(), 600);
  },

  beforeUnmount() {
    document.documentElement.classList.remove("rr-pd-on");
    window.removeEventListener("scroll", this.onScroll);
    window.removeEventListener("resize", this.onScroll);
    if (this.raf) cancelAnimationFrame(this.raf);
    clearTimeout(this.timer);
  },

  methods: {
    t,
    money,
    catTo,
    tagTo,
    tagLabel,
    vendorTo,
    vendorInitials,
    vendorIcon(v) {
      return vendorIcon(v);
    },

    /* The seller chosen for the format on show: the basket line's seller when this format is in the basket; else
       the seller already chosen, when it has this format in stock; else the first row (in stock, cheapest). */
    assignVendor() {
      const rows = sortOffers(this.vendor_products || []);
      const line = this.corresponding_basket_item;
      const prev = (this.$product.vendor_products || []).find((o) => o.id === this.selected_vendor_product_id);
      let id = line && rows.some((o) => o.id === line.vendor_product_id) ? line.vendor_product_id : null;
      if (!id && prev) id = rows.find((o) => o.vendor_id === prev.vendor_id && o.quantity > 0)?.id || null;
      if (!id && rows.length) id = rows[0].id;
      this.selected_vendor_product_id = id;
    },

    /* Choosing another seller only changes the page's choice. A basket line is never moved without being asked:
       LyPdAdd says what the basket holds and offers "Buy from <seller> instead". Selldone's own buy section (a
       service, a valuation…) has no such note, so there the line follows the seller as before. */
    changeVendor() {
      if (this.simple) return;
      KalioProductOverview.methods.changeVendor.call(this);
    },

    /* the header's own height when it stays at the top of the window (the buy box and the gallery stick under it),
       and whether the phone's buy bar shows: only while the main Add control is out of view */
    measure() {
      let top = 0;
      document.querySelectorAll(".ly-hdrwrap, .ly-hdrwrap header, header.hdr, .rr-hd, .rr-hdwrap").forEach((el) => {
        const cs = getComputedStyle(el);
        if (cs.position !== "sticky" && cs.position !== "fixed") return;
        const r = el.getBoundingClientRect();
        if (r.height > 0 && r.height < window.innerHeight / 2 && r.top <= 1 && r.bottom > top) top = r.bottom;
      });
      const next = Math.round(top) + 16;
      if (Math.abs(next - this.stickTop) > 1) this.stickTop = next;

      const add = this.$refs.add;
      const phone = window.innerWidth <= 760;
      let on = false;
      if (phone && add) {
        const r = add.getBoundingClientRect();
        on = !(r.bottom > top && r.top < window.innerHeight);
      }
      if (on !== this.barOn) this.barOn = on;
      document.documentElement.classList.toggle("rr-fbar-on", phone);
    },

    step(d) {
      const len = this.photos.length;
      if (len) this.at = (this.at + d + len) % len;
    },
    swipeStart(e) {
      const p = e.changedTouches?.[0];
      this.sx = p ? p.clientX : null;
      this.sy = p ? p.clientY : null;
    },
    swipeEnd(e) {
      const p = e.changedTouches?.[0];
      if (!p || this.sx == null) return;
      const dx = p.clientX - this.sx;
      const dy = p.clientY - this.sy;
      this.sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) this.step(dx < 0 ? 1 : -1);
    },
    /* a thumbnail whose 128 px copy is missing or empty takes the photo itself */
    thumbFull(e, ph) {
      if (e.target.src !== ph.src) e.target.src = ph.src;
    },
    thumbCheck(e, ph) {
      if (e.target.naturalWidth <= 1) this.thumbFull(e, ph);
    },

    goReviews() {
      this.$emit("reviews");
    },
    goFiles() {
      document.getElementById("rr-files")?.scrollIntoView({ behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? "auto" : "smooth", block: "start" });
    },
    save() {
      toggleSaved(this, this.$product);
    },
    /* Selldone's own comparison list: in or out */
    toggleCompare() {
      if (this.comparing) this.removeFromProductComparison(this.$product, null);
      else this.addToProductComparison(this.$product, this.current_variant, true);
    },
    /* Open the Layout's compare page: what the shopper already compares, this book first; with nothing else yet,
       two of its own category's best sellers beside it. */
    compareNow() {
      if (!this.comparing) this.addToProductComparison(this.$product, this.current_variant, true);
      const stored = (this.$store.getters.getProductsComparison || []).map((p) => ({ p: p.id, v: p.variant?.id || null }));
      let refs = stored.filter((r) => r.p !== this.$product.id);
      refs.unshift({ p: this.$product.id, v: this.current_variant?.id || null });
      if (refs.length < 2) {
        const mates = this.ly.products
          .filter((p) => p.category_id === this.$product.category_id && p.id !== this.$product.id)
          .sort((a, b) => (b.sells || 0) - (a.sells || 0))
          .slice(0, 2);
        refs = refs.concat(mates.map((p) => ({ p: p.id, v: null })));
      }
      const list = refs
        .slice(0, 4)
        .map((r) => `p${r.p}${r.v ? `v${r.v}` : ""}`)
        .join("_");
      this.$router.push({ name: window.$storefront.routes.COMPARISON_PAGE, query: { list } });
    },
    toAdd() {
      this.$refs.add?.scrollIntoView({ behavior: "smooth", block: "center" });
    },
  },
};
</script>
