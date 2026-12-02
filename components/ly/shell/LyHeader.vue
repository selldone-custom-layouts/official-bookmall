<!--
  Regent: the tool superstore's header (design depot.js header(), after acmetools.com's):

  - the service strip on the brand colour: door delivery (the truck way, in the shop's own words), pickup (only when
    the shop has a pickup point, with its city) and pay on delivery (only with a cash-on-delivery gateway or way);
    on the end side Track order, Pickup point, Help and the language & currency pill;
  - the header: the wrench glyph and the shop's wordmark, the wide search (suggestions from the live catalogue while
    typing: name, SKU, brand and spec; Enter opens every result), the account ("Welcome · Sign in | New account", or
    the shopper's name) and the cart with its count and total;
  - the navigation row: "Shop all" (a mega menu: every department with its own image; beside the one pointed at, quick
    links from its products' own specification and its first tools), "Brands" (the products' own brands), the Deals
    and What's new pills, the departments that fit on one row and "All departments";
  - phone (≤ 979 px): the menu button, the wordmark, the account and the cart; the search under them; the menu is a
    panel from the start side (Deals, Brands, the departments, help, sign in, language & currency). No bottom bar.

  Every layer opens on a click and closes on a second click, Esc, a click outside or a page change (ly.ts layers).
-->
<template>
  <div v-if="!$store.getters.getIsNative" class="ly ly-hdrwrap rr-hdrwrap">
    <a class="skip" href="#main" @click.prevent="skip">{{ t("ly.hdr.skip", "Skip to content") }}</a>

    <div class="rr-util">
      <div class="wrap rr-util-in">
        <ul class="rr-perks">
          <li v-if="doorWay"><ly-icon :name="wayIcon(doorWay.type)" /><span>{{ doorLine }}</span></li>
          <li v-if="point" class="rr-hide-sm"><ly-icon name="store" /><span>{{ pickupLine }}</span></li>
          <li v-if="cod" class="rr-hide-sm"><ly-icon name="cash" /><span>{{ t("rr.hdr.payOnDelivery", "Pay on delivery") }}</span></li>
        </ul>
        <nav :aria-label="t('rr.hdr.serviceNav', 'Shop services')" class="rr-util-r">
          <template v-for="m in merchantLinks" :key="m.key">
            <router-link v-if="m.to" :to="m.to" class="rr-hide-sm rr-hide-md" data-shop-text><bdi>{{ m.title }}</bdi></router-link>
            <a v-else :href="m.href" class="rr-hide-sm rr-hide-md" data-shop-text><bdi>{{ m.title }}</bdi></a>
          </template>
          <router-link :to="ordersTo" class="rr-hide-sm"><ly-icon name="order" />{{ t("rr.hdr.track", "Track order") }}</router-link>
          <router-link v-if="point" :to="{ name: 'RrPickup' }" class="rr-hide-sm"><ly-icon name="pin" />{{ t("rr.hdr.pickupPoint", "Pickup point") }}</router-link>
          <router-link :to="{ name: 'ShopFAQ' }" class="rr-hide-sm"><ly-icon name="info" />{{ t("rr.hdr.help", "Help") }}</router-link>
          <button
            v-if="regionOn"
            :key="regionKey"
            :aria-expanded="is('rgp') ? 'true' : 'false'"
            :aria-label="t('ly.hdr.regionAria', 'Language and currency: {value}', { value: regionShort })"
            aria-controls="rgp"
            class="rr-region rs-pick__btn"
            type="button"
            @click="toggle('rgp', $event)"
          >
            <ly-icon name="globe" /><span dir="ltr">{{ regionShort }}</span><ly-icon cls="chev" name="down" />
          </button>
        </nav>
      </div>
    </div>

    <header id="hdr" class="hdr rr-head">
      <div class="wrap rr-head-in">
        <button
          :aria-expanded="is('menu') ? 'true' : 'false'"
          :aria-label="t('ly.hdr.menu', 'Menu')"
          aria-controls="menu"
          class="rr-ib menu-btn"
          type="button"
          @click="toggle('menu', $event)"
        >
          <ly-icon name="menu" />
        </button>
        <router-link :aria-label="t('ly.logo.homeOf', '{name}, home', { name: shopName })" :to="{ path: '/' }" class="rr-logo">
          <span aria-hidden="true" class="rr-mark"><ly-icon name="store" /></span>
          <ly-logo :to="null" />
        </router-link>

        <!-- Search: suggestions while typing (the live catalogue); Enter opens every result. -->
        <div id="srch" :class="['rr-search', { open: is('srch') && !!query }]" role="search">
          <form class="rr-sf" @submit.prevent="submit()">
            <label class="sr" for="rr-q">{{ t("rr.hdr.searchLabel", "Search products, brands and sellers") }}</label>
            <input
              id="rr-q"
              ref="q"
              :placeholder="t('rr.hdr.searchPh', 'Search the marketplace')"
              :value="q"
              autocomplete="off"
              enterkeyhint="search"
              type="search"
              @focus="onFocus"
              @input="onInput($event.target.value)"
              @keydown.down.prevent="move(1)"
              @keydown.up.prevent="move(-1)"
            />
            <button :aria-label="t('ly.hdr.search', 'Search')" class="rr-sgo" type="submit"><ly-icon name="search" /></button>
          </form>
          <div v-if="is('srch') && query" class="rr-sout">
            <ul v-if="hits.length" class="srch-list" role="listbox">
              <li v-for="(p, i) in hits" :key="p.id">
                <router-link :class="{ hl: i === cursor }" :to="productTo(p)" role="option">
                  <span class="th"><img :src="thumb(p)" alt="" /></span>
                  <span class="tx"
                    ><b><bdi>{{ p.title }}</bdi></b><small><bdi>{{ catTitle(catOf(p.category_id)) }}</bdi><template v-if="p.sku"> · <span dir="ltr">{{ p.sku }}</span></template></small></span
                  >
                  <span class="money">{{ money(priceView(shop, p).now) }}</span>
                </router-link>
              </li>
            </ul>
            <p v-if="!hits.length" class="srch-hint">{{ t("ly.hdr.noMatch", "Nothing matches “{q}”. Try another word.", { q: query }) }}</p>
            <router-link v-else :to="searchTo(query)" class="srch-all">{{ t("ly.hdr.allFor", "See every result for “{q}”", { q: query }) }}<ly-icon name="arrow" /></router-link>
          </div>
        </div>

        <router-link :aria-label="vw > 1300 ? undefined : signedIn ? t('ly.hdr.account', 'Account') : t('rr.hdr.signIn', 'Sign in')" :to="accountTo" class="rr-acct">
          <ly-icon name="user" />
          <span v-if="vw > 1300" class="rr-acct-t"
            ><b>{{ signedIn ? userName : t("rr.hdr.welcome", "Welcome") }}</b><small>{{ signedIn ? t("rr.hdr.yourAccount", "Your account") : t("rr.hdr.signInNew", "Sign in | New account") }}</small></span
          >
        </router-link>
        <button
          :aria-expanded="is('drawer') ? 'true' : 'false'"
          :aria-label="t('ly.hdr.bagAria', { one: 'Bag, {n} piece', other: 'Bag, {n} pieces' }, { n: units })"
          aria-controls="drawer"
          class="rr-cart bag-btn"
          type="button"
          @click="toggle('drawer', $event)"
        >
          <span class="rr-cart-i"><ly-icon name="cart" /><span v-if="units" class="count">{{ units > 99 ? "99+" : units }}</span></span>
          <span v-if="vw > 1100" class="rr-cart-t"><b>{{ t("rr.hdr.myCart", "My cart") }}</b><small class="money">{{ money(cartTotal) }}</small></span>
        </button>
      </div>

      <nav :aria-label="t('rr.hdr.depts', 'Shop departments')" class="rr-nav">
        <div class="wrap rr-nav-in">
          <button :aria-expanded="is('dd-shop') ? 'true' : 'false'" aria-controls="dd-shop" class="rr-all" type="button" @click="toggle('dd-shop', $event)">
            <ly-icon name="grid" />{{ t("rr.hdr.shopAll", "Departments") }}<ly-icon cls="chev" name="down" />
          </button>
          <button v-if="brandList.length" :aria-expanded="is('dd-brands') ? 'true' : 'false'" aria-controls="dd-brands" class="rr-all rr-brands-btn" type="button" @click="toggle('dd-brands', $event)">
            <ly-icon name="tag" />{{ t("rr.hdr.brands", "Brands") }}<ly-icon cls="chev" name="down" />
          </button>
          <router-link v-if="market.vendors.length" :to="{ name: 'RrSellers' }" class="rr-pill"><ly-icon name="store" />{{ t("rr.hdr.sellers", "Sellers") }}</router-link>
          <router-link :to="dealsTo" class="rr-pill deals"><ly-icon name="tag" />{{ t("ly.hdr.deals", "Deals") }}</router-link>
          <router-link :to="newTo" class="rr-pill new"><ly-icon name="bolt" />{{ t("rr.hdr.whatsNew", "What's new") }}</router-link>
          <div ref="row" class="rr-depts">
            <router-link v-for="c in cats" :key="c.id" :aria-current="onCat(c) ? 'page' : undefined" :to="catTo(c)"><bdi>{{ catTitle(c) }}</bdi></router-link>
          </div>
          <router-link :to="shopTo" class="rr-alld">{{ t("rr.hdr.allDepts", "All departments") }}</router-link>
        </div>

        <!-- Shop all: every department; beside the one pointed at, its quick links and first tools. -->
        <div id="dd-shop" :class="['dd', 'rr-mega', { open: is('dd-shop') }]">
          <div class="wrap rr-mega-in">
            <ul class="rr-mega-l">
              <li v-for="c in cats" :key="c.id">
                <button :aria-pressed="megaCat && megaCat.id === c.id ? 'true' : 'false'" type="button" @click="megaId = c.id" @focus="megaId = c.id" @mouseenter="megaId = c.id">
                  <span class="rr-pic"><img v-if="catImg(c)" :src="catImg(c)" alt="" loading="lazy" /></span><span><bdi>{{ catTitle(c) }}</bdi></span><ly-icon cls="chev" name="right" />
                </button>
              </li>
            </ul>
            <div v-if="megaCat" class="rr-mega-r">
              <div class="rr-mega-h">
                <p class="rr-mega-t"><bdi>{{ catTitle(megaCat) }}</bdi></p>
                <router-link :to="catTo(megaCat)" class="btn sm quiet">{{ t("rr.hdr.shopDept", "Shop the department") }}</router-link>
              </div>
              <div v-if="megaKids.length" class="rr-mega-kids">
                <router-link v-for="k in megaKids" :key="k.id" :to="catTo(k)"><span class="rr-pic"><img v-if="kidIcon(k)" :src="kidIcon(k)" alt="" loading="lazy" /></span><span><bdi>{{ catTitle(k) }}</bdi></span></router-link>
              </div>
              <div v-if="megaQuick.length" class="rr-mega-q" data-shop-text>
                <div v-for="f in megaQuick" :key="f.key">
                  <p class="rr-mega-k"><bdi>{{ f.key }}</bdi></p>
                  <router-link v-for="v in f.values" :key="v" :to="catTo(megaCat, { f: f.key + ':' + v })"><bdi>{{ v }}</bdi></router-link>
                </div>
              </div>
              <div class="rr-mega-p">
                <router-link v-for="p in megaItems" :key="p.id" :to="productTo(p)">
                  <span class="rr-pic"><img :src="full(p)" alt="" loading="lazy" /></span><span class="rr-mega-pt"><bdi>{{ p.title }}</bdi></span><b class="money">{{ money(priceView(shop, p).now) }}</b>
                </router-link>
              </div>
            </div>
          </div>
        </div>

        <!-- Brands: the brands with the most goods (eleven, with See all brands as the twelfth tile, so the rows are
             always full), each with its best seller; every brand is on the Brands page. No counts shown. -->
        <div v-if="brandList.length" id="dd-brands" :class="['dd', 'rr-brands', { open: is('dd-brands') }]">
          <div class="wrap rr-brands-in">
            <router-link v-for="b in brandMenu" :key="b.name" :to="brandTo(b.name)">
              <span class="rr-pic"><img v-if="b.top" :src="thumb(b.top)" alt="" loading="lazy" /></span><span class="rr-brand-n"><b><bdi>{{ b.name }}</bdi></b></span>
            </router-link>
            <router-link v-if="brandList.length > brandMenu.length" :to="{ name: 'RrBrands' }" class="rr-brands-all">{{ t("rr.hdr.seeAllBrands", "See all brands") }}<ly-icon name="arrow" /></router-link>
          </div>
        </div>
      </nav>
    </header>

    <teleport to="body">
      <div :dir="rtl ? 'rtl' : 'ltr'" class="ly ly-layers">
        <div v-if="regionOn" id="rgp" ref="rgp" :aria-label="t('region.title', 'Language & currency')" :class="['rgp', 'rs-pop', { open: is('rgp') }]" :style="rgpPos" role="dialog">
          <p class="dd-h">{{ regionTitle }}</p>
          <region-chips :key="regionKey" @picked="closeLayer()" />
          <p v-if="regionNote" class="rgp-note">{{ regionNote }}</p>
        </div>

        <!-- The phone menu: a panel from the start side. -->
        <nav id="menu" :aria-label="t('ly.hdr.menu', 'Menu')" :class="['panel', 'menu', 'rr-menu', { open: is('menu') }]">
          <div class="pn-hd">
            <span class="pn-t">{{ t("rr.hdr.shopAll", "Departments") }}</span>
            <button :aria-label="t('ly.hdr.closeMenu', 'Close menu')" class="ibtn x" type="button" @click="closeLayer()"><ly-icon name="close" /></button>
          </div>
          <div class="rr-menu-top">
            <router-link :to="dealsTo" class="rr-pill deals"><ly-icon name="tag" />{{ t("ly.hdr.deals", "Deals") }}</router-link>
            <router-link :to="newTo" class="rr-pill new"><ly-icon name="bolt" />{{ t("rr.hdr.whatsNew", "What's new") }}</router-link>
            <router-link v-if="brandList.length" :to="{ name: 'RrBrands' }" class="rr-pill"><ly-icon name="layers" />{{ t("rr.hdr.brands", "Brands") }}</router-link>
            <router-link v-if="market.vendors.length" :to="{ name: 'RrSellers' }" class="rr-pill"><ly-icon name="store" />{{ t("rr.hdr.sellers", "Sellers") }}</router-link>
          </div>
          <p class="rr-menu-h">{{ t("rr.hdr.departments", "Departments") }}</p>
          <ul class="pn-list rr-menu-cats">
            <li v-for="c in menuCats" :key="c.id">
              <router-link :to="catTo(c)">
                <span class="th"><img v-if="catImg(c)" :src="catImg(c)" alt="" loading="lazy" /></span><span><bdi>{{ catTitle(c) }}</bdi></span><ly-icon cls="chev" name="right" />
              </router-link>
            </li>
            <li v-if="menuRest.length">
              <button :aria-expanded="moreOpen ? 'true' : 'false'" class="pn-more" type="button" @click="moreOpen = !moreOpen">
                <span class="th"><ly-icon :name="moreOpen ? 'up' : 'down'" /></span
                ><span>{{ moreOpen ? t("ly.hdr.fewer", "Show fewer") : t("ly.hdr.showMore", "Show more") }}</span>
              </button>
            </li>
          </ul>
          <p class="rr-menu-h">{{ t("rr.hdr.help", "Help") }}</p>
          <ul class="rr-menu-links">
            <li v-for="m in merchantLinks" :key="m.key">
              <router-link v-if="m.to" :to="m.to"><ly-icon name="link" /><bdi>{{ m.title }}</bdi></router-link>
              <a v-else :href="m.href"><ly-icon name="link" /><bdi>{{ m.title }}</bdi></a>
            </li>
            <li><router-link :to="ordersTo"><ly-icon name="order" />{{ t("rr.hdr.track", "Track order") }}</router-link></li>
            <li v-if="point"><router-link :to="{ name: 'RrPickup' }"><ly-icon name="store" />{{ t("rr.hdr.pickupPoint", "Pickup point") }}</router-link></li>
            <li><router-link :to="{ name: 'RrDelivery' }"><ly-icon name="truck" />{{ t("rr.hdr.delivery", "Delivery and returns") }}</router-link></li>
            <li><router-link :to="{ name: 'ShopFAQ' }"><ly-icon name="info" />{{ t("rr.hdr.faq", "Help and FAQ") }}</router-link></li>
            <li><router-link :to="compareTo"><ly-icon name="compare" />{{ t("rr.hdr.compare", "Compare products") }}</router-link></li>
            <li><router-link :to="savedTo"><ly-icon name="heart" />{{ t("rr.hdr.saved", "Saved items") }}</router-link></li>
            <li><router-link :to="accountTo"><ly-icon name="user" />{{ signedIn ? t("ly.hdr.account", "Account") : t("rr.hdr.signIn", "Sign in") }}</router-link></li>
          </ul>
          <button v-if="regionOn" :key="regionKey" aria-controls="langsheet" class="pn-rg rs-row rr-menu-rg" type="button" @click="openLayer('langsheet', $event.currentTarget)">
            <ly-icon name="globe" /><span>{{ t("region.title", "Language & currency") }}</span><span class="pn-rg-v" dir="ltr">{{ regionShort }}</span><ly-icon cls="chev" name="right" />
          </button>
        </nav>

        <!-- The language & currency sheet (phone). -->
        <div v-if="regionOn" id="langsheet" :aria-label="t('region.title', 'Language & currency')" :class="['ly-sheet', 'rs-sheet', { open: is('langsheet') }]" aria-modal="true" role="dialog">
          <div class="pn-hd">
            <h2 class="pn-t">{{ t("region.title", "Language & currency") }}</h2>
            <button :aria-label="t('ly.hdr.close', 'Close')" class="ibtn x" type="button" @click="closeLayer()"><ly-icon name="close" /></button>
          </div>
          <div class="sh-body">
            <region-chips :key="regionKey" />
            <p v-if="regionNote" class="rgp-note">{{ regionNote }}</p>
            <button class="btn block" type="button" @click="closeLayer()">{{ t("region.done", "Done") }}</button>
          </div>
        </div>

        <div :class="['scrim', { open: scrim }]" @click="closeLayer()"></div>
        <ly-bag-drawer />
      </div>
      <ly-quick-view />
    </teleport>
  </div>
</template>

<script>
import LyLogo from "../LyLogo.vue";
import LyIcon from "../LyIcon.vue";
import LyBagDrawer from "./LyBagDrawer.vue";
import LyQuickView from "../ui/LyQuickView.vue";
import RegionChips from "../../region-switcher/RegionChips.vue";
import { EventBus } from "@selldone/components-vue/utils/events/EventBus.ts";
import { catalogueRoute, dealsRoute } from "../../kalio/kalio-catalog";
import { currencies, currentCurrency, currentLanguage, hasChoice, isRtl, regionState, showLanguages } from "../../region-switcher/region";
import {
  bySells,
  catImage,
  catOf,
  catTitle,
  catTo as catRoute,
  closeLayer,
  closeOnRoute,
  deliveryWays,
  inCat,
  isLocalWay,
  isModal,
  layer,
  loadDm,
  ly,
  money,
  openLayer,
  priceView,
  productImage,
  productTo,
  shopFacts,
  toggleLayer,
  wayIconOf,
  wireLayers,
} from "../ly";
import { shownCount } from "../../kalio/kalio-basket";
import { brands, byBrand, facetsOf, firstPickupPoint } from "../room/rr";
import { t } from "../../kalio/i18n/kalio-i18n";
import { catIcon, kidsOf, loadDepts, loadVendors, market } from "../room/rr-market";

export default {
  name: "LyHeader",
  components: { LyLogo, LyIcon, LyBagDrawer, LyQuickView, RegionChips },
  props: {
    showSearch: { type: Boolean, default: true },
  },
  emits: ["search", "clear"],

  data: () => ({ q: "", cursor: -1, moreOpen: false, rgpPos: {}, megaId: null, vw: typeof window === "undefined" ? 1440 : window.innerWidth, layer, ly, market, region: regionState }),

  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    rtl() {
      void this.region.language;
      return isRtl();
    },
    /* the departments that hold goods (rr-market.ts); until they are read, the shop's non-empty root categories */
    cats() {
      return this.market.deptsReady ? this.market.depts : this.ly.cats.filter((c) => !c.is_empty);
    },
    /* the merchant's own header menu, its plain links only (the category menu is the Departments menu): a path
       inside the shop opens in place, any other address as a link */
    merchantLinks() {
      const m = (this.shop?.menus || []).find((x) => x.type === "HEADER" && x.enable !== false);
      return (m?.menu || [])
        .filter((x) => x && x.type === "link" && x.title && x.link)
        .slice(0, 4)
        .map((x, i) => {
          const href = String(x.link);
          return href.startsWith("/") && !href.startsWith("//") ?{ key: "m" + i, title: x.title, to: { path: href } } : { key: "m" + i, title: x.title, href };
        });
    },
    megaKids() {
      return this.megaCat ? kidsOf(this.megaCat).slice(0, 12) : [];
    },
    ways() {
      return deliveryWays(this.shop);
    },
    /* The way that reaches the door with no real limit (a truck), else the courier in town. */
    doorWay() {
      return this.ways.find((w) => !w.pickup && !isLocalWay(w) && w.type !== "Global" && w.type !== "Post") || this.ways.find((w) => !w.pickup) || null;
    },
    doorLine() {
      void this.region.language;
      const w = this.doorWay;
      if (!w) return "";
      if (w.type === "Global" || w.type === "Post") return t("rr.hdr.ships", "Ships to your address");
      return isLocalWay(w) ? t("rr.hdr.within", "Delivered within {km} km", { km: w.distance }) : t("rr.hdr.toDoor", "Delivered to your door");
    },
    point() {
      return firstPickupPoint(this.shop);
    },
    pickupLine() {
      void this.region.language;
      const city = String(this.point?.city || "").trim();
      return city ? t("rr.hdr.pickupIn", "Pickup in {city}", { city }) : t("rr.hdr.pickup", "Pickup available");
    },
    cod() {
      const f = shopFacts(this.shop);
      return !!(f.gateway?.cod || (f.gateways || []).some((g) => g.cod) || this.ways.some((w) => w.cod));
    },
    signedIn() {
      return !!this.$store.getters.getUser;
    },
    userName() {
      const u = this.$store.getters.getUser || {};
      return String(u.name || "").split(/\s+/)[0] || t("ly.hdr.account", "Account");
    },
    basket() {
      return this.getBaskets().find((b) => b?.type === "PHYSICAL") || this.getBaskets().find((b) => b?.items?.length) || null;
    },
    units() {
      return this.getBaskets().reduce((sum, b) => sum + (b?.items || []).reduce((n, it) => n + (it.count || 0), 0), 0);
    },
    /* The cart's total now (the items' prices after their savings), as the drawer sums it. */
    cartTotal() {
      void this.region.currency;
      let total = 0;
      for (const it of this.basket?.items || []) {
        const n = shownCount(it.product || { id: it.product_id }, it);
        total += (it.price || 0) * n - (it.offer_amount || 0);
      }
      return Math.max(0, total);
    },
    scrim() {
      return !!this.layer.open && isModal(this.layer.open);
    },
    regionKey() {
      return t("region.title", "Language & currency") + this.region.words;
    },
    regionOn() {
      void this.shop;
      return hasChoice();
    },
    regionShort() {
      void this.region.currency;
      void this.region.language;
      void this.shop;
      return `${currentLanguage().toUpperCase()} · ${currentCurrency()}`;
    },
    regionTitle() {
      void this.shop;
      return showLanguages() ? t("region.title", "Language & currency") : t("region.currency", "Currency");
    },
    regionNote() {
      void this.shop;
      if (currencies().length <= 1 && !showLanguages()) return "";
      return t("region.note", "Prices everywhere change at once: cards, filters, bag and checkout.");
    },
    shopName() {
      const n = this.shop?.title || "";
      return n.charAt(0).toUpperCase() + n.slice(1);
    },
    menuCats() {
      return this.cats.length <= 8 || this.moreOpen ? this.cats : this.cats.slice(0, 6);
    },
    menuRest() {
      return this.cats.length <= 8 ? [] : this.cats.slice(6);
    },
    megaCat() {
      return this.cats.find((c) => c.id === this.megaId) || this.cats[0] || null;
    },
    /* Three quick-link columns from the department's own filters, five values each. */
    megaQuick() {
      const c = this.megaCat;
      if (!c) return [];
      return facetsOf(inCat(c.id))
        .slice(0, 3)
        .map((f) => ({ key: f.key, values: f.values.slice(0, 5) }));
    },
    megaItems() {
      return this.megaCat ? bySells(inCat(this.megaCat.id)).slice(0, 4) : [];
    },
    brandList() {
      return brands().map((name) => {
        const list = byBrand(name);
        return { name, n: list.length, top: bySells(list)[0] || null };
      });
    },
    /* the menu's brands: the ones with the most goods first, eleven when there are more (See all brands is the twelfth) */
    brandMenu() {
      const list = [...this.brandList].sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
      return list.length > 12 ? list.slice(0, 11) : list;
    },
    query() {
      return this.q.trim();
    },
    hits() {
      const q = this.query.toLowerCase();
      if (!q) return [];
      const words = q.split(/\s+/).filter(Boolean);
      const score = (p) => {
        const title = String(p.title || "").toLowerCase();
        const hay = (title + " " + String(p.sku || "") + " " + String(p.brand || "") + " " + catTitle(catOf(p.category_id)) + " " + Object.values(p.spec || {}).flat().join(" ")).toLowerCase();
        let s = 0;
        for (const w of words) {
          if (title.includes(w)) s += 3;
          else if (hay.includes(w)) s += 1;
          else return 0;
        }
        return s;
      };
      return this.ly.products
        .map((p) => ({ p, s: score(p) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s || (b.p.sells || 0) - (a.p.sells || 0))
        .slice(0, 6)
        .map((x) => x.p);
    },
    r() {
      return window.$storefront.routes;
    },
    dealsTo() {
      return dealsRoute();
    },
    shopTo() {
      return catalogueRoute({ sort: "featured" });
    },
    newTo() {
      return catalogueRoute({ sort: "newest" });
    },
    savedTo() {
      return { name: this.r.USER_FAVORITES_PAGE };
    },
    compareTo() {
      return { name: this.r.COMPARISON_PAGE };
    },
    ordersTo() {
      return { name: this.r.HISTORY_ORDERS_PHYSICAL };
    },
    accountTo() {
      return { name: "KalioAccountHome" };
    },
  },

  watch: {
    "layer.open"(id) {
      if (id === "rgp") this.$nextTick(() => this.place());
      if (id !== "menu" && id !== "langsheet") this.moreOpen = false;
    },
    query() {
      this.cursor = -1;
    },
    cats() {
      this.$nextTick(() => this.fitRow());
    },
    "$route.query.search": {
      handler(v) {
        this.q = v ? String(v) : "";
      },
      immediate: true,
    },
  },

  created() {
    loadDm();
    loadDepts();
    loadVendors();
    wireLayers();
    closeOnRoute(this.$router);
  },

  mounted() {
    this.onResize = () => {
      /* the account's and the cart's words only where they fit (an empty track that holds words is a squeeze) */
      this.vw = window.innerWidth;
      if (this.layer.open === "rgp") this.place();
      this.fitRow();
    };
    window.addEventListener("resize", this.onResize, { passive: true });
    document.fonts?.ready?.then(() => this.fitRow());
    this.$nextTick(() => this.fitRow());
    this.openBag = () => openLayer("drawer");
    EventBus.$on("bakini:open-cart", this.openBag);
    EventBus.$on("ly:open-bag", this.openBag);
  },

  beforeUnmount() {
    window.removeEventListener("resize", this.onResize);
    EventBus.$off("bakini:open-cart", this.openBag);
    EventBus.$off("ly:open-bag", this.openBag);
  },

  methods: {
    t,
    money,
    priceView,
    catTitle,
    catOf,
    productTo,
    openLayer,
    closeLayer,
    wayIcon: wayIconOf,
    catTo(c, query = null) {
      const to = catRoute(c);
      return query ? { ...to, query } : to;
    },
    brandTo(b) {
      return catalogueRoute({ brand: b });
    },
    is(id) {
      return this.layer.open === id;
    },
    toggle(id, e) {
      toggleLayer(id, e?.currentTarget || null);
    },
    onCat(c) {
      return this.$route?.params?.category_name === c.name;
    },
    kidIcon(k) {
      return catIcon(k, 128);
    },
    catImg(c) {
      const own = catImage(c, 128);
      if (own) return own;
      const top = bySells(inCat(c.id))[0];
      return top ? productImage(top, 128) : null;
    },
    thumb(p) {
      return productImage(p, 128);
    },
    /* the full photo where it is shown wider than 64px (the 128px thumbnail would be stretched) */
    full(p) {
      return productImage(p);
    },
    /* Department links past the first row are hidden by CSS: also out of the tab order. */
    fitRow() {
      const row = this.$refs.row;
      if (!row) return;
      const links = [...row.children];
      for (const a of links) {
        a.style.visibility = "";
        a.removeAttribute("tabindex");
        a.removeAttribute("aria-hidden");
      }
      const top = links[0]?.offsetTop ?? 0;
      for (const a of links)
        if (a.offsetTop > top) {
          a.style.visibility = "hidden";
          a.setAttribute("tabindex", "-1");
          a.setAttribute("aria-hidden", "true");
        }
    },
    onFocus() {
      if (this.query && this.layer.open !== "srch") openLayer("srch", this.$refs.q);
    },
    onInput(v) {
      this.q = v;
      if (this.query && this.layer.open !== "srch") openLayer("srch", this.$refs.q);
    },
    place() {
      const btn = document.querySelector('[aria-controls="rgp"]');
      const el = this.$refs.rgp;
      if (!btn || !el) return;
      const r = btn.getBoundingClientRect();
      const w = el.offsetWidth || 300;
      const left = Math.max(12, Math.min(window.innerWidth - w - 12, r.right - w));
      this.rgpPos = { top: `${r.bottom + 8}px`, left: `${left}px` };
    },
    move(d) {
      const n = this.hits.length;
      if (!n) return;
      if (this.layer.open !== "srch") openLayer("srch", this.$refs.q);
      this.cursor = (this.cursor + d + n) % n;
    },
    searchTo(q) {
      return { name: this.r.SHOP_PAGE, query: { search: q } };
    },
    submit() {
      if (this.cursor >= 0 && this.hits[this.cursor]) {
        this.$router.push(productTo(this.hits[this.cursor]));
        return;
      }
      const text = this.query;
      closeLayer(true);
      this.$refs.q?.blur();
      if (!text) return this.$emit("clear");
      this.$emit("search", { search: text, search_type: null });
    },
    skip() {
      const m = document.getElementById("main") || document.querySelector("main");
      if (m) {
        m.setAttribute("tabindex", "-1");
        m.focus();
      }
    },
  },
};
</script>
