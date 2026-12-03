<!--
  Reading Room: every listing page (bookmall-design/a/list-kit.js with category.html, shop.html, search.html,
  deals.html, seller.html, publisher.html). One component, six pages:

  - a category (the round photo, the name, the category's own description), every book ("All books", with the
    format shortcuts; ?tag= is a shelf, ?format=print|ebook|audio a format), a publisher (?brand=: the mark, the name,
    the other publishers as chips, and "by author" under the list), the deals (Selldone's own discount rule), a search
    (the title, the field, an honest "no results" state) and a seller's page (RrSellerHead, then every book of theirs);
  - the products are read from Selldone, 120 at a time (products.list: the category as dir, "*" for the rest, with
    vendor_id / search / tags / types / filter{only_has_discount, brands} and Selldone's own sort); the grid shows 20
    and "Show more books" brings the next ones (no count);
  - the filter panel (RrFilterPanel): Availability first, then the groups of the loaded books' own spec rows and brand
    (rr-list.ts groupsOf), the price, the seller (Selldone's vendor_id). No option shows a count. Below 960px the
    panel is a bottom sheet behind a "Filters" button;
  - the bar: a line with the shopper's own result count (only when they filtered or searched), the active filters as
    chips, the sort as the styled menu (RrSelect) with the sorts Selldone has;
  - a change of sort or seller reads again while the grid stays in place (dimmed), so the page never jumps.

  Nothing names a product, a category, a seller, a publisher or a price: another shop gets its own.
-->
<template>
  <div :class="['ly', 'ly-listing', 'rr-list', 'rr-list-' + kind]">
    <rr-seller-head v-if="kind === 'vendor'" :products="dressed" :profile="profile" :vendor="vendor" />

    <section :id="kind === 'vendor' ? 'rr-books' : undefined" :aria-label="sectionLabel" :class="['rr-sec', 'rr-lk-sec', { 'rr-sr-sec': kind === 'search', 'rr-s-books': kind === 'vendor' }]">
      <div class="rr-wrap">
        <rr-head
          v-if="kind === 'vendor'"
          :eyebrow="t('rr.sl.booksKick', 'Their books')"
          :sub="vendor ? t('rr.sl.booksP', 'Every book {name} sells here.', { name: vendor.name }) : ''"
          :title="vendor ? t('rr.sl.booksH', 'Everything from {name}', { name: vendor.name }) : t('rr.sl.booksH0', 'Their books')"
        />
        <div v-else class="rr-lk-top">
          <nav v-if="kind !== 'search'" :aria-label="t('rr.ls.crumbs', 'Breadcrumb')" class="rr-crumbs">
            <template v-for="(c, i) in crumbs" :key="i">
              <span v-if="i" class="rr-sep"><rr-icon :size="12" name="chevRight" /></span>
              <router-link v-if="c.to" :to="c.to"><bdi>{{ c.label }}</bdi></router-link>
              <span v-else aria-current="page"><bdi>{{ c.label }}</bdi></span>
            </template>
          </nav>

          <!-- a search: the title and the field -->
          <div v-if="kind === 'search'" class="rr-sr-head">
            <h1 class="rr-sr-title">
              {{ t("rr.ls.resultsFor", "Results for") }} <q>{{ search }}</q
              ><template v-if="cat"> · <bdi>{{ catTitle(cat) }}</bdi></template>
            </h1>
            <form class="rr-sr-box" role="search" @submit.prevent="submitSearch">
              <label class="rr-sr-field">
                <rr-icon :size="20" name="search" />
                <input :aria-label="t('rr.ls.searchBooks', 'Search books')" :value="q" autocomplete="off" enterkeyhint="search" type="search" @input="q = $event.target.value" />
                <button v-if="q" :aria-label="t('rr.ls.clearSearch', 'Clear search')" class="rr-icon-btn rr-sr-clear" type="button" @click="q = ''"><rr-icon :size="20" name="close" /></button>
                <button class="rr-btn rr-btn-primary rr-sr-go" type="submit">{{ t("rr.ls.searchBtn", "Search") }}</button>
              </label>
            </form>
          </div>

          <!-- a category -->
          <div v-else-if="kind === 'category'" :class="['rr-title-band', 'rr-lk-band', { 'rr-cat-band': !!catPhoto }]">
            <span v-if="catPhoto" aria-hidden="true" class="rr-cat-disc"><img :src="catPhoto" alt="" /></span>
            <div>
              <p class="rr-eyebrow">{{ t("rr.ls.category", "Category") }}</p>
              <h1><bdi>{{ headTitle }}</bdi></h1>
              <p v-if="catDesc" class="rr-cat-desc" data-shop-text>{{ catDesc }}</p>
              <nav v-if="kids.length" :aria-label="t('rr.ls.kids', 'In this category')" class="rr-chip-row rr-lk-scroll">
                <router-link v-for="k in kids" :key="k.id" :to="catTo(k)" class="rr-chip"><bdi>{{ catTitle(k) }}</bdi></router-link>
              </nav>
            </div>
          </div>

          <!-- a publisher (the product brand) -->
          <div v-else-if="brandQ" class="rr-title-band rr-lk-band">
            <div class="rr-pub-band">
              <span aria-hidden="true" class="rr-pub-mark"
                >{{ pubMark[0] }}<i>{{ pubMark[1] }}</i></span
              >
              <div>
                <p class="rr-eyebrow">{{ t("rr.ls.publisher", "Publisher") }}</p>
                <h1><bdi>{{ brandQ }}</bdi></h1>
                <p class="rr-pub-desc">{{ t("rr.ls.pubLead", "Books from this publisher, sold here by independent booksellers.") }}</p>
              </div>
              <nav v-if="allBrands.length > 1" :aria-label="t('rr.ls.otherPubs', 'Other publishers')" class="rr-chip-row rr-pub-switch rr-lk-scroll">
                <router-link v-for="b in allBrands" :key="b" :aria-current="b === brandQ ? 'page' : undefined" :to="brandTo(b)" class="rr-chip"><bdi>{{ b }}</bdi></router-link>
              </nav>
            </div>
          </div>

          <!-- the deals -->
          <div v-else-if="kind === 'deals'" class="rr-title-band rr-lk-band rr-deal-band">
            <div>
              <p class="rr-eyebrow">{{ t("rr.ls.deals", "Deals") }}</p>
              <h1>{{ t("rr.ls.dealsH", "Books on offer") }}</h1>
              <p>{{ t("rr.ls.dealsP", "Each discount is set by the bookseller who offers it, and the saving is shown on every book.") }}</p>
            </div>
            <nav v-if="savingSteps.length" :aria-label="t('rr.ls.saving', 'Saving')" class="rr-deal-quick rr-lk-scroll">
              <button :aria-pressed="!saving ? 'true' : 'false'" class="rr-chip" type="button" @click="setSaving('')">{{ t("rr.ls.allDeals", "All deals") }}</button>
              <button v-for="n in savingSteps" :key="n" :aria-pressed="saving === String(n) ? 'true' : 'false'" class="rr-chip" type="button" @click="setSaving(String(n))">
                <rr-icon :size="16" name="tag" />{{ t("rr.ls.offOrMore", "{n}% off or more", { n }) }}
              </button>
            </nav>
          </div>

          <!-- every book, a shelf (tag) or a format -->
          <div v-else class="rr-title-band rr-lk-band rr-shop-band">
            <div>
              <p class="rr-eyebrow">{{ tagQ ? t("rr.ls.shelf", "Shelf") : t("rr.ls.shop", "Shop") }}</p>
              <h1><bdi>{{ headTitle }}</bdi></h1>
              <p v-if="!tagQ">{{ t("rr.ls.allLead", "Every book from every seller, in one place. Narrow it down by format, seller, publisher or price.") }}</p>
            </div>
            <nav v-if="formats.length > 1" :aria-label="t('rr.ls.formats', 'Formats')" class="rr-shop-fmts rr-lk-scroll">
              <router-link :aria-current="!formatQ ? 'page' : undefined" :class="['rr-chip', { 'rr-is-on': !formatQ }]" :to="formatTo('')"><rr-icon :size="16" name="grid" />{{ t("rr.ls.allFormats", "All formats") }}</router-link>
              <router-link v-for="f in formats" :key="f.id" :aria-current="formatQ === f.id ? 'page' : undefined" :class="['rr-chip', { 'rr-is-on': formatQ === f.id }]" :to="formatTo(f.id)"
                ><rr-icon :name="f.icon" :size="16" />{{ f.label }}</router-link
              >
            </nav>
          </div>
        </div>

        <!-- nothing here at all (an empty category, a seller without books, no deals today) -->
        <div v-if="nothing && kind !== 'search'" class="rr-empty">
          <span class="rr-empty-ic"><rr-icon :size="24" name="book" /></span>
          <h2 class="rr-empty-title">{{ emptyTitle }}</h2>
          <p class="rr-empty-text">{{ t("rr.ls.emptyP", "Books show here as soon as a seller lists them. The rest of the shop is open.") }}</p>
          <div class="rr-empty-act">
            <router-link :to="allTo" class="rr-btn rr-btn-primary"><rr-icon :size="18" name="book" />{{ t("rr.ls.browseAll", "Browse all books") }}</router-link>
          </div>
        </div>

        <div v-else-if="!nothing" class="rr-lk">
          <aside :aria-label="t('rr.ls.filters', 'Filters')" class="rr-lk-side">
            <rr-filter-panel :active="activeCount" :groups="panelGroups" :price="pricePanel" :toggles="toggles" @clear="reset" @pick="pick" @price="setPrice" @toggle="setToggle" />
          </aside>
          <div class="rr-lk-main">
            <div class="rr-lk-bar">
              <button ref="fbtn" :aria-expanded="sheet ? 'true' : 'false'" aria-haspopup="dialog" class="rr-btn rr-btn-quiet rr-btn-sm rr-lk-fbtn" type="button" @click="openSheet">
                <rr-icon :size="16" name="filter" />{{ t("rr.ls.filters", "Filters") }}<i class="rr-badge">{{ activeCount || "" }}</i>
              </button>
              <p aria-live="polite" class="rr-lk-count">
                <template v-if="countLine"
                  ><b>{{ countLine.n }}</b> {{ countLine.text }}</template
                >
              </p>
              <router-link v-if="cmpN" :to="compareTo" class="rr-btn rr-btn-quiet rr-btn-sm rr-lk-cmp"><rr-icon :size="16" name="compare" />{{ t("rr.card.compare", "Compare") }}<i class="rr-badge">{{ cmpN }}</i></router-link>
              <div class="rr-lk-sortwrap">
                <span class="rr-lk-sortlbl">{{ t("rr.ls.sortBy", "Sort by") }}</span>
                <rr-select :label="t('rr.ls.sortBy', 'Sort by')" :model-value="sort" :options="sorts" pill @update:model-value="setSort" />
              </div>
            </div>

            <div v-if="chips.length" class="rr-lk-chips rr-chip-row">
              <button v-for="c in chips" :key="c.id" :aria-label="t('rr.ls.removeFilter', 'Remove filter {name}', { name: c.label })" class="rr-chip" type="button" @click="c.clear()">
                <bdi>{{ c.label }}</bdi><rr-icon :size="14" name="close" />
              </button>
              <button class="rr-text-btn" type="button" @click="reset">{{ t("rr.ls.clearAll", "Clear all") }}</button>
            </div>

            <div v-if="!ready" aria-hidden="true" class="rr-grid rr-lk-grid">
              <div v-for="i in 10" :key="i" class="rr-card rr-skel"><div class="rr-card-plate"></div><div class="rr-card-body"><span></span><span></span><span></span></div></div>
            </div>
            <div v-else-if="shown.length" :aria-busy="busy ? 'true' : 'false'" :class="['rr-grid', 'rr-lk-grid', { 'rr-is-busy': busy }]">
              <ly-card v-for="(p, i) in shown" :key="p.id" :eager="i < 10" :product="p" :vendor="cardVendor" compare />
            </div>
            <div v-else class="rr-lk-none">
              <div class="rr-empty">
                <span class="rr-empty-ic"><rr-icon :size="24" name="filter" /></span>
                <h3 class="rr-empty-title">{{ t("rr.ls.noneT", "No books match these filters") }}</h3>
                <p class="rr-empty-text">{{ t("rr.ls.noneP", "Remove a filter or widen the price range to see more.") }}</p>
                <div class="rr-empty-act">
                  <button class="rr-btn rr-btn-primary" type="button" @click="reset">{{ t("rr.ls.clearFilters", "Clear all filters") }}</button>
                </div>
              </div>
            </div>
            <div v-if="ready && canMore" class="rr-lk-more">
              <button :disabled="remoteBusy" class="rr-btn rr-btn-outline" type="button" @click="more">{{ t("rr.ls.more", "Show more books") }}<rr-icon :size="18" name="chevDown" /></button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- a search that found nothing -->
    <section v-if="nothing && kind === 'search'" aria-labelledby="rr-nr-h" class="rr-sec rr-band-tint">
      <div class="rr-wrap">
        <div class="rr-nr-wrap">
          <div class="rr-nr-main">
            <h2 id="rr-nr-h" class="rr-sr-title">
              {{ t("rr.ls.noResultsFor", "No results for") }} <q>{{ search }}</q>
            </h2>
            <div class="rr-empty">
              <span class="rr-empty-ic"><rr-icon :size="24" name="search" /></span>
              <h3 class="rr-empty-title">{{ t("rr.ls.nrT", "Nothing on our shelves matches that yet") }}</h3>
              <p class="rr-empty-text">{{ t("rr.ls.nrP", "We looked through titles, authors, publishers and descriptions. Try one of the next steps, or ask us to look for a book.") }}</p>
              <div class="rr-empty-act">
                <router-link :to="allTo" class="rr-btn rr-btn-primary"><rr-icon :size="18" name="book" />{{ t("rr.ls.browseAll", "Browse all books") }}</router-link>
                <router-link :to="contactTo" class="rr-btn rr-btn-quiet"><rr-icon :size="18" name="mail" />{{ t("rr.ls.askUs", "Ask us to find it") }}</router-link>
              </div>
            </div>
          </div>
          <div class="rr-nr-steps">
            <h3>{{ t("rr.ls.nextSteps", "Next steps") }}</h3>
            <div v-for="(s, i) in steps" :key="s.id" class="rr-nr-step">
              <span class="rr-nr-n">{{ i + 1 }}</span>
              <div>
                <h4>{{ s.title }}</h4>
                <p>{{ s.text }}</p>
                <div v-if="s.chips" class="rr-chip-row">
                  <router-link v-for="c in s.chips" :key="c.label" :aria-current="undefined" :to="c.to" class="rr-chip"><rr-icon v-if="c.icon" :name="c.icon" :size="16" /><bdi>{{ c.label }}</bdi></router-link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- a category: the next three categories -->
    <section v-if="kind === 'category' && neighbours.length" aria-labelledby="rr-nb-h" class="rr-sec rr-band-tint">
      <div class="rr-wrap">
        <rr-head :eyebrow="t('rr.ls.keep', 'Keep browsing')" :more="t('rr.ls.allBooks', 'All books')" :title="t('rr.ls.neighbours', 'Neighbouring shelves')" :to="allTo" id="rr-nb-h" />
        <div class="rr-nb">
          <router-link v-for="c in neighbours" :key="c.id" :to="catTo(c)" class="rr-nb-i">
            <span class="rr-nb-i-ph"><img v-if="photoOf(c)" :src="photoOf(c)" alt="" loading="lazy" /></span>
            <span class="rr-nb-i-body"
              ><span
                ><b class="rr-nb-i-t"><bdi>{{ catTitle(c) }}</bdi></b
                ><span v-if="c.description" class="rr-nb-i-p" data-shop-text>{{ c.description }}</span></span
              ><span aria-hidden="true" class="rr-nb-i-go"><rr-icon :size="18" name="arrowRight" /></span
            ></span>
          </router-link>
        </div>
      </div>
    </section>

    <!-- a publisher: its writers, A to Z by surname -->
    <section v-if="brandQ && authorGroups.length" aria-labelledby="rr-au-h" class="rr-sec rr-band-tint">
      <div class="rr-wrap">
        <rr-head :eyebrow="t('rr.ls.byAuthor', 'By author')" :sub="t('rr.ls.byAuthorP', 'Sorted by surname. Pick a letter to jump.')" :title="t('rr.ls.writersOf', 'The writers of {name}', { name: brandQ })" id="rr-au-h" />
        <nav :aria-label="t('rr.ls.byLetter', 'Authors by letter')" class="rr-az">
          <template v-for="L in letters" :key="L.l">
            <a v-if="L.on" :aria-label="t('rr.ls.letter', 'Authors starting with {l}', { l: L.l })" :href="'#rr-au-' + L.l" @click.prevent="jump('rr-au-' + L.l)">{{ L.l }}</a>
            <span v-else aria-hidden="true">{{ L.l }}</span>
          </template>
        </nav>
        <div class="rr-au-groups">
          <section v-for="g in authorGroups" :id="'rr-au-' + g.l" :key="g.l" :aria-label="g.l" class="rr-au-group">
            <p aria-hidden="true" class="rr-au-letter">{{ g.l }}</p>
            <div v-for="p in g.list" :key="p.id" class="rr-au">
              <router-link :to="productTo(p)" aria-hidden="true" class="rr-mini-plate" tabindex="-1"><img :src="img(p)" alt="" loading="lazy" /></router-link>
              <div class="rr-au-b">
                <p class="rr-au-name"><bdi>{{ authorOf(p) }}</bdi></p>
                <p class="rr-au-book">
                  <router-link :to="productTo(p)"><bdi>{{ p.title }}</bdi></router-link>
                </p>
                <p class="rr-au-meta">
                  {{ [specList(p, "Genre")[0], formatOf(p)].filter(Boolean).join(" · ") }} · <b>{{ money(pv(p).now) }}</b>
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </section>

    <!-- the phone's filter sheet -->
    <teleport to="body">
      <div v-if="sheet" :dir="rtl ? 'rtl' : 'ltr'" class="ly rr-lk-sheethost">
        <div :aria-label="t('rr.ls.filters', 'Filters')" aria-modal="true" class="rr-lk-sheet" role="dialog">
          <div class="rr-lk-scrim" @click="closeSheet()"></div>
          <div class="rr-lk-sheet-panel">
            <div class="rr-lk-sheet-head">
              <h2>{{ t("rr.ls.filters", "Filters") }}</h2>
              <button ref="sheetx" :aria-label="t('rr.ls.closeFilters', 'Close filters')" class="rr-icon-btn" type="button" @click="closeSheet()"><rr-icon :size="20" name="close" /></button>
            </div>
            <div class="rr-lk-sheet-body">
              <rr-filter-panel :active="activeCount" :groups="panelGroups" :price="pricePanel" :toggles="toggles" @clear="reset" @pick="pick" @price="setPrice" @toggle="setToggle" />
            </div>
            <div class="rr-lk-sheet-foot">
              <button class="rr-btn rr-btn-quiet" type="button" @click="reset">{{ t("rr.ls.clearAll", "Clear all") }}</button>
              <button class="rr-btn rr-btn-primary" type="button" @click="closeSheet()">{{ list.length ? t("rr.ls.done", "Done") : t("rr.ls.noMatches", "No matches") }}</button>
            </div>
          </div>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script>
import LyCard from "../ui/LyCard.vue";
import RrIcon from "../room/shell/RrIcon.vue";
import RrSelect from "../room/ui/RrSelect.vue";
import RrHead from "../room/home/RrHead.vue";
import RrFilterPanel from "../room/list/RrFilterPanel.vue";
import RrSellerHead from "../room/list/RrSellerHead.vue";
import { catOf, catTitle, catTo, ly, loadDm, lockPage, money, priceView, productImage, productTo, scrollBehavior } from "../ly";
import { catalogueRoute } from "../../kalio/kalio-catalog";
import { currentCurrency, isRtl, regionState, signOf } from "../../region-switcher/region";
import { t } from "../../kalio/i18n/kalio-i18n";
import { collectionPhoto } from "../ly-photos";
import { catIcon, loadVendors, market } from "../room/rr-market";
import { brands as shopBrands } from "../room/rr";
import { authorOf, groupsOf, groupValues, inStock, kindOf, sellerProfile, specList } from "../room/list/rr-list";
import { liveTags, loadTags, tagLabel } from "../room/home/rr-home";

/* one read brings this many products; the grid shows SHOW of them and "Show more books" the next ones */
const PAGE = 120;
const SHOW = 20;
/* Selldone's own sorts (products.list sort) */
const SORTS = ["newest", "bestselling", "cheapest", "most_expensive", "most_visited"];
const SORT_ALIAS = { most_sales: "bestselling", best: "bestselling", new: "newest", low: "cheapest", high: "most_expensive", most_popular: "most_visited" };
const SAVINGS = [10, 15, 20, 25, 30, 40, 50, 60, 70];
/* what a card and the filters need that Selldone's product list does not send */
const RICH = ["spec", "spec_order", "brand", "product_variants", "title_en", "pros", "cons", "tags"];

export default {
  name: "LyListing",
  components: { LyCard, RrIcon, RrSelect, RrHead, RrFilterPanel, RrSellerHead },
  props: {
    categoryName: { type: String, default: null },
    search: { type: String, default: "" },
    deals: Boolean,
    initialSort: { type: String, default: "" },
  },
  /* fetched: the page's search-engine data (StorefrontSeo.updateProducts). ready: the first list is drawn. */
  emits: ["fetched", "ready"],

  data: () => ({
    ly,
    market,
    region: regionState,
    q: "",
    sort: "",
    sel: {},
    stock: false,
    deal: false,
    saving: "",
    sellerPick: "",
    min: 0,
    max: 0,
    limit: SHOW,
    busy: false,
    sheet: false,
    remote: null,
    remoteKey: "",
    remoteCat: null,
    remoteKids: [],
    remoteMore: false,
    remoteBusy: false,
    vendor: null,
    augment: null,
    tagsReady: false,
    /* id -> the full record of a product the catalogue kept for the home does not hold */
    extra: {},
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
    vendorId() {
      return this.$route?.params?.vendor_id || (!this.categoryName ? this.$route?.query?.vendor_id : null) || null;
    },
    kind() {
      if (this.search) return "search";
      if (this.categoryName) return "category";
      if (this.vendorId) return "vendor";
      if (this.deals) return "deals";
      return "all";
    },
    brandQ() {
      if (this.kind !== "all") return "";
      const q = this.$route?.query || {};
      if (q.brand) return String(q.brand).trim();
      /* Selldone's own brand filter in the address (?filter={"brands":["…"]}) opens the same page */
      try {
        return String((q.filter ? JSON.parse(q.filter) : null)?.brands?.[0] || "").trim();
      } catch {
        return "";
      }
    },
    tagQ() {
      const q = this.$route?.query || {};
      return this.kind === "all" ? String(q.tag || q.tags || "").trim() : "";
    },
    formatQ() {
      const f = String(this.$route?.query?.format || "");
      return this.kind === "all" && ["print", "ebook", "audio"].includes(f) ? f : "";
    },
    /* what a full read depends on (a new one shows the placeholder cards) */
    remoteCtx() {
      return [this.kind, this.categoryName || "", this.vendorId || "", this.search || "", this.brandQ, this.tagQ, this.formatQ].join("|");
    },
    ready() {
      return this.remote !== null && this.ly.ready;
    },
    /* the catalogue's records by id: they carry the spec rows, the brand and the options the list read leaves out */
    byId() {
      return new Map(this.ly.products.map((p) => [p.id, p]));
    },
    cat() {
      if (!this.categoryName) return null;
      return this.ly.cats.find((c) => c.name === this.categoryName) || (this.remoteCat && this.remoteCat.name === this.categoryName ? this.remoteCat : null);
    },
    kids() {
      return this.kind === "category" ? (this.remoteKids || []).filter((k) => !k.is_empty && ((k.products || 0) > 0 || (k.categories || 0) > 0)) : [];
    },
    catPhoto() {
      return this.cat ? collectionPhoto(this.cat) || catIcon(this.cat, 256) || "" : "";
    },
    catDesc() {
      return String(this.cat?.description || "").trim();
    },
    profile() {
      return sellerProfile(this.augment);
    },
    allTo() {
      return catalogueRoute({ sort: "featured" });
    },
    contactTo() {
      return { name: window.$storefront.routes.SHOP_CONTACT_US };
    },
    headTitle() {
      if (this.kind === "category") return catTitle(this.cat) || "";
      if (this.kind === "vendor") return this.vendor?.name || "";
      if (this.tagQ) return tagLabel(this.tagQ);
      if (this.formatQ) return this.formatWord(this.formatQ);
      return t("rr.ls.allBooks", "All books");
    },
    sectionLabel() {
      if (this.kind === "search") return t("rr.ls.searchAria", "Search results");
      if (this.kind === "deals") return t("rr.ls.dealsH", "Books on offer");
      return this.headTitle || t("rr.ls.allBooks", "All books");
    },
    crumbs() {
      const out = [{ label: t("rr.ls.home", "Home"), to: { path: "/" } }];
      if (this.kind === "category") out.push({ label: t("rr.ls.allBooks", "All books"), to: this.allTo }, { label: this.headTitle });
      else if (this.kind === "deals") out.push({ label: t("rr.ls.deals", "Deals") });
      else if (this.brandQ) out.push({ label: t("rr.ls.publishers", "Publishers"), to: { name: "RrBrands" } }, { label: this.brandQ });
      else if (this.tagQ || this.formatQ) out.push({ label: t("rr.ls.allBooks", "All books"), to: this.allTo }, { label: this.headTitle });
      else out.push({ label: t("rr.ls.allBooks", "All books") });
      return out;
    },
    emptyTitle() {
      if (this.kind === "deals") return t("rr.ls.noDeals", "No books are on offer right now");
      if (this.kind === "vendor") return t("rr.ls.noSellerBooks", "This seller has no books listed yet");
      return t("rr.ls.emptyT", "No books on this shelf yet");
    },
    /* the publisher's two-letter mark ("Hp" for Harborvine Press) */
    pubMark() {
      const w = this.brandQ.split(/\s+/).filter(Boolean);
      return [(w[0] || "").charAt(0).toUpperCase(), (w[1] || "").charAt(0).toLowerCase()];
    },
    allBrands() {
      void this.ly.products;
      const list = shopBrands();
      return list.includes(this.brandQ) || !this.brandQ ? list : [this.brandQ, ...list];
    },
    /* the formats the shop really has (the catalogue kept for the home), for the shortcuts */
    formats() {
      const seen = new Set(this.ly.products.map((p) => kindOf(p)));
      return [
        { id: "print", icon: "book", label: t("rr.ls.fPrint", "Print") },
        { id: "ebook", icon: "ebook", label: t("rr.ls.fEbooks", "Ebooks") },
        { id: "audio", icon: "audio", label: t("rr.ls.fAudio", "Audiobooks") },
      ].filter((f) => seen.has(f.id));
    },

    /* ── the books ── */
    /* each book read from Selldone with its own spec rows, brand and options (Selldone's list leaves them out) */
    dressed() {
      const out = [];
      for (const p of this.remote || []) {
        const rich = this.extra[p.id] || this.byId.get(p.id);
        if (!rich || rich === p) {
          out.push(p);
          continue;
        }
        let d = this.dress.get(p);
        if (!d || d.rich !== rich) {
          const rec = { ...p };
          for (const k of RICH) if (rec[k] == null && rich[k] != null) rec[k] = rich[k];
          d = { rich, rec };
          this.dress.set(p, d);
        }
        out.push(d.rec);
      }
      return out;
    },
    base() {
      if (!this.ready) return [];
      let l = this.dressed;
      if (this.kind === "search" && !this.sort && !this.sellerPick) {
        /* Selldone's matches first, then the catalogue's own (authors, publishers, genres: the spec words) */
        const seen = new Set(l.map((p) => p.id));
        l = [...l, ...this.matches(this.search).filter((p) => !seen.has(p.id))];
      }
      if (this.formatQ) l = l.filter((p) => kindOf(p) === this.formatQ);
      return l;
    },
    nothing() {
      return this.ready && !this.base.length && !this.sellerPick && !this.busy;
    },
    groups() {
      return groupsOf(this.base).filter((g) => !(g.kind === "brand" && this.brandQ));
    },
    prices() {
      return this.base.map((p) => this.pv(p).now).filter((x) => x > 0);
    },
    lo() {
      return this.prices.length ? Math.floor(Math.min(...this.prices)) : 0;
    },
    hi() {
      return this.prices.length ? Math.ceil(Math.max(...this.prices)) : 0;
    },
    priceOn() {
      return this.hi > this.lo && (this.min > this.lo || this.max < this.hi);
    },
    pricePanel() {
      return this.hi > this.lo ? { lo: this.lo, hi: this.hi, min: Math.max(this.lo, Math.min(this.min, this.hi)), max: Math.min(this.hi, Math.max(this.max, this.lo)), sign: this.sign } : null;
    },
    savingSteps() {
      if (this.kind !== "deals") return [];
      const offs = this.base.map((p) => this.pv(p).off).filter((x) => x > 0);
      return SAVINGS.filter((n) => offs.some((x) => x >= n) && offs.some((x) => x < n)).slice(-3);
    },
    toggles() {
      const out = [];
      out.push({ id: "stock", label: t("rr.ls.inStockOnly", "In stock only"), on: this.stock });
      if (this.kind !== "deals") out.push({ id: "deal", label: t("rr.ls.discountedOnly", "Discounted only"), on: this.deal });
      return out;
    },
    panelGroups() {
      const out = [];
      if (this.savingSteps.length)
        out.push({
          id: "saving",
          label: t("rr.ls.saving", "Saving"),
          single: true,
          values: this.savingSteps.map((n) => ({ value: String(n), label: t("rr.ls.offOrMore", "{n}% off or more", { n }), on: this.saving === String(n) })),
        });
      for (const g of this.groups) out.push({ id: g.key, label: this.groupLabel(g), values: g.values.map((v) => ({ value: v, label: v, on: (this.sel[g.key] || []).includes(v) })) });
      if (this.kind !== "vendor" && this.market.vendors.length > 1)
        out.push({
          id: "seller",
          label: t("rr.opt.seller", "Seller"),
          single: true,
          last: true,
          values: this.market.vendors.map((v) => ({ value: String(v.id), label: v.name, on: String(this.sellerPick) === String(v.id) })),
        });
      return out;
    },
    list() {
      const l = this.base.filter((p) => {
        for (const g of this.groups) {
          const s = this.sel[g.key];
          if (!s || !s.length) continue;
          const vals = groupValues(p, g);
          if (!s.some((x) => vals.includes(x))) return false;
        }
        const pv = this.pv(p);
        if (this.priceOn && (pv.now < this.min - 0.001 || pv.now > this.max + 0.001)) return false;
        if (this.stock && !inStock(p)) return false;
        if (this.deal && !(pv.save > 0)) return false;
        if (this.saving && !(pv.off >= Number(this.saving))) return false;
        return true;
      });
      /* a book out of stock comes last whatever the sort */
      return [...l.filter(inStock), ...l.filter((p) => !inStock(p))];
    },
    shown() {
      return this.list.slice(0, this.limit);
    },
    canMore() {
      return this.list.length > this.limit || this.remoteMore;
    },
    chips() {
      const out = [];
      for (const g of this.groups) for (const v of this.sel[g.key] || []) out.push({ id: g.key + ":" + v, label: v, clear: () => this.pick(g.key, v, false) });
      if (this.saving) out.push({ id: "saving", label: t("rr.ls.offOrMore", "{n}% off or more", { n: this.saving }), clear: () => this.setSaving("") });
      if (this.priceOn) out.push({ id: "price", label: `${money(this.min, true)} – ${money(this.max, true)}`, clear: () => this.setPrice({ min: this.lo, max: this.hi }) });
      if (this.stock) out.push({ id: "stock", label: t("rr.ls.inStock", "In stock"), clear: () => this.setToggle("stock", false) });
      if (this.deal) out.push({ id: "deal", label: t("rr.ls.discounted", "Discounted"), clear: () => this.setToggle("deal", false) });
      if (this.sellerPick && this.pickedVendor) out.push({ id: "seller", label: this.pickedVendor.name, clear: () => this.pick("seller", String(this.sellerPick), false) });
      return out;
    },
    activeCount() {
      return this.chips.length;
    },
    /* the shopper's own result count: only after they searched or filtered, and only when every match is loaded */
    countLine() {
      if (!this.ready || this.remoteMore) return null;
      const n = this.list.length;
      if (this.kind === "search") return { n, text: t("rr.ls.nResultsFor", { one: "result for “{q}”", other: "results for “{q}”" }, { n, q: this.search }) };
      if (!this.activeCount) return null;
      return { n, text: t("rr.ls.nBooks", { one: "book", other: "books" }, { n }) };
    },
    sorts() {
      const first = this.kind === "search" ? t("rr.ls.sBest", "Best match") : t("rr.ls.sFeatured", "Featured");
      return [
        { value: "", label: first },
        { value: "newest", label: t("rr.ls.sNew", "Newest") },
        { value: "bestselling", label: t("rr.ls.sSelling", "Bestselling") },
        { value: "cheapest", label: t("rr.ls.sLow", "Price: low to high") },
        { value: "most_expensive", label: t("rr.ls.sHigh", "Price: high to low") },
        { value: "most_visited", label: t("rr.ls.sVisited", "Most visited") },
      ];
    },
    pickedVendor() {
      return this.sellerPick ? this.market.vendors.find((v) => String(v.id) === String(this.sellerPick)) || null : null;
    },
    cardVendor() {
      return this.kind === "vendor" ? this.vendor : this.pickedVendor;
    },
    cmpList() {
      return this.$store.getters.getProductsComparison || [];
    },
    cmpN() {
      return this.cmpList.length;
    },
    compareTo() {
      return { name: window.$storefront.routes.COMPARISON_PAGE, query: { list: this.cmpList.map((p) => "p" + p.id + (p.variant?.id ? "v" + p.variant.id : "")).join("_") } };
    },

    /* ── a category's neighbours, a publisher's writers, a failed search's next steps ── */
    neighbours() {
      const cats = this.ly.cats.filter((c) => c && !c.is_empty && (c.products || 0) + (c.categories || 0) > 0);
      const i = cats.findIndex((c) => c.id === this.cat?.id);
      if (i < 0 || cats.length < 2) return [];
      const out = [];
      for (let n = 1; n <= 3 && n < cats.length; n++) out.push(cats[(i + n) % cats.length]);
      return out;
    },
    authorGroups() {
      if (!this.brandQ) return [];
      const surname = (a) => a.split(/\s+/).filter(Boolean).pop() || "";
      const map = new Map();
      for (const p of this.base) {
        const a = authorOf(p);
        const l = surname(a).charAt(0).toUpperCase();
        if (!a || !l) continue;
        if (!map.has(l)) map.set(l, []);
        map.get(l).push(p);
      }
      return [...map.keys()]
        .sort((a, b) => a.localeCompare(b))
        .map((l) => ({ l, list: map.get(l).sort((a, b) => surname(authorOf(a)).localeCompare(surname(authorOf(b))) || authorOf(a).localeCompare(authorOf(b)) || String(a.title).localeCompare(String(b.title))) }));
    },
    letters() {
      const on = new Set(this.authorGroups.map((g) => g.l));
      const az = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
      const extra = [...on].filter((l) => !az.includes(l));
      return [...az, ...extra].map((l) => ({ l, on: on.has(l) }));
    },
    steps() {
      const out = [{ id: "spell", title: t("rr.ls.st1", "Check the spelling"), text: t("rr.ls.st1p", "One wrong letter is enough to miss a book. Try fewer words, or only the author’s last name.") }];
      const tags = this.tagsReady ? liveTags().slice(0, 8) : [];
      if (tags.length)
        out.push({
          id: "mood",
          title: t("rr.ls.st2", "Search by mood"),
          text: t("rr.ls.st2p", "Not sure of the title? Start from the kind of book you want."),
          chips: tags.map((x) => ({ label: tagLabel(x), to: catalogueRoute({ tag: x }) })),
        });
      if (this.formats.length > 1)
        out.push({
          id: "format",
          title: t("rr.ls.st3", "Try another format"),
          text: t("rr.ls.st3p", "Many books come in more than one format."),
          chips: this.formats.map((f) => ({ label: f.label, icon: f.icon, to: this.formatTo(f.id) })),
        });
      return out;
    },
  },

  watch: {
    remoteCtx: {
      handler() {
        this.fetchRemote(false);
      },
      immediate: true,
    },
    search: {
      handler(v) {
        this.q = v || "";
      },
      immediate: true,
    },
    initialSort(v) {
      const s = this.sortOf(v);
      if (s !== this.sort) this.setSort(s);
    },
    nothing: {
      handler(v) {
        if (v && this.kind === "search") loadTags().then(() => (this.tagsReady = true));
      },
      immediate: true,
    },
  },

  created() {
    this.dress = new WeakMap();
    loadDm();
    loadVendors();
    this.sort = this.sortOf(this.initialSort);
    const q = this.$route?.query || {};
    /* a category narrowed from another page: ?brand= (the publishers page), ?vendor_id= (a seller's shelves) */
    if (this.kind !== "all" && q.brand) this.sel = { brand: [String(q.brand).trim()] };
    if (this.categoryName && q.vendor_id) this.sellerPick = String(q.vendor_id);
    if (q.instock === "1") this.stock = true;
  },

  mounted() {
    this.onKey = (e) => {
      if (e.key === "Escape" && this.sheet) this.closeSheet();
    };
    this.mq = window.matchMedia("(min-width: 961px)");
    this.onMq = () => {
      if (this.mq.matches && this.sheet) this.closeSheet(true);
    };
    document.addEventListener("keydown", this.onKey);
    this.mq.addEventListener?.("change", this.onMq);
  },

  beforeUnmount() {
    document.removeEventListener("keydown", this.onKey);
    this.mq?.removeEventListener?.("change", this.onMq);
    if (this.sheet) lockPage(false);
  },

  methods: {
    t,
    money,
    catTitle,
    catTo,
    productTo,
    authorOf,
    specList,
    pv(p) {
      void this.currency;
      return priceView(this.shop, p);
    },
    img(p) {
      return productImage(p);
    },
    photoOf(c) {
      return collectionPhoto(c) || catIcon(c, 512);
    },
    formatOf(p) {
      return specList(p, "Format").join(", ");
    },
    formatWord(f) {
      return f === "print" ? t("rr.ls.fPrint", "Print") : f === "ebook" ? t("rr.ls.fEbooks", "Ebooks") : t("rr.ls.fAudio", "Audiobooks");
    },
    formatTo(f) {
      return f ? catalogueRoute({ format: f }) : this.allTo;
    },
    brandTo(b) {
      return catalogueRoute({ brand: b });
    },
    sortOf(v) {
      const s = SORT_ALIAS[v] || v;
      return SORTS.includes(s) ? s : "";
    },
    groupLabel(g) {
      if (g.kind === "brand") return t("rr.ls.publisher", "Publisher");
      const k = g.key;
      if (/^format$/i.test(k)) return t("rr.ls.format", "Format");
      if (/^author$/i.test(k)) return t("rr.ls.author", "Author");
      if (/^genre$/i.test(k)) return t("rr.ls.genre", "Genre");
      if (/^language$/i.test(k)) return t("rr.ls.language", "Language");
      if (/^reading age$/i.test(k)) return t("rr.ls.age", "Reading age");
      if (/^(publication )?year( published)?$/i.test(k)) return t("rr.ls.year", "Year");
      return k;
    },

    /* ── reading from Selldone ── */
    remoteOpts() {
      const o = {};
      const filter = {};
      if (this.kind === "category" || (this.kind === "search" && this.categoryName)) o.with_parent = true;
      const vid = this.kind === "vendor" ? this.vendorId : this.sellerPick;
      if (vid) o.vendor_id = vid;
      if (this.search) o.search = this.search;
      if (this.kind === "deals") filter.only_has_discount = true;
      if (this.brandQ) filter.brands = [this.brandQ];
      if (this.tagQ) o.tags = [this.tagQ];
      if (this.formatQ) o.types = [this.formatQ === "print" ? "PHYSICAL" : "FILE"];
      if (this.sort) o.sort = this.sort;
      if (Object.keys(filter).length) o.filter = JSON.stringify(filter);
      return o;
    },
    read(offset) {
      /* a category's own listing; "*" reads every category (the root alone holds no books on a shop with categories) */
      const dir = this.categoryName || "*";
      const go = (tries) =>
        window.$storefront.products.list(dir, offset, PAGE, this.remoteOpts()).catch((e) => {
          if (tries <= 1) throw e;
          return new Promise((ok) => setTimeout(ok, e?.response?.status === 429 ? 5000 : 800)).then(() => go(tries - 1));
        });
      return go(3);
    },
    /* soft: the sort or the seller changed. The grid stays in place (dimmed) until the new books are in. */
    async fetchRemote(soft) {
      const key = this.remoteCtx + "#" + this.sort + "#" + this.sellerPick;
      this.remoteKey = key;
      if (soft && this.remote !== null) this.busy = true;
      else {
        this.remote = null;
        this.remoteKids = [];
        this.remoteMore = false;
        this.limit = SHOW;
      }
      if (this.kind === "vendor" && this.vendorId && String(this.vendor?.id) !== String(this.vendorId)) {
        this.vendor = null;
        this.augment = null;
        window.$storefront.vendor
          .getVendor(this.vendorId)
          .then((r) => {
            if (String(this.vendorId) !== String(r?.vendor?.id)) return;
            this.vendor = r.vendor || null;
            this.augment = r.augment || null;
          })
          .catch(() => {});
      }
      let list = [];
      let r = null;
      try {
        r = await this.read(0);
        list = (r?.products || []).filter((p) => p && p.id);
      } catch (e) {
        /* nothing read: an empty list, the page says so */
      }
      if (this.remoteKey !== key) return;
      const first = this.remote === null;
      /* a price range the shopper has not narrowed follows the new list's own range */
      const wide = first || !this.priceOn;
      if (first) this.whenReady(() => this.$nextTick(() => this.setPrice({ min: this.lo, max: this.hi })));
      this.remote = list;
      this.remoteCat = r?.parent || this.remoteCat;
      if (!soft) this.remoteKids = (r?.folders || []).filter((x) => x && x.id);
      this.remoteMore = list.length >= PAGE;
      this.busy = false;
      if (wide) {
        this.min = this.lo;
        this.max = this.hi;
      }
      this.readExtra(list);
      if (first) this.whenReady(() => this.$nextTick(() => this.$emit("ready")));
      if (this.kind !== "category" || this.cat) this.$emit("fetched", { parent: this.cat || null, products: list });
    },
    whenReady(fn) {
      if (this.ly.ready) return fn();
      const stop = this.$watch(
        () => this.ly.ready,
        (v) => {
          if (!v) return;
          stop();
          fn();
        },
      );
    },
    /* a shop bigger than the catalogue kept for the home: the full records of the books just read, 60 at a time */
    readExtra(list) {
      this.whenReady(async () => {
        const need = list.filter((p) => p.spec == null && !this.byId.has(p.id) && !this.extra[p.id]).map((p) => p.id);
        for (let i = 0; i < need.length; i += 60) {
          try {
            const { data } = await window.axios.get(window.XAPI.GET_PRODUCTS_LIST(window.$storefront.name), { params: { list: need.slice(i, i + 60) } });
            const next = { ...this.extra };
            for (const p of data?.products || []) if (p && p.id) next[p.id] = p;
            this.extra = next;
          } catch (e) {
            return;
          }
        }
      });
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
        const wide = this.min <= this.lo && this.max >= this.hi;
        this.remote = [...this.remote, ...more];
        this.remoteMore = (r?.products || []).length >= PAGE;
        this.readExtra(more);
        if (wide) {
          this.min = this.lo;
          this.max = this.hi;
        }
      } catch (e) {
        /* keep what is shown; the button stays for another try */
      } finally {
        this.remoteBusy = false;
      }
    },
    more() {
      if (this.list.length > this.limit) {
        this.limit += SHOW;
        return;
      }
      if (this.remoteMore) this.loadMore().then(() => (this.limit += SHOW));
    },
    /* the catalogue's own matches for a search: every word in the title, the author, the publisher or a spec value */
    matches(q) {
      const words = String(q || "").toLowerCase().split(/\s+/).filter(Boolean);
      if (!words.length) return [];
      const inCat = this.categoryName ? this.cat?.id : null;
      return this.ly.products
        .filter((p) => !inCat || p.category_id === inCat)
        .map((p) => {
          const title = String(p.title || "").toLowerCase();
          const hay = (title + " " + String(p.brand || "") + " " + catTitle(catOf(p.category_id)) + " " + Object.values(p.spec || {}).flat().join(" ")).toLowerCase();
          let s = 0;
          for (const w of words) {
            if (title.includes(w)) s += 3;
            else if (hay.includes(w)) s += 1;
            else return { p, s: 0 };
          }
          return { p, s };
        })
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s || String(a.p.title).localeCompare(String(b.p.title)))
        .map((x) => x.p);
    },

    /* ── the filters ── */
    pick(id, value, on) {
      if (id === "saving") return this.setSaving(on ? value : "");
      if (id === "seller") {
        this.sellerPick = on ? value : "";
        this.fetchRemote(true);
        return;
      }
      const cur = (this.sel[id] || []).filter((x) => x !== value);
      if (on) cur.push(value);
      this.sel = { ...this.sel, [id]: cur };
      this.limit = SHOW;
    },
    setSaving(v) {
      this.saving = v;
      this.limit = SHOW;
    },
    setToggle(id, on) {
      if (id === "stock") this.stock = !!on;
      if (id === "deal") this.deal = !!on;
      this.limit = SHOW;
    },
    setPrice(r) {
      this.min = r.min;
      this.max = r.max;
      this.limit = SHOW;
    },
    setSort(v) {
      if (v === this.sort) return;
      this.sort = v;
      this.fetchRemote(true);
    },
    reset() {
      const hadSeller = !!this.sellerPick;
      this.sel = {};
      this.stock = false;
      this.deal = false;
      this.saving = "";
      this.sellerPick = "";
      this.min = this.lo;
      this.max = this.hi;
      this.limit = SHOW;
      if (hadSeller) this.fetchRemote(true).then(() => this.setPrice({ min: this.lo, max: this.hi }));
    },

    /* ── the phone's filter sheet ── */
    openSheet() {
      this.sheet = true;
      lockPage(true);
      this.$nextTick(() => this.$refs.sheetx?.focus?.({ preventScroll: true }));
    },
    closeSheet(silent) {
      if (!this.sheet) return;
      this.sheet = false;
      lockPage(false);
      if (!silent) this.$nextTick(() => this.$refs.fbtn?.focus?.({ preventScroll: true }));
    },

    jump(id) {
      document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    },
    submitSearch() {
      const q = this.q.trim();
      if (!q || q === this.search) return;
      this.$router.push({ ...(this.cat ? catTo(this.cat) : { name: window.$storefront.routes.SHOP_PAGE }), query: { search: q } });
    },
  },
};
</script>
