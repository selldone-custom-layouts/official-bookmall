<!--
  A collection, a search, the deals and every pastry
  (design/category-b.html, search-b.html, deals-b.html;
  src/pages-shop.js listing()). From the live catalogue (ly.ts, one read):

  - the page-title band: the collection's name and line with the saving, or
    "Results for “q”" with the search box, or "Deals";
  - a collection: every collection as a chip (this one marked), the filter
    panel (price range with two thumbs and short boxes, On offer, then every
    spec group of the collection's own products: several values first, long
    values four at a time with "Show N more"), a side sheet below 1200px;
  - the bar: the active filters as chips, the sort (Featured, Best sellers,
    Customer review, Price low/high, Newest; deals start on Biggest saving);
  - the grid of cards; a change dims the cards in place with "Updating
    results…", then the new ones fade up in steps (no motion when the
    visitor asks for less); fewer results than columns keep the card width
    and start the row (never centred);
  - deals: the biggest saving today as a cocoa band with its round "Save";
  - search: the collections it found as tabs, posts from the journal, and a
    calm card with suggestions when nothing matches;
  - a collection ends with the strip: the courier, the collection's photo,
    pickup at the counter.

  Nothing names a product, collection or price: another bakery gets its own.
-->
<template>
  <div class="ly ly-listing">
    <!-- Regent: the breadcrumb and the head (a department's name, line and photo; a search with its box; the deals,
         a brand, every tool), then the deals band with the biggest savings -->
    <div class="wrap rr-lwrap">
      <nav :aria-label="t('rr.ls.crumbs', 'Breadcrumb')" class="rr-crumbs">
        <router-link :to="{ path: '/' }">{{ t("rr.ls.home", "Home") }}</router-link><ly-icon cls="sep" name="right" />
        <template v-if="kind === 'category'"><router-link :to="allTo">{{ t("rr.hdr.shopAll", "Shop all") }}</router-link><ly-icon cls="sep" name="right" /></template>
        <span aria-current="page"><bdi>{{ headTitle }}</bdi></span>
      </nav>
      <!-- a seller's own shopfront: its sign under the arch, its name and line, the way back to every seller -->
      <div v-if="kind === 'vendor'" class="rr-vhead">
        <span class="rr-vhead-w">
          <img v-if="vendorIcon(vendor)" :src="vendorIcon(vendor)" alt="" />
          <span v-else-if="vendor" aria-hidden="true">{{ vendorInitials(vendor) }}</span>
        </span>
        <div class="rr-vhead-t">
          <span class="rr-kick">{{ t("rr.vd.kick", "A shop in the arcade") }}</span>
          <h1 class="rr-lh1"><bdi>{{ headTitle }}</bdi></h1>
          <p v-if="vendorLine(vendor)" class="rr-ld" data-shop-text><bdi>{{ vendorLine(vendor) }}</bdi></p>
        </div>
        <router-link :to="{ name: 'RrSellers' }" class="rr-more">{{ t("rr.home.allSellers", "All sellers") }}<ly-icon name="arrow" /></router-link>
      </div>
      <div v-else-if="kind === 'category'" :class="['rr-lhead', { plain: !catPhoto }]">
        <div>
          <h1 class="rr-lh1"><bdi>{{ headTitle }}</bdi></h1>
          <p v-if="catLead" class="rr-ld" data-shop-text>{{ catLead }}</p>
        </div>
        <span v-if="catPhoto" class="rr-lhead-ph"><img :src="catPhoto" alt="" /></span>
      </div>
      <div v-else class="rr-lhead plain">
        <h1 class="rr-lh1"><bdi>{{ headTitle }}</bdi></h1>
        <p v-if="headLead" class="rr-ld">{{ headLead }}</p>
        <form v-if="kind === 'search'" class="pt-srch rr-lsrch" role="search" @submit.prevent="submitSearch">
          <label class="sr" for="ly-sq">{{ t("rr.hdr.searchLabel", "Search products, brands and sellers") }}</label>
          <ly-icon name="search" />
          <input id="ly-sq" :placeholder="t('rr.hdr.searchPh', 'Search the marketplace')" :value="q" autocomplete="off" enterkeyhint="search" type="search" @input="q = $event.target.value" />
          <button class="btn sm" type="submit">{{ t("ly.ls.searchBtn", "Search") }}</button>
        </form>
      </div>
      <nav v-if="kind !== 'category' && kind !== 'vendor' && !(kind === 'search' && ready && !base.length)" :aria-label="t('rr.hdr.departments', 'Departments')" class="rr-depchips">
        <router-link v-for="c in deptChips" :key="c.id" :to="catTo(c)" class="chip"><bdi>{{ catTitle(c) }}</bdi></router-link>
      </nav>
      <!-- a department's own departments, as the arcade's arched windows -->
      <nav v-if="kind === 'category' && kids.length" :aria-label="t('rr.ls.kids', 'In this department')" class="rr-kids">
        <router-link v-for="k in kids" :key="k.id" :to="catTo(k)" class="rr-arch rr-kid"
          ><span class="rr-arch-w"><img v-if="kidIcon(k)" :src="kidIcon(k)" alt="" loading="lazy" /></span><b><bdi>{{ catTitle(k) }}</bdi></b></router-link
        >
      </nav>
    </div>
    <section v-if="kind === 'deals' && dealTop.length" :aria-label="t('rr.home.liveOffers', 'Live offers')" class="rr-dealband">
      <div class="wrap rr-dealband-in">
        <div>
          <span class="rr-kick">{{ t("rr.home.liveOffers", "Live offers") }}</span>
          <h2 class="rr-h">{{ t("rr.ls.dealsH", "Price drops from sellers you'll use") }}</h2>
          <p>{{ t("rr.ls.dealsP", "Prices drop when the shop opens an offer. Each one ends when the shop ends it.") }}</p>
        </div>
        <div class="rr-dealband-p">
          <router-link v-for="p in dealTop" :key="p.id" :to="productTo(p)"><span class="rr-pic"><img :src="img(p, true)" alt="" /></span><b>{{ t("rr.card.off", "{n}% off", { n: pv(p).off }) }}</b></router-link>
        </div>
      </div>
    </section>

    <section v-if="!(kind === 'category' && ready && !base.length && kids.length)" :aria-label="sectionLabel" class="sec-s">
      <div class="wrap">
        <!-- Search: nothing matches -->
        <template v-if="kind === 'search' && ready && !base.length">
          <ly-empty :text="noMatchLine" :title="search ? t('ly.ls.noMatchT', 'Nothing matches “{q}”', { q: search }) : t('ly.ls.searchT', 'Search the bakery')" cls="boxed" icon="search">
            <template v-if="popular.length" #acts>
              <router-link v-for="w in popular" :key="w" :to="searchTo(w)" class="chip">{{ w }}</router-link>
            </template>
          </ly-empty>
          <nav :aria-label="t('ly.ls.collections', 'Collections')" class="cchips">
            <ul>
              <li v-for="c in ly.cats" :key="c.id">
                <router-link :to="catTo(c)" class="cchip"><span class="cc-pl"><img v-if="topImg(c)" :src="topImg(c)" alt="" loading="lazy" /></span><span><bdi>{{ catTitle(c) }}</bdi></span></router-link>
              </li>
            </ul>
          </nav>
        </template>

        <template v-else>
          <div :class="['lst', { 'has-fp': filters }]">
            <div v-if="tabCats.length > 1" :aria-label="t('ly.ls.collections', 'Collections')" class="tabs" role="group">
              <button :aria-pressed="tab === 'all' ? 'true' : 'false'" class="tab" type="button" @click="setTab('all')">{{ t("ly.ls.allTab", "All") }}</button>
              <button v-for="c in tabCats" :key="c.id" :aria-pressed="tab === c.id ? 'true' : 'false'" class="tab" type="button" @click="setTab(c.id)">
                <bdi>{{ catTitle(c) }}</bdi>
              </button>
            </div>

            <div class="lst-in">
              <!-- The filter panel: a sidebar from 1200px, a side sheet below (teleported over the page). -->
              <teleport v-if="filters" :disabled="wide" to="body">
                <div :dir="rtl ? 'rtl' : 'ltr'" class="ly ly-fpw">
                  <aside :id="fpId" :aria-label="t('ly.ls.filters', 'Filters')" :class="['panel', 'fp', { open: layer.open === fpId }]">
                    <div class="pn-hd">
                      <h2 class="pn-t">{{ t("ly.ls.filters", "Filters") }}</h2>
                      <button :aria-label="t('ly.ls.closeFilters', 'Close filters')" class="ibtn x" type="button" @click="closeLayer()"><ly-icon name="close" /></button>
                    </div>
                    <div class="fp-body">
                      <div class="fp-top">
                        <h2 class="fp-h">{{ t("ly.ls.filters", "Filters") }}</h2>
                        <button v-if="active.length" class="qlink" type="button" @click="reset">{{ t("ly.ls.clearAll", "Clear all") }}</button>
                      </div>
                      <details v-if="kind !== 'category' && deptList.length > 1" class="fg" open>
                        <summary><span>{{ t("rr.hdr.departments", "Departments") }}</span><ly-icon cls="chev" name="down" /></summary>
                        <div class="fg-body">
                          <router-link v-for="c in deptList" :key="c.id" :to="catTo(c)" class="rr-fl"><bdi>{{ catTitle(c) }}</bdi></router-link>
                        </div>
                      </details>
                      <details v-if="brandValues.length > 1" class="fg" open>
                        <summary><span>{{ t("rr.ls.brand", "Brand") }}</span><ly-icon cls="chev" name="down" /></summary>
                        <div class="fg-body">
                          <div v-for="v in brandValues" :key="v" class="fg-row">
                            <label class="ck-l"
                              ><span class="cbx-w"><input :checked="brand.includes(v)" class="cbx" type="checkbox" @change="toggleBrand(v)" /><ly-icon cls="cbx-i" name="check" /></span
                              ><span class="ck-t"><bdi>{{ v }}</bdi></span></label
                            >
                          </div>
                        </div>
                      </details>
                      <details v-if="kitValues.length" class="fg" open>
                        <summary><span>{{ t("rr.ls.kitOrBare", "Kit or bare tool") }}</span><ly-icon cls="chev" name="down" /></summary>
                        <div class="fg-body">
                          <div v-for="v in kitValues" :key="v" class="fg-row">
                            <label class="ck-l"
                              ><span class="cbx-w"><input :checked="kit === v" class="cbx" type="checkbox" @change="setKit(kit === v ? '' : v)" /><ly-icon cls="cbx-i" name="check" /></span
                              ><span class="ck-t">{{ kitWord(v) }}</span></label
                            >
                          </div>
                        </div>
                      </details>
                      <details v-for="(f, gi) in facets" :key="f.key" :open="gi < 3" class="fg" data-shop-text>
                        <summary>
                          <span><bdi>{{ f.key }}</bdi></span><ly-icon cls="chev" name="down" />
                        </summary>
                        <div :class="['fg-body', { long: f.long }]">
                          <template v-for="(v, i) in f.values" :key="v">
                            <div v-if="f.values.length <= 6 || i < 5 || moreOpen[f.key]" class="fg-row">
                              <label class="ck-l"
                                ><span class="cbx-w"><input :checked="picked(f.key, v)" class="cbx" type="checkbox" @change="toggle(f.key, v)" /><ly-icon cls="cbx-i" name="check" /></span
                                ><span class="ck-t"><bdi>{{ v }}</bdi></span></label
                              >
                            </div>
                          </template>
                          <button v-if="f.values.length > 6" :aria-expanded="moreOpen[f.key] ? 'true' : 'false'" class="fg-more" type="button" @click="moreOpen = { ...moreOpen, [f.key]: !moreOpen[f.key] }">
                            <span class="fm-ic"><ly-icon name="down" /></span
                            ><span>{{ moreOpen[f.key] ? t("ly.ls.fewer", "Show fewer") : t("ly.ls.showMore", "Show more") }}</span>
                          </button>
                        </div>
                      </details>
                      <details v-if="hi > lo" class="fg fg-price" open>
                        <summary><span>{{ t("ly.ls.price", "Price") }}</span><ly-icon cls="chev" name="down" /></summary>
                        <div class="fg-body">
                          <div v-for="b in bands" :key="b.min + '-' + b.max" class="fg-row">
                            <label class="ck-l"
                              ><span class="cbx-w"><input :checked="bandOn(b)" class="cbx" type="checkbox" @change="setBand(b)" /><ly-icon cls="cbx-i" name="check" /></span
                              ><span class="ck-t">{{ bandLabel(b) }}</span></label
                            >
                          </div>
                          <div class="rng-boxes">
                            <label class="mbox"
                              ><span>{{ sign }}</span
                              ><input :aria-label="t('ly.ls.minPrice', 'Minimum price')" :max="hi" :min="lo" :value="min" inputmode="numeric" type="number" @change="boxMin($event.target.value)"
                            /></label>
                            <span class="rng-to">{{ t("ly.ls.to", "to") }}</span>
                            <label class="mbox"
                              ><span>{{ sign }}</span
                              ><input :aria-label="t('ly.ls.maxPrice', 'Maximum price')" :max="hi" :min="lo" :value="max" inputmode="numeric" type="number" @change="boxMax($event.target.value)"
                            /></label>
                          </div>
                        </div>
                      </details>
                      <div v-if="anyOffer && kind !== 'deals'" class="fg fg-sw">
                        <span id="ly-offer-l" class="fg-l">{{ t("ly.ls.onOffer", "On offer") }}</span>
                        <button :aria-checked="offer ? 'true' : 'false'" aria-labelledby="ly-offer-l" class="switch" role="switch" type="button" @click="setOffer(!offer)"><span></span></button>
                      </div>
                    </div>
                    <div class="fp-ft">
                      <button class="btn quiet sm" type="button" @click="reset">{{ t("ly.ls.clearAll", "Clear all") }}</button>
                      <button class="btn sm" type="button" @click="closeLayer()">{{ t("ly.ls.showResults", "Show results") }}</button>
                    </div>
                  </aside>
                </div>
              </teleport>

              <div class="lst-main">
                <div class="lst-bar">
                  <button v-if="filters" :aria-controls="fpId" :aria-expanded="layer.open === fpId ? 'true' : 'false'" class="btn quiet sm fbtn" type="button" @click="toggleLayer(fpId, $event.currentTarget)">
                    <ly-icon name="filter" />{{ t("ly.ls.filterBtn", "Filter") }}<span v-if="active.length" class="fcount">{{ active.length }}</span>
                  </button>
                  <div class="actf">
                    <button v-for="a in active" :key="a.id" :aria-label="t('ly.ls.removeFilter', 'Remove filter {name}', { name: a.label })" class="chip on" type="button" @click="a.clear()">
                      <span><bdi>{{ a.label }}</bdi></span><ly-icon name="close" />
                    </button>
                  </div>
                  <div ref="sortw" class="sortw">
                    <button :aria-controls="'sm-' + id" :aria-expanded="sortOpen ? 'true' : 'false'" class="sort-btn" type="button" @click="sortOpen = !sortOpen">
                      <ly-icon name="sort" /><span class="sb-l">{{ t("ly.ls.sortBy", "Sort:") }}</span><span class="sb-v">{{ sortLabel }}</span><ly-icon cls="chev" name="down" />
                    </button>
                    <ul :id="'sm-' + id" :aria-label="t('ly.ls.sort', 'Sort')" :class="['sortm', { open: sortOpen }]" role="listbox">
                      <li v-for="s in sorts" :key="s[0]">
                        <button :aria-selected="sort === s[0] ? 'true' : 'false'" class="so" role="option" type="button" @click="setSort(s[0])">{{ s[1] }}</button>
                      </li>
                    </ul>
                  </div>
                </div>
                <p :class="['upd', { on: busy }]" aria-live="polite"><span aria-hidden="true" class="spin"></span>{{ t("ly.ls.updating", "Updating results…") }}</p>
                <div v-if="!ready" class="grid">
                  <div v-for="i in 10" :key="i" aria-hidden="true" class="pc ly-skel"><div class="pc-plate"></div><div class="pc-tx"><span class="sk-l"></span><span class="sk-l s"></span></div></div>
                </div>
                <div v-else ref="grid" :class="['grid', { dim: busy }]" :data-n="shown.length" :style="fitStyle">
                  <ly-card v-for="(p, i) in shown" :key="p.id + ':' + drawn" :cls="animate ? 'fu' : ''" :delay="animate ? Math.min(i, 12) * 25 : null" :no-cat="kind === 'category'" :product="p" />
                </div>
                <div v-if="ready && remoteMore" class="rr-loadmore">
                  <button :disabled="remoteBusy" class="btn quiet" type="button" @click="loadMore">{{ remoteBusy ? t("ly.ls.updating", "Updating results…") : t("rr.ls.more", "Show more products") }}</button>
                </div>
                <ly-empty v-if="ready && !shown.length" :text="t('ly.ls.noneP', 'Widen the price range or clear a filter to see more of the collection.')" :title="t('ly.ls.noneT', 'No pastries match these filters')" icon="search">
                  <template #acts>
                    <button class="btn sm" type="button" @click="reset">{{ t("ly.ls.clearFilters", "Clear filters") }}</button>
                  </template>
                </ly-empty>
              </div>
            </div>
          </div>

          <!-- Search: posts from the journal -->
          <div v-if="kind === 'search' && postHits.length" class="sr-posts">
            <h2 class="h3x">{{ t("ly.ls.fromJournal", "From the journal") }}</h2>
            <ul class="jl">
              <li v-for="b in postHits" :key="b.id">
                <router-link :to="postRoute(b)" class="jl-a"
                  ><span class="jl-th"><img v-if="b.image" :src="postImg(b)" alt="" loading="lazy" /></span
                  ><span class="jl-tx"><time v-if="b.created_at" :datetime="b.created_at">{{ fmtDate(b.created_at) }}</time><b>{{ b.title }}</b></span><ly-icon cls="chev" name="right"
                /></router-link>
              </li>
            </ul>
          </div>
        </template>
      </div>
    </section>

  </div>
