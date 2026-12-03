<!--
  Reading Room: the compare page (bookmall-design/a/compare.html), on Kalio's compare logic (KalioCompare: the list
  in the address in Selldone's own ?list= format, the full products, the rows that differ).

  - the head: "Side by side", the "Only differences" switch and "Clear all";
  - the product heads stay in view while the rows scroll (the cover, the title and author, a round ✕ in its own
    corner, never on words, the price with the saving, the basket control), plus an "Add a book" column with two
    suggestions until there are four;
  - the rows in the shop's own spec groups, then "Buying" (price, saving, availability, sold by): a row that differs
    carries a dot before its label and its values in a heavier weight, never a coloured background; a row that is the
    same for every book folds into one line with "Both" / "All 3"; the lowest price is in the accent colour;
  - every product column is at least 244px: the label column shrinks from 200 to 140px first, then the table scrolls
    sideways with the labels fixed;
  - the share panel: the link that opens the same books.

  Nothing names a product or a price: another shop gets its own.
-->
<template>
  <div class="ly ly-cmp rr-cmp-page">
    <section aria-labelledby="rr-cmp-h" class="rr-sec rr-cmp-sec">
      <div class="rr-wrap">
        <nav :aria-label="t('rr.ls.crumbs', 'Breadcrumb')" class="rr-crumbs">
          <router-link :to="{ path: '/' }">{{ t("rr.ls.home", "Home") }}</router-link><span class="rr-sep"><rr-icon :size="12" name="chevRight" /></span
          ><router-link :to="allTo">{{ t("rr.ls.allBooks", "All books") }}</router-link><span class="rr-sep"><rr-icon :size="12" name="chevRight" /></span
          ><span aria-current="page">{{ t("rr.card.compare", "Compare") }}</span>
        </nav>
        <div class="rr-cmp-top">
          <div>
            <p class="rr-eyebrow">{{ t("rr.card.compare", "Compare") }}</p>
            <h1 id="rr-cmp-h">{{ t("rr.cmp.title", "Side by side") }}</h1>
            <p class="rr-sub">
              {{ items.length > 1 ? t("rr.cmp.sub", "Differences are marked with a dot. Rows that match for every book fold into one line.") : t("rr.cmp.sub1", "Add at least two books to compare them.") }}
            </p>
          </div>
          <div v-if="items.length" class="rr-cmp-tools">
            <label class="rr-switch"><input v-model="diffOnly" :disabled="items.length < 2" type="checkbox" /><span class="rr-switch-track"></span>{{ t("rr.cmp.onlyDiff", "Only differences") }}</label>
            <button class="rr-btn rr-btn-quiet rr-btn-sm" type="button" @click="clear">{{ t("rr.ls.clearAll", "Clear all") }}</button>
          </div>
        </div>

        <div v-if="!items.length && !busy" class="rr-empty rr-cmp-empty">
          <span class="rr-empty-ic"><rr-icon :size="24" name="compare" /></span>
          <h2 class="rr-empty-title">{{ t("rr.cmp.emptyT", "Nothing to compare yet") }}</h2>
          <p class="rr-empty-text">{{ t("rr.cmp.emptyP", "Tap the compare button on any book to add it here. You can compare up to four.") }}</p>
          <div class="rr-empty-act">
            <router-link :to="allTo" class="rr-btn rr-btn-primary">{{ t("rr.cmp.browse", "Browse books") }}</router-link>
          </div>
        </div>

        <div v-else-if="items.length" :class="['rr-cmpt', { 'rr-only-diff': diffOnly }]" :style="{ '--minp': minp + 'px', '--cols': cols }">
          <div class="rr-cmp-headwrap">
            <div ref="hx" class="rr-cmp-hx" @wheel="onWheel">
              <div class="rr-cmp-heads">
                <div class="rr-cmp-l">
                  <b>{{ t("rr.cmp.nBooks", { one: "{n} book", other: "{n} books" }, { n: items.length }) }}</b><span>{{ t("rr.cmp.upTo", "Compare up to four.") }}</span>
                </div>
                <div v-for="it in items" :key="it.key" class="rr-ph">
                  <div class="rr-ph-top">
                    <router-link :to="productRoute(it)" aria-hidden="true" class="rr-mini-plate" tabindex="-1"><img :src="it.image" alt="" /></router-link>
                    <div class="rr-ph-n">
                      <p class="rr-ph-t">
                        <router-link :to="productRoute(it)"><bdi>{{ it.product.title }}</bdi></router-link>
                      </p>
                      <p class="rr-ph-a">
                        <bdi>{{ [authorOf(it.product), it.variantLabel].filter(Boolean).join(" · ") }}</bdi>
                      </p>
                    </div>
                    <button :aria-label="t('rr.cmp.remove', 'Remove {name} from the comparison', { name: it.product.title })" class="rr-icon-btn rr-is-line rr-ph-x" type="button" @click="remove(it)">
                      <rr-icon :size="16" name="close" />
                    </button>
                  </div>
                  <div class="rr-ph-buy">
                    <div class="rr-ph-price">
                      <span class="rr-price-inline"
                        ><span class="rr-price-line"
                          ><span class="rr-price">{{ fmt(it.price.now) }}</span><s v-if="it.price.was && it.price.was > it.price.now" class="rr-price-was">{{ fmt(it.price.was) }}</s></span
                        ><span v-if="it.price.was && it.price.was > it.price.now" class="rr-price-save">{{ t("rr.card.saveAmt", "Save {amount}", { amount: fmt(it.price.was - it.price.now) }) }}</span></span
                      >
                    </div>
                    <div class="rr-cta rr-cta-sm"><ly-add :product="it.product" fill /></div>
                  </div>
                </div>
                <div v-if="canAdd" class="rr-padd">
                  <p class="rr-padd-h"><span class="rr-padd-ic"><rr-icon :size="16" name="plus" /></span>{{ t("rr.cmp.addOne", "Add a book") }}</p>
                  <p class="rr-padd-s">
                    {{ aisleTitle && picks.length ? t("rr.cmp.suggested", "Suggested from {category}, or use the compare button on any book.", { category: aisleTitle }) : t("rr.cmp.useButton", "Use the compare button on any book.") }}
                  </p>
                  <button v-for="p in picks" :key="p.id" class="rr-padd-opt" type="button" @click="add(p)">
                    <span class="rr-sg-thumb"><img :src="thumb(p)" alt="" /></span><span><bdi>{{ p.title }}</bdi></span><rr-icon :size="16" name="plus" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div ref="bx" class="rr-cmp-bx" @scroll.passive="onScroll">
            <div class="rr-cmp-body">
              <div v-for="(g, gi) in table" :key="g.title" class="rr-cmp-g">
                <div class="rr-cmp-gh">
                  <span class="rr-n">{{ String(gi + 1).padStart(2, "0") }}</span>
                  <h2 data-shop-text><bdi>{{ g.title }}</bdi></h2>
                </div>
                <div v-for="r in g.rows" :key="r.key" :class="['rr-cmp-row', r.diff ? 'rr-is-diff' : many ? 'rr-is-same' : '']">
                  <div class="rr-cmp-l">
                    <bdi>{{ r.key }}</bdi><span v-if="r.diff" class="rr-sr-only"> ({{ t("rr.cmp.differs", "differs") }})</span>
                  </div>
                  <div v-if="many && !r.diff" :style="{ gridColumn: '2 / span ' + items.length }" class="rr-cmp-v">
                    <span class="rr-same-in"
                      ><b><bdi>{{ r.values[0] || "—" }}</bdi></b
                      ><span class="rr-tag">{{ items.length === 2 ? t("rr.cmp.both", "Both") : t("rr.cmp.allN", "All {n}", { n: items.length }) }}</span></span
                    >
                  </div>
                  <template v-else>
                    <div v-for="(v, i) in r.values" :key="i" :class="['rr-cmp-v', { 'rr-is-best': r.best && r.best[i] }]">
                      <bdi>{{ v || "—" }}</bdi>
                    </div>
                  </template>
                  <div v-if="canAdd" aria-hidden="true" class="rr-cmp-v"></div>
                </div>
              </div>
            </div>
          </div>

          <p class="rr-cmp-legend">
            <span class="rr-cmp-swipe"><rr-icon :size="15" name="arrowRight" />{{ t("rr.cmp.swipe", "Swipe the table sideways to see every book") }}</span>
            <template v-if="many">
              <span><i></i>{{ t("rr.cmp.lDiff", "Differs between the books") }}</span>
              <span
                ><em>{{ fmt(lowest) }}</em> {{ t("rr.cmp.lLow", "Lowest price") }}</span
              >
              <span
                ><span class="rr-tag">{{ items.length === 2 ? t("rr.cmp.both", "Both") : t("rr.cmp.allN", "All {n}", { n: items.length }) }}</span> {{ t("rr.cmp.lSame", "Same for every book") }}</span
              >
            </template>
          </p>
        </div>
      </div>
    </section>

    <section v-if="items.length" aria-labelledby="rr-share-h" class="rr-sec rr-band-tint">
      <div class="rr-wrap">
        <div class="rr-panel rr-share">
          <div>
            <p class="rr-eyebrow">{{ t("rr.cmp.shareKick", "Share") }}</p>
            <h2 id="rr-share-h">{{ t("rr.cmp.shareH", "Send this comparison") }}</h2>
            <p>{{ t("rr.cmp.shareP", "The link opens the same books, side by side, for anyone you send it to.") }}</p>
          </div>
          <div class="rr-share-row">
            <input :aria-label="t('rr.cmp.linkAria', 'Link to this comparison')" :value="link" class="rr-input" readonly type="text" @focus="$event.target.select()" />
            <button class="rr-btn rr-btn-primary" type="button" @click="copy('card')">
              <span>{{ copied === "card" ? t("rr.cmp.copied", "Link copied") : t("rr.cmp.copy", "Copy link") }}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import KalioCompare from "../../kalio/compare/KalioCompare.vue";
