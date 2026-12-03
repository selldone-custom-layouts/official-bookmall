<!--
  Reading Room: the header (bookmall-design/a/shell.js headerHTML(), megaHTML(), suggestHTML(), menuHTML()).

  - 761px and wider: a slim note strip (who sells, the return days when every print book states them; Help and the
    language · currency pill of the region-switcher kit); the main row (the open-book mark and the shop's live title,
    the wide pill search with the category select inside it, Account / Wishlist / Basket as icon + word); the nav row
    (Browse, which opens the category panel on a click; the formats the shop really has; Sellers; Publishers; Deals;
    Journal only with posts of the shop's own; the quiet shipping note).
  - 760px and narrower: the menu button, the wordmark, account and basket, the search under them; no strip, no nav
    row, no bottom bar. The menu is a full panel: Deals, All books, the categories (six, then Show more), the formats,
    Sellers, Publishers, Journal, Account, Wishlist and the Language & currency row (it opens the region sheet).

  Every layer opens on a click and closes on a second click, Esc, a click outside or a page change (ly.ts layers).
  Search suggestions come from the live catalogue while typing; Enter opens the search results.
-->
<template>
  <div v-if="!$store.getters.getIsNative" class="ly ly-hdrwrap rr-hdwrap">
    <a class="skip rr-btn rr-btn-primary rr-btn-sm" href="#main" @click.prevent="skip">{{ t("ly.hdr.skip", "Skip to content") }}</a>

    <header id="hdr" class="rr-hd">
      <div class="rr-hd-strip">
        <div class="rr-wrap-wide rr-hd-strip-in">
          <p class="rr-hd-note">
            <span v-if="isMarket"><rr-icon name="store" />{{ t("rr.hdr.soldBy", "Sold by independent booksellers") }}</span>
            <span v-if="returnsNote" class="rr-hide-md"><rr-icon name="returns" />{{ returnsNote }}</span>
            <span v-else-if="isMarket" class="rr-hide-md"><rr-icon name="truck" />{{ t("rr.hdr.eachShips", "Each seller ships their own books") }}</span>
          </p>
          <div class="rr-hd-strip-r">
            <router-link :to="helpTo">{{ t("rr.hdr.help", "Help") }}</router-link>
            <button
              v-if="regionOn"
              :key="regionKey"
              :aria-expanded="is('rgp') ? 'true' : 'false'"
              :aria-label="t('ly.hdr.regionAria', 'Language and currency: {value}', { value: regionShort })"
              aria-controls="rgp"
              aria-haspopup="dialog"
              class="rr-hd-lang rs-pick__btn"
              type="button"
              @click="toggle('rgp', $event)"
            >
              <rr-icon name="globe" /><span dir="ltr">{{ regionShort }}</span><rr-icon cls="rr-chev" name="chevDown" />
            </button>
          </div>
        </div>
      </div>

      <div class="rr-wrap-wide rr-hd-main">
        <button
          :aria-expanded="is('menu') ? 'true' : 'false'"
          :aria-label="t('rr.hdr.openMenu', 'Open menu')"
          aria-controls="menu"
          class="rr-icon-btn rr-hd-burger menu-btn"
          type="button"
          @click="toggle('menu', $event)"
        >
          <rr-icon name="menu" />
        </button>
        <router-link :aria-label="t('ly.logo.homeOf', '{name}, home', { name: shopName })" :to="{ path: '/' }" class="rr-logo">
          <span aria-hidden="true" class="rr-logo-mark"><rr-icon name="mark" /></span>
          <ly-logo :to="null" class="rr-logo-wm" />
        </router-link>

        <form :class="['rr-hd-search', { 'rr-has-scope': scopeOpts.length > 1 }]" autocomplete="off" role="search" @submit.prevent="submit()">
          <rr-select v-if="scopeOpts.length > 1" v-model="scope" :label="t('rr.hdr.searchIn', 'Search in')" :options="scopeOpts" class="rr-hd-scope" />
          <input
            id="srch"
            ref="q"
            :aria-expanded="sugOpen ? 'true' : 'false'"
            :aria-label="t('rr.hdr.searchLabel', 'Search books')"
            :placeholder="t('rr.hdr.searchPh', 'Search by title, author or publisher')"
            :value="q"
            aria-controls="rr-suggest"
            autocomplete="off"
            class="rr-hd-q"
            enterkeyhint="search"
            name="q"
            type="search"
            @focus="onFocus"
            @input="onInput($event.target.value)"
            @keydown.down.prevent="move(1)"
            @keydown.up.prevent="move(-1)"
          />
          <button :aria-label="t('ly.hdr.search', 'Search')" class="rr-hd-go" type="submit"><rr-icon name="search" /></button>

          <div v-if="sugOpen" id="rr-suggest" class="rr-suggest">
            <div v-if="!sug.books.length && !sug.lines.length" class="rr-sg-none">
              <p>
                {{ t("rr.sg.none", "No matches for") }} <b>“{{ query }}”</b>.
              </p>
              <p class="rr-muted rr-small rr-sg-tip">{{ t("rr.sg.tip", "Check the spelling, or try an author’s last name.") }}</p>
            </div>
            <template v-else>
              <div v-if="sug.books.length" class="rr-sg-group">
                <p class="rr-sg-label">{{ t("rr.sg.books", "Books") }}</p>
                <router-link v-for="(p, i) in sug.books" :key="p.id" :class="['rr-sg-item', { 'rr-is-active': i === cursor }]" :to="productTo(p)">
                  <span class="rr-sg-thumb"><img v-if="thumb(p)" :src="thumb(p)" alt="" /></span>
                  <span class="rr-sg-tx"
                    ><span class="rr-sg-t"><bdi>{{ p.title }}</bdi></span
                    ><span class="rr-sg-s"><bdi>{{ subOf(p) }}</bdi></span></span
                  >
                  <span class="rr-sg-p">{{ money(priceView(shop, p).now) }}</span>
                </router-link>
              </div>
              <div v-if="sug.lines.length" class="rr-sg-group">
                <p class="rr-sg-label">{{ t("rr.sg.more", "Authors, categories and publishers") }}</p>
                <router-link v-for="l in sug.lines" :key="l.key" :to="l.to" class="rr-sg-line">
                  <rr-icon :name="l.icon" /><span><bdi>{{ l.title }}</bdi></span><span class="rr-sg-s">{{ l.kind }}</span>
                </router-link>
              </div>
              <div class="rr-sg-all">
                <router-link :to="searchTo(query)" class="rr-link-arrow">{{ t("rr.sg.all", "See all results for “{q}”", { q: query }) }}<rr-icon name="arrowRight" /></router-link>
              </div>
            </template>
          </div>
        </form>

        <nav :aria-label="t('rr.hdr.yourAccount', 'Your account')" class="rr-hd-acts">
          <router-link :aria-label="t('ly.hdr.account', 'Account')" :to="accountTo" class="rr-hd-act"
            ><rr-icon name="user" /><span>{{ t("ly.hdr.account", "Account") }}</span></router-link
          >
          <router-link :aria-label="t('rr.hdr.wishlist', 'Wishlist')" :to="savedTo" class="rr-hd-act rr-hide-sm"
            ><rr-icon name="heart" /><span>{{ t("rr.hdr.wishlist", "Wishlist") }}</span></router-link
          >
          <button
            :aria-expanded="is('drawer') ? 'true' : 'false'"
            :aria-label="t('rr.hdr.basketAria', { one: 'Basket, {n} book', other: 'Basket, {n} books' }, { n: units })"
            aria-controls="drawer"
            class="rr-hd-act bag-btn"
            type="button"
            @click="toggle('drawer', $event)"
          >
            <rr-icon name="bag" /><span>{{ t("rr.hdr.basket", "Basket") }}</span><i v-if="units" class="rr-badge">{{ units > 99 ? "99+" : units }}</i>
          </button>
        </nav>
      </div>

      <nav :aria-label="t('ly.hdr.main', 'Main')" class="rr-hd-nav">
        <div class="rr-wrap-wide rr-hd-nav-in">
          <button :aria-expanded="is('dd-shop') ? 'true' : 'false'" aria-controls="dd-shop" class="rr-hd-browse" type="button" @click="toggle('dd-shop', $event)">
            <rr-icon name="grid" />{{ t("rr.hdr.browse", "Browse") }}<rr-icon cls="rr-chev" name="chevDown" />
          </button>
          <template v-if="formats.length">
            <span class="rr-hd-sep"></span>
            <router-link v-for="f in formats" :key="f.key" :aria-current="onFormat(f.key) ? 'page' : undefined" :to="f.to" class="rr-hd-link"><rr-icon :name="f.icon" />{{ f.title }}</router-link>
          </template>
          <span class="rr-hd-sep"></span>
          <router-link v-if="isMarket" :aria-current="onSellers ? 'page' : undefined" :to="{ name: 'RrSellers' }" class="rr-hd-link">{{ t("rr.hdr.sellers", "Sellers") }}</router-link>
          <router-link v-if="hasBrands" :aria-current="$route.name === 'RrBrands' ? 'page' : undefined" :to="{ name: 'RrBrands' }" class="rr-hd-link">{{ t("rr.hdr.publishers", "Publishers") }}</router-link>
          <router-link :aria-current="onDeals ? 'page' : undefined" :to="dealsTo" class="rr-hd-link">{{ t("ly.hdr.deals", "Deals") }}</router-link>
          <router-link v-if="shell.hasPosts" :aria-current="onJournal ? 'page' : undefined" :to="blogTo" class="rr-hd-link">{{ t("ly.hdr.journal", "Journal") }}</router-link>
          <span v-if="isMarket && returnsNote" class="rr-hd-nav-end"><rr-icon name="truck" />{{ t("rr.hdr.eachShips", "Each seller ships their own books") }}</span>
        </div>

        <!-- Browse: every category in two columns, and up to three category photos. -->
        <div v-show="is('dd-shop')" id="dd-shop" class="rr-mega rr-wrap-wide">
          <div :class="['rr-mega-in', { 'rr-no-pics': !megaPics.length }]">
            <div class="rr-mega-cats">
              <div class="rr-mega-head">
                <p class="rr-eyebrow">{{ t("rr.hdr.byCategory", "Shop by category") }}</p>
                <router-link :to="shopTo" class="rr-link-arrow">{{ t("rr.hdr.allBooks", "All books") }}<rr-icon name="arrowRight" /></router-link>
              </div>
              <router-link v-for="c in cats" :key="c.id" :to="catTo(c)" class="rr-mega-cat">
                <span class="rr-scene"><img v-if="catPic(c)" :src="catPic(c)" alt="" loading="lazy" /></span><span><bdi>{{ catTitle(c) }}</bdi></span><rr-icon cls="rr-go" name="chevRight" />
              </router-link>
            </div>
            <div v-if="megaPics.length" :class="['rr-mega-pics', 'rr-n' + megaPics.length]">
              <router-link v-for="x in megaPics" :key="x.c.id" :to="catTo(x.c)" class="rr-mega-pic">
                <span class="rr-scene"><img :src="x.src" alt="" loading="lazy" /></span><span class="rr-mega-label"><bdi>{{ catTitle(x.c) }}</bdi></span>
              </router-link>
            </div>
          </div>
        </div>
      </nav>
    </header>

    <teleport to="body">
      <div :dir="rtl ? 'rtl' : 'ltr'" class="ly ly-layers">
        <!-- The language · currency panel (the region-switcher kit's chips in the mockup's pop panel). -->
        <div v-if="regionOn" id="rgp" ref="rgp" :aria-label="t('region.title', 'Language & currency')" :class="['rgp', 'rs-pop', 'rr-rgp', { open: is('rgp') }]" :style="rgpPos" role="dialog">
          <region-chips :key="regionKey" @picked="closeLayer()" />
          <p v-if="regionNote" class="rgp-note">{{ regionNote }}</p>
        </div>

        <!-- The phone menu. -->
        <nav v-show="is('menu')" id="menu" :aria-label="t('ly.hdr.menu', 'Menu')" aria-modal="true" class="rr-pmenu" role="dialog">
          <div class="rr-pmenu-top">
            <router-link :aria-label="t('ly.logo.homeOf', '{name}, home', { name: shopName })" :to="{ path: '/' }" class="rr-logo">
              <span aria-hidden="true" class="rr-logo-mark"><rr-icon name="mark" /></span>
              <ly-logo :to="null" class="rr-logo-wm" />
            </router-link>
            <button ref="menuX" :aria-label="t('ly.hdr.closeMenu', 'Close menu')" class="rr-icon-btn" type="button" @click="closeLayer()"><rr-icon name="close" /></button>
          </div>
          <div class="rr-pmenu-body">
            <router-link :to="dealsTo" class="rr-pm-row"
              ><span class="rr-pm-ic"><rr-icon name="tag" /></span><span>{{ t("ly.hdr.deals", "Deals") }}</span><rr-icon cls="rr-go" name="chevRight"
            /></router-link>
            <router-link :to="shopTo" class="rr-pm-row"
              ><span class="rr-pm-ic"><rr-icon name="book" /></span><span>{{ t("rr.hdr.allBooks", "All books") }}</span><rr-icon cls="rr-go" name="chevRight"
            /></router-link>

            <template v-if="cats.length">
              <p class="rr-pm-label">{{ t("rr.hdr.categories", "Categories") }}</p>
              <router-link v-for="c in menuCats" :key="c.id" :to="catTo(c)" class="rr-pm-row">
                <span class="rr-scene"><img v-if="catPic(c)" :src="catPic(c)" alt="" loading="lazy" /></span><span><bdi>{{ catTitle(c) }}</bdi></span><rr-icon cls="rr-go" name="chevRight" />
              </router-link>
              <button v-if="menuRest.length" :aria-expanded="moreOpen ? 'true' : 'false'" class="rr-pm-row rr-pm-toggle" type="button" @click="moreOpen = !moreOpen">
                <span class="rr-pm-ic"><rr-icon name="chevDown" /></span><span>{{ moreOpen ? t("ly.hdr.fewer", "Show fewer") : t("ly.hdr.showMore", "Show more") }}</span>
              </button>
            </template>

            <template v-if="formats.length">
              <p class="rr-pm-label">{{ t("rr.hdr.formats", "Formats") }}</p>
              <div class="rr-pm-chips">
                <router-link v-for="f in formats" :key="f.key" :aria-current="onFormat(f.key) ? 'page' : undefined" :to="f.to" class="rr-chip"><rr-icon :name="f.icon" />{{ f.title }}</router-link>
              </div>
            </template>

            <template v-if="isMarket || hasBrands || shell.hasPosts">
              <p class="rr-pm-label">{{ t("rr.hdr.explore", "Explore") }}</p>
              <router-link v-if="isMarket" :to="{ name: 'RrSellers' }" class="rr-pm-row"
                ><span class="rr-pm-ic"><rr-icon name="store" /></span><span>{{ t("rr.hdr.sellers", "Sellers") }}</span><rr-icon cls="rr-go" name="chevRight"
              /></router-link>
              <router-link v-if="hasBrands" :to="{ name: 'RrBrands' }" class="rr-pm-row"
                ><span class="rr-pm-ic"><rr-icon name="feather" /></span><span>{{ t("rr.hdr.publishers", "Publishers") }}</span><rr-icon cls="rr-go" name="chevRight"
              /></router-link>
              <router-link v-if="shell.hasPosts" :to="blogTo" class="rr-pm-row"
                ><span class="rr-pm-ic"><rr-icon name="chat" /></span><span>{{ t("ly.hdr.journal", "Journal") }}</span><rr-icon cls="rr-go" name="chevRight"
              /></router-link>
            </template>

            <p class="rr-pm-label">{{ t("rr.hdr.you", "You") }}</p>
            <router-link :to="accountTo" class="rr-pm-row"
              ><span class="rr-pm-ic"><rr-icon name="user" /></span><span>{{ t("rr.hdr.accountOrders", "Account and orders") }}</span><rr-icon cls="rr-go" name="chevRight"
            /></router-link>
            <router-link :to="savedTo" class="rr-pm-row"
              ><span class="rr-pm-ic"><rr-icon name="heart" /></span><span>{{ t("rr.hdr.wishlist", "Wishlist") }}</span><rr-icon cls="rr-go" name="chevRight"
            /></router-link>
            <button v-if="regionOn" :key="regionKey" aria-controls="langsheet" class="rr-pm-row rr-pm-region" type="button" @click="openLayer('langsheet', $event.currentTarget)">
              <span class="rr-pm-ic"><rr-icon name="globe" /></span><span>{{ regionTitle }}</span><span class="rr-muted rr-small rr-pm-v" dir="ltr">{{ regionShort }}</span>
            </button>
          </div>
        </nav>

        <!-- The language & currency sheet (phone). -->
        <div v-if="regionOn" id="langsheet" :aria-label="t('region.title', 'Language & currency')" :class="['ly-sheet', 'rs-sheet', 'rr-rgsheet', { open: is('langsheet') }]" aria-modal="true" role="dialog">
          <div class="rr-drawer-head">
            <h2>{{ regionTitle }}</h2>
            <button :aria-label="t('ly.hdr.close', 'Close')" class="rr-icon-btn" type="button" @click="closeLayer()"><rr-icon name="close" /></button>
          </div>
          <div class="sh-body">
            <region-chips :key="regionKey" />
            <p v-if="regionNote" class="rgp-note">{{ regionNote }}</p>
            <button class="rr-btn rr-btn-primary rr-btn-block" type="button" @click="closeLayer()">{{ t("region.done", "Done") }}</button>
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
import LyBagDrawer from "./LyBagDrawer.vue";
import LyQuickView from "../ui/LyQuickView.vue";
import RrIcon from "../room/shell/RrIcon.vue";
import RrSelect from "../room/ui/RrSelect.vue";
import RegionChips from "../../region-switcher/RegionChips.vue";
import { EventBus } from "@selldone/components-vue/utils/events/EventBus.ts";
import { catalogueRoute, dealsRoute } from "../../kalio/kalio-catalog";
import { journalRoute } from "../../kalio/pages/kalio-journal";
import { currencies, currentCurrency, currentLanguage, hasChoice, isRtl, regionState, showLanguages } from "../../region-switcher/region";
import { catImage, catTitle, catTo, closeLayer, closeOnRoute, isModal, layer, loadDm, ly, money, openLayer, priceView, productImage, productTo, toggleLayer, wireLayers } from "../ly";
import { collectionPhoto } from "../ly-photos";
import { brands } from "../room/rr";
import { t } from "../../kalio/i18n/kalio-i18n";
import { loadDepts, loadVendors, market } from "../room/rr-market";
import { authorOf, formatLine, formatTo, loadPosts, returnDays, shell, shopFormats } from "../room/shell/rr-shell";

const FORMAT_ICON = { print: "book", ebook: "ebook", audio: "audio" };

export default {
  name: "LyHeader",
  components: { LyLogo, LyBagDrawer, LyQuickView, RegionChips, RrIcon, RrSelect },
  props: {
    showSearch: { type: Boolean, default: true },
  },
  emits: ["search", "clear"],

  data: () => ({ q: "", scope: "", cursor: -1, moreOpen: false, rgpPos: {}, layer, ly, market, shell, region: regionState }),

  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    rtl() {
      void this.region.language;
      return isRtl();
    },
    /* the categories that hold books (rr-market.ts); until they are read, the shop's non-empty root categories */
    cats() {
      return this.market.deptsReady ? this.market.depts : this.ly.cats.filter((c) => !c.is_empty);
    },
    isMarket() {
      return this.market.vendors.length > 0;
    },
    hasBrands() {
      void this.ly.products.length;
      return brands().length > 0;
    },
    /* "Returns accepted within 14 days" only when every print book states its return days (the shop's own data) */
    returnsNote() {
      void this.region.language;
      const n = this.ly.ready ? returnDays() : 0;
      return n > 0 ? t("rr.hdr.returns", { one: "Returns accepted within {n} day", other: "Returns accepted within {n} days" }, { n }) : "";
    },
    formats() {
      void this.region.language;
      const title = { print: t("rr.hdr.print", "Print"), ebook: t("rr.hdr.ebooks", "Ebooks"), audio: t("rr.hdr.audiobooks", "Audiobooks") };
      return (this.ly.ready ? shopFormats() : []).map((f) => ({ key: f, title: title[f], icon: FORMAT_ICON[f], to: formatTo(f) }));
    },
    scopeOpts() {
      void this.region.language;
      return [{ value: "", label: t("rr.hdr.allCats", "All categories") }, ...this.cats.map((c) => ({ value: String(c.id), label: catTitle(c) }))];
    },
    scopeCat() {
      return this.scope ? this.cats.find((c) => String(c.id) === String(this.scope)) || null : null;
    },
    megaPics() {
      const withPhoto = this.cats.map((c) => ({ c, src: collectionPhoto(c) })).filter((x) => x.src);
      const n = withPhoto.length;
      if (n <= 3) return withPhoto;
      return [withPhoto[0], withPhoto[Math.floor(n / 3)], withPhoto[Math.floor((2 * n) / 3)]];
    },
    units() {
      return this.getBaskets().reduce((sum, b) => sum + (b?.items || []).reduce((n, it) => n + (it.count || 0), 0), 0);
    },
    /* the shared scrim of the modal layers; the basket drawer brings its own and the phone menu covers the page */
    scrim() {
      const id = this.layer.open;
      return !!id && isModal(id) && id !== "drawer" && id !== "menu";
    },
    regionKey() {
      return t("region.title", "Language & currency") + this.region.words;
    },
    regionOn() {
      void this.shop;
      return hasChoice();
    },
    /* "EN · USD"; the language only when the shop has two or more */
    regionShort() {
      void this.region.currency;
      void this.region.language;
      void this.shop;
      return showLanguages() ? `${currentLanguage().toUpperCase()} · ${currentCurrency()}` : currentCurrency();
    },
    regionTitle() {
      void this.shop;
      void this.region.language;
      return showLanguages() ? t("region.title", "Language & currency") : t("region.currency", "Currency");
    },
    regionNote() {
      void this.shop;
      if (currencies().length <= 1 && !showLanguages()) return "";
      return t("rr.region.note", "Prices everywhere change at once: cards, filters, basket and checkout.");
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
    query() {
      return this.q.trim();
    },
    sugOpen() {
      return this.layer.open === "rr-suggest" && !!this.query;
    },
    /* the suggestions: books by title, author or publisher (in the chosen category), then authors, categories and
       publishers whose name holds the words */
    sug() {
      const q = this.query.toLowerCase();
      if (!q) return { books: [], lines: [] };
      void this.region.language;
      const pool = this.scopeCat ? this.ly.products.filter((p) => p.category_id === this.scopeCat.id) : this.ly.products;
      const words = q.split(/\s+/).filter(Boolean);
      const score = (p) => {
        const title = String(p.title || "").toLowerCase();
        const hay = (authorOf(p) + " " + String(p.brand || "")).toLowerCase();
        let s = 0;
        for (const w of words) {
          if (title.includes(w)) s += 3;
          else if (hay.includes(w)) s += 1;
          else return 0;
        }
        return s + (title.startsWith(q) ? 2 : 0);
      };
      const books = pool
        .map((p) => ({ p, s: score(p) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s || (b.p.sells || 0) - (a.p.sells || 0) || a.p.id - b.p.id)
        .slice(0, 5)
        .map((x) => x.p);
      const lines = [];
      const authors = [];
      for (const p of pool) {
        const a = authorOf(p);
        if (a && a.toLowerCase().includes(q) && !authors.includes(a)) authors.push(a);
      }
      for (const a of authors.slice(0, 3)) lines.push({ key: "a:" + a, icon: "user", title: a, kind: t("rr.sg.author", "Author"), to: this.searchTo(a) });
      for (const c of this.cats.filter((x) => catTitle(x).toLowerCase().includes(q)).slice(0, 3)) lines.push({ key: "c:" + c.id, icon: "grid", title: catTitle(c), kind: t("rr.sg.category", "Category"), to: catTo(c) });
      for (const b of brands().filter((x) => x.toLowerCase().includes(q)).slice(0, 2)) lines.push({ key: "b:" + b, icon: "feather", title: b, kind: t("rr.sg.publisher", "Publisher"), to: catalogueRoute({ brand: b }) });
      return { books, lines };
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
    blogTo() {
      return journalRoute();
    },
    savedTo() {
      return { name: this.r.USER_FAVORITES_PAGE };
    },
    accountTo() {
      return { name: "KalioAccountHome" };
    },
    helpTo() {
      return this.$router.hasRoute("ShopFAQ") ? { name: "ShopFAQ" } : { name: this.r.SHOP_CONTACT_US };
    },
    onSellers() {
      return this.$route?.name === "RrSellers" || this.$route?.name === this.r.SHOP_VENDOR_PAGE;
    },
    onDeals() {
      return String(this.$route?.query?.filter || "").includes("only_has_discount");
    },
    onJournal() {
      return /blog/i.test(String(this.$route?.name || ""));
    },
  },

  watch: {
    "layer.open"(id) {
      if (id === "rgp") this.$nextTick(() => this.place());
      if (id === "menu") this.$nextTick(() => setTimeout(() => this.$refs.menuX?.focus?.({ preventScroll: true }), 40));
      if (id !== "menu" && id !== "langsheet") this.moreOpen = false;
    },
    query() {
      this.cursor = -1;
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
    loadPosts();
    wireLayers();
    closeOnRoute(this.$router);
  },

  mounted() {
    this.onResize = () => {
      if (this.layer.open === "rgp") this.place();
      /* the phone menu belongs to the phone header only */
      if (this.layer.open === "menu" && window.innerWidth > 760) closeLayer(true);
    };
    window.addEventListener("resize", this.onResize, { passive: true });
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
    catTo,
    productTo,
    openLayer,
    closeLayer,
    is(id) {
      return this.layer.open === id;
    },
    toggle(id, e) {
      toggleLayer(id, e?.currentTarget || null);
    },
    onFormat(f) {
      return this.$route?.name === this.r.SHOP_PAGE && this.$route?.query?.format === f;
    },
    /* the category's photo (the skin's col-<slug>), else the category's own picture from the shop */
    catPic(c) {
      return collectionPhoto(c) || catImage(c, 128);
    },
    thumb(p) {
      return productImage(p, 128);
    },
    subOf(p) {
      return [authorOf(p), formatLine(p)].filter(Boolean).join(" · ");
    },
    onFocus() {
      if (this.query && this.layer.open !== "rr-suggest") openLayer("rr-suggest", this.$refs.q);
    },
    onInput(v) {
      this.q = v;
      if (this.query && this.layer.open !== "rr-suggest") openLayer("rr-suggest", this.$refs.q);
    },
    place() {
      const btn = document.querySelector('[aria-controls="rgp"]');
      const el = this.$refs.rgp;
      if (!btn || !el) return;
      const r = btn.getBoundingClientRect();
      const w = el.offsetWidth || 300;
      const left = Math.max(12, Math.min(window.innerWidth - w - 12, r.right - w));
      this.rgpPos = { top: `${r.bottom + 6}px`, left: `${left}px` };
    },
    move(d) {
      const n = this.sug.books.length;
      if (!n) return;
      if (this.layer.open !== "rr-suggest") openLayer("rr-suggest", this.$refs.q);
      this.cursor = (this.cursor + d + n) % n;
    },
    /* the search results: every book, or the chosen category's page, with the words */
    searchTo(q) {
      if (this.scopeCat) return { ...catTo(this.scopeCat), query: { search: q } };
      return { name: this.r.SHOP_PAGE, query: { search: q } };
    },
    submit() {
      if (this.cursor >= 0 && this.sug.books[this.cursor]) {
        this.$router.push(productTo(this.sug.books[this.cursor]));
        return;
      }
      const text = this.query;
      closeLayer(true);
      this.$refs.q?.blur();
      if (!text) return this.$emit("clear");
      if (this.scopeCat) return this.$router.push(this.searchTo(text));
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