</template>

<script>
import LyIcon from "../LyIcon.vue";
import LyPt from "../ui/LyPt.vue";
import LyEmpty from "../ui/LyEmpty.vue";
import LyCard from "../ui/LyCard.vue";
import LyStrip from "./LyStrip.vue";
import { bySells, catOf, catTitle, catTo, closeLayer, ly, fmtDate, inCat, layer, loadDm, money, priceView, productImage, productTo, specGroups, specValue, toggleLayer } from "../ly";
import { percentOff } from "../../kalio/kalio-catalog";
import { journalPage, postRoute } from "../../kalio/pages/kalio-journal";
import { currentCurrency, isRtl, regionState, signOf } from "../../region-switcher/region";
import { breakable, fitInCircle } from "../../bakini/fit-in-circle";
import { fitOnResize } from "../ly-fit";
import { t } from "../../kalio/i18n/kalio-i18n";
import { collectionPhoto } from "../ly-photos";
import { catIcon, loadDepts, market, vendorIcon, vendorInitials, vendorLine } from "../room/rr-market";

/* one read brings this many products; "Show more products" reads the next ones */
const PAGE = 120;
import { brands as allBrands, facetsOf, kitOf, priceBands } from "../room/ra";
import { catalogueRoute } from "../../kalio/kalio-catalog";