import LyAdd from "../LyAdd.vue";
import RrIcon from "../room/shell/RrIcon.vue";
import { money as fmt, productImage } from "../ly";
import { catalogueRoute } from "../../kalio/kalio-catalog";
import { authorOf, inStock, loadSoldBy, sellersOf } from "../room/list/rr-list";
import { t } from "../../kalio/i18n/kalio-i18n";

const COL = 244;
const ADD = 230;

export default {
  name: "LyCompare",
  extends: KalioCompare,
  components: { LyAdd, RrIcon },

  data() {
    return { MAX_N: 4 };
  },

  computed: {
    allTo() {
      return catalogueRoute({ sort: "featured" });
    },
    many() {
      return this.items.length > 1;
    },
    canAdd() {
      return this.items.length < this.MAX_N;
    },
    picks() {
      return this.canAdd ? this.suggested.slice(0, 2) : [];
    },
    minp() {
      return this.items.length * COL + (this.canAdd ? ADD : 0);
    },
    cols() {
      return `var(--lw) repeat(${this.items.length}, minmax(${COL}px, 1fr))` + (this.canAdd ? ` minmax(${ADD}px, 1fr)` : "");
    },
    lowest() {
      return Math.min(...this.items.map((it) => it.price.now));
    },
    /* "Buying": what each book costs and whether it can be had, from the same live records */
    buying() {
      const items = this.items;
      const many = items.length > 1;
      const row = (key, values, best = null) => {
        const same = many && values.every((v) => String(v).toLowerCase() === String(values[0]).toLowerCase());
        return { key, values, diff: many && !same, best: many && !same ? best : null };
      };
      const low = this.lowest;
      const rows = [
        row(t("rr.cmp.price", "Price"), items.map((it) => fmt(it.price.now)), items.map((it) => it.price.now === low)),
        row(
          t("rr.ls.saving", "Saving"),
          items.map((it) => (it.price.was && it.price.was > it.price.now ? t("rr.cmp.saveOff", "Save {amount} ({n}% off)", { amount: fmt(it.price.was - it.price.now), n: Math.round(((it.price.was - it.price.now) / it.price.was) * 100) }) : t("rr.cmp.noDiscount", "No discount right now"))),
        ),
        row(t("rr.ls.availability", "Availability"), items.map((it) => (it.product.type === "FILE" || it.stock > 0 || (it.variant == null && inStock(it.product)) ? t("rr.ls.inStock", "In stock") : t("rr.stock.out", "Out of stock")))),
      ];
      const sellers = items.map((it) => sellersOf(it.product.id).map((v) => v.name).join(", "));
      if (sellers.every(Boolean)) rows.push(row(t("rr.card.soldBy", "Sold by"), sellers));
      return { title: t("rr.cmp.buying", "Buying"), rows };
    },
    /* the shop's own spec groups, then Buying; with "Only differences" only the rows that differ */
    table() {
      const groups = [...this.groups.map((g) => ({ title: g.title, rows: g.rows })), this.buying];
      return groups.map((g) => ({ title: g.title, rows: this.diffOnly ? g.rows.filter((r) => r.diff) : g.rows })).filter((g) => g.rows.length);
    },
  },

  created() {
    loadSoldBy();
  },

  methods: {
    t,
    fmt,
    authorOf,
    thumb(p) {
      return productImage(p, 128);
    },
    /* the heads follow the rows sideways; a sideways wheel over the heads moves the rows */
    onScroll(e) {
      if (this.$refs.hx) this.$refs.hx.scrollLeft = e.target.scrollLeft;
    },
    onWheel(e) {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && this.$refs.bx) {
        this.$refs.bx.scrollLeft += e.deltaX;
        e.preventDefault();
      }
    },
  },
};
</script>