/* A spec key whose every value reads like a paragraph is a note, not a filter. */
const NOTE = 80;
/* A group with a value this long shows four values, then "Show N more". */
const LONG = 30;

export default {
  name: "LyListing",
  components: { LyIcon, LyPt, LyEmpty, LyCard, LyStrip },
  props: {
    categoryName: { type: String, default: null },
    search: { type: String, default: "" },
    deals: Boolean,
    initialSort: { type: String, default: "" },
  },
  /* fetched: the page's search-engine data (StorefrontSeo.updateProducts). */
  emits: ["fetched"],

  data: () => ({
    ly,
    layer,
    region: regionState,
    q: "",
    tab: "all",
    sort: "featured",
    f: {},
    brand: [],
    kit: "",
    offer: false,
    min: 0,
    max: 0,
    sortOpen: false,
    busy: false,
    animate: false,
    drawn: 0,
    snapshot: null,
    moreOpen: {},
    wide: true,
    posts: [],
    fitStyle: null,
    market,
    remote: null,
    remoteKey: "",
    remoteCat: null,
    remoteKids: [],
    remoteMore: false,
    remoteBusy: false,
    vendor: null,
  }),

  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    currency() {
      return currentCurrency();
    },
    sign() {
      return signOf(this.currency) || this.currency;
    },
    rtl() {
      void this.region.language;
      return isRtl();
    },
    ready() {
      return this.remoteKind ? this.remote !== null : this.ly.ready;
    },
    vendorId() {
      return this.$route?.params?.vendor_id || this.$route?.query?.vendor_id || null;
    },
    /* the pages whose products are read from Selldone (all of them, not only the catalogue kept for the home) */
    remoteKind() {
      return ["category", "vendor", "search", "deals"].includes(this.kind);
    },
    remoteCtx() {
      return [this.kind, this.categoryName || "", this.vendorId || "", this.search || ""].join("|");
    },
    kids() {
      return (this.remoteKids || []).filter((k) => !k.is_empty && ((k.products || 0) > 0 || (k.categories || 0) > 0));
    },
    deptChips() {
      return this.market.deptsReady ? this.market.depts : this.ly.cats.filter((c) => !c.is_empty);
    },
    id() {
      return this.kind === "category" ? "cat" : this.kind === "search" ? "sr" : this.kind === "deals" ? "dl" : this.kind === "vendor" ? "vd" : "all";
    },
    fpId() {
      return "fp-" + this.id;
    },
    kind() {
      if (this.categoryName) return "category";
      if (this.search) return "search";
      if (this.vendorId) return "vendor";
      if (this.deals) return "deals";
      return "all";
    },
    /* Regent: the filter sidebar on every listing (a search that found nothing has none) */
    filters() {
      return !(this.kind === "search" && this.ready && !this.base.length);
    },
    allTo() {
      return catalogueRoute({ sort: "featured" });
    },
    headTitle() {
      if (this.kind === "category") return catTitle(this.cat) || this.categoryName || "";
      if (this.kind === "search") return this.search ? t("ly.ls.resultsFor", "Results for “{q}”", { q: this.search }) : t("ly.ls.search", "Search");
      if (this.kind === "vendor") return this.vendor?.name || "";
      if (this.kind === "deals") return t("ly.ls.deals", "Deals");
      if (this.brandQ) return this.brandQ;
      if (this.kitQ === "kit") return t("rr.ftr.kits", "Kits");
      if (this.kitQ === "bare") return t("rr.home.bare", "Bare tools");
      if (String(this.$route?.query?.sort || "") === "newest") return t("rr.hdr.whatsNew", "What's new");
      return t("rr.ls.all", "Everything");
    },
    headLead() {
      if (this.kind === "deals") return this.dealsLead;
      if (this.kind === "search") return "";
      if (this.brandQ) return t("rr.ls.brandLead", "Everything from {brand} in the marketplace.", { brand: this.brandQ });
      if (this.kitQ === "kit") return t("rr.ls.kitLead", "Cordless tools with the battery and charger in the box.");
      if (this.kitQ === "bare") return t("rr.ls.bareLead", "The tool alone: the battery and charger are sold separately.");
      return t("rr.ls.allLead", "Everything in the marketplace, by department, brand, seller and price.");
    },
    kitQ() {
      return String(this.$route?.query?.kit || "");
    },
    deptList() {
      const ids = new Set(this.base.map((p) => p.category_id));
      return this.ly.cats.filter((c) => ids.has(c.id));
    },
    brandValues() {
      void this.ly.products;
      const set = new Set(this.base.map((p) => String(p.brand || "").trim()).filter(Boolean));
      return allBrands().filter((b) => set.has(b));
    },
    kitValues() {
      return ["kit", "bare"].filter((k) => this.base.some((p) => kitOf(p)?.kind === k));
    },
    bands() {
      return priceBands(this.prices).filter((b) => b.min < this.hi && (b.max == null || b.max > this.lo));
    },
    dealTop() {
      return this.kind === "deals" ? [...this.base].sort((a, b) => this.pv(b).off - this.pv(a).off || a.id - b.id).slice(0, 3) : [];
    },
    cat() {
      return this.ly.cats.find((c) => c.name === this.categoryName) || (this.remoteCat && this.remoteCat.name === this.categoryName ? this.remoteCat : null);
    },
    /* The products this page starts from. */
    base() {
      if (this.remoteKind) {
        if (this.remote === null) return [];
        if (this.kind !== "search") return this.remote;
        /* a search: Selldone's matches first, then the catalogue's own (names, departments, spec words) */
        const seen = new Set(this.remote.map((p) => p.id));
        return [...this.remote, ...this.matches(this.search).filter((p) => !seen.has(p.id))];
      }
      const all = this.ly.products;
      if (this.kind === "category") return this.cat ? inCat(this.cat.id) : all.filter((p) => String(p.category_id) === String(this.categoryName));
      if (this.kind === "search") return this.matches(this.search);
      if (this.kind === "deals") return all.filter((p) => this.pv(p).save > 0);
      /* ?brand= (a Brands menu, the home's brand tiles): only that brand */
      if (this.brandQ) return all.filter((p) => String(p.brand || "").trim() === this.brandQ);
      return all;
    },
    brandQ() {
      return this.kind === "all" ? String(this.$route?.query?.brand || "").trim() : "";
    },
    brandLead() {
      return t("ly.ls.brandLead", { one: "{n} piece from {brand}.", other: "{n} pieces from {brand}." }, { n: this.base.length, brand: this.brandQ });
    },
    prices() {
      return this.base.map((p) => this.pv(p).now);
    },
    lo() {
      return this.prices.length ? Math.floor(Math.min(...this.prices)) : 0;
    },
    hi() {
      return this.prices.length ? Math.ceil(Math.max(...this.prices)) : 0;
    },
    pctA() {
      const span = this.hi - this.lo || 1;
      return ((this.min - this.lo) / span) * 100;
    },
    pctB() {
      const span = this.hi - this.lo || 1;
      return ((this.max - this.lo) / span) * 100;
    },
    anyOffer() {
      return this.base.some((p) => this.pv(p).save > 0);
    },
    /* Regent: a department's filters from its products' own spec (rr.ts facetsOf): keys most of them share, with a
       few values each; other listings filter by department, brand, kit and price. */
    facets() {
      if (this.kind !== "category") return [];
      return facetsOf(this.base).map((x) => ({ ...x, long: x.values.some((v) => v.length > LONG) }));
    },
    sorts() {
      const s = [
        ["featured", t("ly.ls.sFeatured", "Featured")],
        ["best", t("ly.ls.sBest", "Best sellers")],
        ["review", t("ly.ls.sReview", "Customer review")],
        ["low", t("ly.ls.sLow", "Price: low to high")],
        ["high", t("ly.ls.sHigh", "Price: high to low")],
        ["new", t("ly.ls.sNew", "Newest")],
      ];
      if (this.kind === "deals") return [["saving", t("ly.ls.sSaving", "Biggest saving")], ...s.filter((x) => x[0] !== "featured" && x[0] !== "review")];
      if (this.kind === "search") return s.filter((x) => x[0] !== "review").sort((a, b) => (a[0] === "best" ? -1 : b[0] === "best" ? 1 : 0));
      return s;
    },
    sortLabel() {
      return (this.sorts.find((s) => s[0] === this.sort) || this.sorts[0])[1];
    },
    list() {
      const l = this.base.filter((p) => {
        if (this.tab !== "all" && p.category_id !== this.tab) return false;
        const now = this.pv(p).now;
        if (this.hi > this.lo && (now < this.min - 0.001 || now > this.max + 0.001)) return false;
        if (this.offer && !(this.pv(p).save > 0)) return false;
        if (this.brand.length && !this.brand.includes(String(p.brand || "").trim())) return false;
        if (this.kit && kitOf(p)?.kind !== this.kit) return false;
        for (const k of Object.keys(this.f)) if (this.f[k].length && !this.f[k].includes(String(specValue(p, k)))) return false;
        return true;
      });
      return this.sorted(l);
    },
    shown() {
      return this.snapshot || this.list;
    },
    active() {
      const out = [];
      for (const k of Object.keys(this.f)) for (const v of this.f[k]) out.push({ id: k + ":" + v, label: v, clear: () => this.toggle(k, v) });
      if (this.offer) out.push({ id: "offer", label: t("ly.ls.onOffer", "On offer"), clear: () => this.setOffer(false) });
      for (const b of this.brand) out.push({ id: "brand:" + b, label: b, clear: () => this.toggleBrand(b) });
      if (this.kit) out.push({ id: "kit", label: this.kitWord(this.kit), clear: () => this.setKit("") });
      if (this.hi > this.lo && (this.min > this.lo || this.max < this.hi))
        out.push({
          id: "price",
          label: `${money(this.min, true)}–${money(this.max, true)}`,
          clear: () => {
            this.min = this.lo;
            this.max = this.hi;
            this.update();
          },
        });
      return out;
    },
    /* "25% off every piece" / "Up to 30% off", from the live deals. */
    offs() {
      void this.currency;
      return this.ly.products.map((p) => percentOff(this.shop, p)).filter((x) => x > 0);
    },
    offLine() {
      if (!this.offs.length) return "";
      const max = Math.max(...this.offs);
      const every = this.offs.length === this.ly.products.length && Math.min(...this.offs) === max;
      return every ? t("ly.ls.offEvery", "{off}% off every piece", { off: max }) : t("ly.ls.offUpTo", "Up to {off}% off", { off: max });
    },
    /* the collection's own photo for the title band, else its three best sellers */
    catPhoto() {
      return this.cat ? collectionPhoto(this.cat) || "" : "";
    },
    catCuts() {
      return this.cat ? bySells(inCat(this.cat.id)).slice(0, 3) : [];
    },
    catLead() {
      const desc = this.cat?.description || "";
      const off = this.offLine ? this.offLine.charAt(0).toUpperCase() + this.offLine.slice(1) + "." : "";
      return [desc, off].filter(Boolean).join(" ");
    },
    dealsLead() {
      if (!this.offLine) return t("ly.ls.dealsNone", "Offers show here when the bakery has some.");
      return t("ly.ls.dealsLead", "{off}, already in the price. No code to enter.", { off: this.offLine.charAt(0).toUpperCase() + this.offLine.slice(1) });
    },
    allLead() {
      return t("ly.ls.allLead", "Every piece on the counter, collection by collection.");
    },
    sectionLabel() {
      if (this.kind === "category") return catTitle(this.cat) || "";
      if (this.kind === "deals") return t("ly.ls.dealsAria", "Every piece on offer");
      return t("ly.ls.pastries", "Pastries");
    },
    tabCats() {
      if (this.kind === "category") return [];
      const ids = new Set(this.base.map((p) => p.category_id));
      return this.ly.cats.filter((c) => ids.has(c.id));
    },
    topSave() {
      return [...this.base].filter((p) => p.quantity > 0).sort((a, b) => this.pv(b).save - this.pv(a).save || a.id - b.id)[0] || null;
    },
    /* "Popular": the words most products share, from the live catalogue. */
    popular() {
      const count = new Map();
      const catWords = new Set(this.ly.cats.flatMap((c) => catTitle(c).toLowerCase().split(/\s+/)));
      for (const p of this.ly.products) {
        const seen = new Set();
        for (const w of String(p.title || "").split(/[^\p{L}]+/u)) {
          const k = w.toLowerCase();
          if (k.length < 4 || catWords.has(k) || catWords.has(k + "s") || seen.has(k)) continue;
          seen.add(k);
          count.set(k, (count.get(k) || 0) + 1);
        }
      }
      return [...count.entries()]
        .filter(([, n]) => n >= 2)
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, 3)
        .map(([w]) => w.charAt(0).toUpperCase() + w.slice(1));
    },
    noMatchLine() {
      const ex = [...this.ly.cats.slice(0, 2).map((c) => catTitle(c).toLowerCase().replace(/s$/, "")), ...this.popular.map((w) => w.toLowerCase())].slice(0, 5);
      return ex.length ? t("ly.ls.noMatchP", "Search by pastry or flavour — {examples} — or start from a collection.", { examples: ex.join(", ") }) : t("ly.ls.noMatchP0", "Try another word, or start from a collection.");
    },
    searchPh() {
      const names = this.ly.cats.slice(0, 2).map((c) => catTitle(c).toLowerCase());
      return names.length ? t("ly.hdr.searchPh", "Search {examples}, flavours…", { examples: names.join(", ") }) : t("ly.hdr.searchPh0", "Search the bakery…");
    },
    /* Posts whose title or line has every word. */
    postHits() {
      const words = String(this.search || "").toLowerCase().split(/\s+/).filter(Boolean);
      if (!words.length) return [];
      return this.posts.filter((b) => words.every((w) => (String(b.title || "") + " " + String(b.description || "")).toLowerCase().includes(w))).slice(0, 3);
    },
  },

  watch: {
    base: {
      handler(list) {
        this.resetRange();
        this.snapshot = null;
        if (this.ready && (this.kind !== "category" || this.cat)) this.$emit("fetched", { parent: this.cat || null, products: list });
        this.$nextTick(() => this.fit());
      },
      immediate: true,
    },
    remoteCtx: {
      handler() {
        this.fetchRemote();
      },
      immediate: true,
    },
    search: {
      handler(v) {
        this.q = v || "";
        this.tab = "all";
      },
      immediate: true,
    },
    categoryName() {
      this.f = {};
      this.offer = false;
      this.tab = "all";
      this.animate = false;
      this.moreOpen = {};
    },
    shown() {
      this.$nextTick(() => this.fit());
    },
    topSave() {
      this.$nextTick(() => fitInCircle(this.$refs.dtsv));
    },
    currency() {
      this.$nextTick(() => fitInCircle(this.$refs.dtsv));
    },
  },

  created() {
    loadDm();
    loadDepts();
    /* ?kit=kit|bare, ?brand= (on any listing but a brand's own page), ?f=Key:Value|Key:Value (the mega menu's quick links) */
    if (this.kitQ === "kit" || this.kitQ === "bare") this.kit = this.kitQ;
    const bq = String(this.$route?.query?.brand || "").trim();
    if (bq && this.kind !== "all") this.brand = [bq];
    const fq = String(this.$route?.query?.f || "");
    if (fq)
      for (const part of fq.split("|")) {
        const i = part.indexOf(":");
        if (i > 0) {
          const k = part.slice(0, i);
          this.f = { ...this.f, [k]: [...(this.f[k] || []), part.slice(i + 1)] };
        }
      }
    this.sort = this.kind === "deals" ? "saving" : this.kind === "search" ? "best" : { most_sales: "best", newest: "new", cheapest: "low", most_expensive: "high" }[this.initialSort] || "featured";
  },

  mounted() {
    this.unfit = fitOnResize(() => fitInCircle(this.$refs.dtsv));
    this.mq = window.matchMedia("(min-width: 1200px)");
    this.wide = this.mq.matches;
    this.onMq = () => {
      this.wide = this.mq.matches;
      if (this.wide && this.layer.open === this.fpId) closeLayer(true);
    };
    this.mq.addEventListener?.("change", this.onMq);
    this.onDoc = (e) => {
      if (this.sortOpen && this.$refs.sortw && !this.$refs.sortw.contains(e.target)) this.sortOpen = false;
    };
    this.onKey = (e) => {
      if (e.key === "Escape" && this.sortOpen) this.sortOpen = false;
    };
    this.onResize = () => this.fit();
    document.addEventListener("click", this.onDoc, true);
    document.addEventListener("keydown", this.onKey);
    window.addEventListener("resize", this.onResize, { passive: true });
    if (this.kind === "search")
      journalPage({ page: 1, limit: 30 })
        .then(({ articles }) => (this.posts = articles || []))
        .catch(() => (this.posts = []));
    this.$nextTick(() => fitInCircle(this.$refs.dtsv));
    document.fonts?.ready?.then(() => fitInCircle(this.$refs.dtsv));
  },

  beforeUnmount() {
    this.unfit?.();
    this.mq?.removeEventListener?.("change", this.onMq);
    document.removeEventListener("click", this.onDoc, true);
    document.removeEventListener("keydown", this.onKey);
    window.removeEventListener("resize", this.onResize);
    clearTimeout(this.timer);
    if (this.layer.open === this.fpId) closeLayer(true);
  },

  methods: {
    t,
    money,
    catTitle,
    catTo,
    productTo,
    postRoute,
    fmtDate,
    breakable,
    toggleLayer,
    closeLayer,
    pv(p) {
      void this.currency;
      return priceView(this.shop, p);
    },
    img(p, big = false) {
      return productImage(p, big ? null : 128);
    },
    topImg(c) {
      const top = bySells(inCat(c.id))[0];
      return top ? productImage(top, 128) : null;
    },
    postImg(b) {
      return b.image ? window.CDN.GET_SHOP_IMAGE_PATH(b.image, null) : null;
    },
    vendorIcon,
    vendorInitials,
    vendorLine,
    kidIcon(k) {
      return catIcon(k, 256);
    },
    remoteOpts() {
      const o = {};
      if (this.kind === "category") o.with_parent = true;
      if (this.kind === "vendor") o.vendor_id = this.vendorId;
      if (this.kind === "search") o.search = this.search;
      if (this.kind === "deals") o.filter = JSON.stringify({ only_has_discount: true });
      return o;
    },
    read(offset) {
      const dir = this.kind === "category" ? this.categoryName : null;
      const go = (tries) =>
        window.$storefront.products.list(dir, offset, PAGE, this.remoteOpts()).catch((e) => {
          if (tries <= 1) throw e;
          return new Promise((ok) => setTimeout(ok, e?.response?.status === 429 ? 4000 : 800)).then(() => go(tries - 1));
        });
      return go(3);
    },
    async fetchRemote() {
      const key = this.remoteCtx;
      this.remoteKey = key;
      this.remoteMore = false;
      if (!this.remoteKind) {
        this.remote = null;
        return;
      }
      this.remote = null;
      this.remoteKids = [];
      if (this.kind === "vendor" && this.vendorId && String(this.vendor?.id) !== String(this.vendorId)) {
        this.vendor = null;
        window.$storefront.vendor
          .getVendor(this.vendorId)
          .then(({ vendor }) => {
            if (this.remoteKey === key) this.vendor = vendor || null;
          })
          .catch(() => {});
      }
      try {
        const r = await this.read(0);
        if (this.remoteKey !== key) return;
        this.remote = (r?.products || []).filter((p) => p && p.id);
        this.remoteCat = r?.parent || null;
        this.remoteKids = (r?.folders || []).filter((x) => x && x.id);
        this.remoteMore = this.remote.length >= PAGE;
      } catch (e) {
        if (this.remoteKey === key) this.remote = [];
      }
    },
    async loadMore() {
      if (this.remoteBusy || !this.remote) return;
      const key = this.remoteKey;
      this.remoteBusy = true;
      try {
        const r = await this.read(this.remote.length);
        if (this.remoteKey !== key) return;
        const seen = new Set(this.remote.map((p) => p.id));
        const more = (r?.products || []).filter((p) => p && p.id && !seen.has(p.id));
        this.remote = [...this.remote, ...more];
        this.remoteMore = (r?.products || []).length >= PAGE;
      } catch (e) {
        /* keep what is shown; the button stays for another try */
      } finally {
        this.remoteBusy = false;
      }
    },
    matches(q) {
      const words = String(q || "").toLowerCase().split(/\s+/).filter(Boolean);
      if (!words.length) return [];
      return this.ly.products
        .map((p) => {
          const title = String(p.title || "").toLowerCase();
          const hay = (title + " " + catTitle(catOf(p.category_id)) + " " + Object.values(p.spec || {}).flat().join(" ")).toLowerCase();
          let s = 0;
          for (const w of words) {
            if (title.includes(w)) s += 3;
            else if (hay.includes(w)) s += 1;
            else return { p, s: 0 };
          }
          return { p, s };
        })
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s || (b.p.sells || 0) - (a.p.sells || 0))
        .map((x) => x.p);
    },
    sorted(l) {
      const out = [...l];
      const key = this.sort;
      if (key === "best") return bySells(out);
      if (key === "review") return out.sort((a, b) => (b.rate || 0) - (a.rate || 0) || (b.rate_count || 0) - (a.rate_count || 0));
      if (key === "low") return out.sort((a, b) => this.pv(a).now - this.pv(b).now || a.id - b.id);
      if (key === "high") return out.sort((a, b) => this.pv(b).now - this.pv(a).now || a.id - b.id);
      if (key === "new") return out.sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")) || b.id - a.id);
      if (key === "saving") return out.sort((a, b) => this.pv(b).save - this.pv(a).save || a.id - b.id);
      return out;
    },
    resetRange() {
      this.min = this.lo;
      this.max = this.hi;
      /* ?price=lo-hi (a mega menu's price bands, a home tile) */
      const m = String(this.$route?.query?.price || "").match(/^([0-9]*)-([0-9]*)$/);
      if (m && this.hi > this.lo) {
        if (m[1]) this.min = Math.max(this.lo, Math.min(this.hi, Number(m[1])));
        if (m[2]) this.max = Math.min(this.hi, Math.max(this.min, Number(m[2])));
      }
    },
    /* Fewer results than columns: the cards keep their width and start the row (the owner, 23 Nov 2026: a lone result sat in the middle). */
    fit() {
      const g = this.$refs.grid;
      if (!g) return;
      const n = this.shown.length;
      const cs = getComputedStyle(g);
      const cols = parseInt(cs.getPropertyValue("--ly-cols"), 10) || 5;
      const gap = parseFloat(cs.columnGap) || 0;
      this.fitStyle = n && n < cols ? { gridTemplateColumns: `repeat(${n}, calc((100% - ${(cols - 1) * gap}px) / ${cols}))`, justifyContent: "start" } : null;
    },
    /* Dim, say "Updating results…", then draw the new list fading up. */
    update() {
      const still = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      if (still) {
        this.animate = false;
        this.snapshot = [...this.list];
        return;
      }
      this.busy = true;
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        this.busy = false;
        this.animate = true;
        this.drawn++;
        this.snapshot = [...this.list];
      }, 300);
    },
    picked(k, v) {
      return !!(this.f[k] && this.f[k].includes(v));
    },
    toggle(k, v) {
      const cur = [...(this.f[k] || [])];
      const i = cur.indexOf(v);
      if (i >= 0) cur.splice(i, 1);
      else cur.push(v);
      this.f = { ...this.f, [k]: cur };
      this.update();
    },
    toggleBrand(b) {
      this.brand = this.brand.includes(b) ? this.brand.filter((x) => x !== b) : [...this.brand, b];
      this.update();
    },
    setKit(k) {
      this.kit = k;
      this.update();
    },
    kitWord(k) {
      return k === "kit" ? t("rr.ls.kits", "Kits (battery and charger)") : t("rr.ls.bares", "Bare tools (no battery)");
    },
    bandOn(b) {
      return this.min === Math.max(this.lo, b.min) && this.max === (b.max == null ? this.hi : Math.min(this.hi, b.max)) && !(this.min === this.lo && this.max === this.hi);
    },
    setBand(b) {
      if (this.bandOn(b)) {
        this.min = this.lo;
        this.max = this.hi;
      } else {
        this.min = Math.max(this.lo, b.min);
        this.max = b.max == null ? this.hi : Math.min(this.hi, b.max);
      }
      this.update();
    },
    bandLabel(b) {
      if (!b.min) return t("rr.ls.under", "Under {v}", { v: money(b.max, true) });
      if (b.max == null) return t("rr.ls.over", "{v} and up", { v: money(b.min, true) });
      return `${money(b.min, true)} – ${money(b.max, true)}`;
    },
    setOffer(v) {
      this.offer = v;
      this.update();
    },
    setSort(s) {
      this.sort = s;
      this.sortOpen = false;
      this.update();
    },
    setTab(id) {
      this.tab = id;
      this.update();
    },
    onMin(v) {
      this.min = Math.min(Number(v), this.max);
    },
    onMax(v) {
      this.max = Math.max(Number(v), this.min);
    },
    boxMin(v) {
      const n = parseFloat(v);
      this.min = isNaN(n) ? this.lo : Math.max(this.lo, Math.min(Math.round(n), this.max));
      this.update();
    },
    boxMax(v) {
      const n = parseFloat(v);
      this.max = isNaN(n) ? this.hi : Math.min(this.hi, Math.max(Math.round(n), this.min));
      this.update();
    },
    reset() {
      this.f = {};
      this.brand = [];
      this.kit = "";
      this.offer = false;
      this.resetRange();
      this.update();
    },
    searchTo(q) {
      return { name: window.$storefront.routes.SHOP_PAGE, query: { search: q } };
    },
    submitSearch() {
      const q = this.q.trim();
      if (!q) return;
      this.$router.push(this.searchTo(q));
    },
  },
};
</script>
