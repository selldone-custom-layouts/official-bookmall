<!--
  Reading Room: the journal (bookmall-design/a/blog.html). The breadcrumb, the title band, the topics (the journal's
  own categories, when it has some) with a search field (Selldone's own search, by the address's ?search=), the
  newest post as the wide feature card and the others in a grid of cards: never one card alone on a row (two posts
  sit side by side with no feature; 4, 7, 10 … others take four across). "More posts" reads the next page. A topic,
  tag, author or search narrows the list and says so in the band. With no posts of the shop's own (Selldone's demo
  posts never count: kalio-journal.ts isDemoPost): the band and a calm empty state with "Browse all books".
-->
<template>
  <div class="ly rr-rd rr-jr">
    <section :aria-label="t('rr.read.journal', 'Journal')" class="rr-sec rr-rd-top">
      <div class="rr-wrap">
        <rd-crumbs :items="crumbs" />
        <div class="rr-title-band rr-rd-band">
          <p class="rr-eyebrow">{{ t("rr.read.journal", "Journal") }}</p>
          <h1><bdi>{{ heading }}</bdi></h1>
          <p>{{ lede }}</p>
        </div>

        <div v-if="hasPosts || filtered" class="rr-jr-tools">
          <div v-if="topics.length" :aria-label="t('rr.read.byTopic', 'Filter by topic')" class="rr-chip-row" role="group">
            <router-link :aria-current="!current_category ? 'page' : undefined" :to="journalRoute()" class="rr-chip">{{ t("rr.read.all", "All") }}</router-link>
            <router-link v-for="c in topics" :key="c.id" :aria-current="String(c.id) === String(current_category) ? 'page' : undefined" :to="journalRoute({ category: c.id })" class="rr-chip"
              ><bdi>{{ c.title || c.name }}</bdi></router-link
            >
          </div>
          <span v-else class="rr-muted rr-small">{{ t("rr.read.newestFirst", "Newest first") }}</span>
          <form class="rr-rd-find" role="search" @submit.prevent="search">
            <label class="rr-sr-only" for="bl-q">{{ t("rr.read.searchJournal", "Search the journal") }}</label>
            <rr-icon name="search" :size="18" />
            <input id="bl-q" v-model="q" :placeholder="t('rr.read.searchJournal', 'Search the journal')" autocomplete="off" class="rr-input" type="search" @input="searchSoon" />
          </form>
        </div>

        <router-link v-if="feature" :to="postRoute(feature)" class="rr-jr-feat">
          <span class="rr-scene"><img v-if="feature.image" :src="image(feature)" alt="" decoding="async" @error="hide" /></span>
          <div class="rr-jr-feat-b">
            <p class="rr-eyebrow">{{ t("rr.read.latest", "Latest post") }}</p>
            <h2><bdi>{{ feature.title }}</bdi></h2>
            <p v-if="feature.description" class="rr-jr-ex" data-shop-text dir="auto">{{ feature.description }}</p>
            <div v-if="feature.created_at" class="rr-jr-feat-f">
              <p class="rr-jr-meta">
                <time :datetime="feature.created_at">{{ fmtDate(feature.created_at) }}</time>
              </p>
            </div>
            <div class="rr-jr-feat-f">
              <span class="rr-btn rr-btn-outline">{{ t("rr.read.readPost", "Read the post") }}<rr-icon name="arrowRight" :size="18" /></span>
            </div>
          </div>
        </router-link>

        <div v-if="rest.length" class="rr-jr-posts">
          <ly-post v-for="b in rest" :key="b.id" :post="b" />
        </div>
        <div v-else-if="busy && !articles.length" :aria-label="t('rr.read.loadingJournal', 'Loading the journal')" class="rr-jr-posts" role="status">
          <span v-for="n in 3" :key="n" class="rr-jr-skel"></span>
        </div>
        <div v-else-if="!articles.length" class="rr-empty rr-rd-body">
          <span class="rr-empty-ic"><rr-icon :name="filtered ? 'search' : 'feather'" :size="24" /></span>
          <h2 class="rr-empty-title">{{ filtered ? t("rr.read.noMatchT", "No post matches this") : t("rr.read.noPostsT", "No posts yet") }}</h2>
          <p class="rr-empty-text">
            {{ filtered ? t("rr.read.noMatchP", "Try a shorter word, or go back to every post.") : t("rr.read.noPostsP", "When {shop} publishes its first post, it will be here. Until then, the shelves are open.", { shop: shopName }) }}
          </p>
          <div class="rr-empty-act">
            <router-link v-if="filtered" :to="journalRoute()" class="rr-btn rr-btn-outline">{{ t("rr.read.allPosts", "All posts") }}</router-link>
            <router-link :to="shopTo" class="rr-btn rr-btn-primary">{{ t("rr.read.browseAll", "Browse all books") }}</router-link>
          </div>
        </div>

        <div v-if="articles.length && articles.length < total" class="rr-jr-more">
          <button :aria-disabled="busy ? 'true' : undefined" class="rr-btn rr-btn-quiet" type="button" @click="loadMore">{{ t("rr.read.morePosts", "More posts") }}</button>
        </div>
      </div>
    </section>
  </div>
</template>

<script lang="ts">
import RrIcon from "@app-storefront/components/ly/room/shell/RrIcon.vue";
import RdCrumbs from "@app-storefront/components/ly/read/RdCrumbs.vue";
import LyPost from "@app-storefront/components/ly/read/LyPost.vue";
import { fmtDate } from "@app-storefront/components/ly/ly";
import { catalogueRoute } from "@app-storefront/components/kalio/kalio-catalog";
import { isDemoPost, journalExtra, journalPage, journalRoute, postRoute } from "@app-storefront/components/kalio/pages/kalio-journal";
import { t } from "@app-storefront/components/kalio/i18n/kalio-i18n";

/* One featured story and a grid of three across: 1 + 12 on the first page. */
const FIRST = 13;

export default {
  name: "StorefrontPageBlogsList",
  components: { RrIcon, RdCrumbs, LyPost },
  inject: ["$shop"],

  data: () => ({ articles: [] as any[], total: 0, busy: false, page: 1, categories: [] as any[], q: "" }),

  computed: {
    current_category() {
      return this.$route.query.category || null;
    },
    current_tag() {
      return this.$route.query.tags || null;
    },
    current_search() {
      return this.$route.query.search || "";
    },
    current_author() {
      return this.$route.params.author || null;
    },
    current_author_id() {
      return this.$route.params.author_id || null;
    },
    filtered() {
      return !!(this.current_category || this.current_tag || this.current_search || this.current_author_id);
    },
    category() {
      return this.categories.find((it: any) => String(it.id) === String(this.current_category)) || null;
    },
    shopName() {
      const n = String(this.$shop?.title || "");
      return n.charAt(0).toUpperCase() + n.slice(1);
    },
    hasPosts() {
      return this.articles.length > 0;
    },
    /* the journal's own topics, shown only when the shop has posts to narrow */
    topics() {
      return this.hasPosts || this.current_category ? this.categories.filter((c: any) => c && c.id && (c.title || c.name)) : [];
    },
    heading() {
      if (!this.filtered) return t("rr.read.jrTitle", "Notes on reading");
      if (this.current_category) return this.category?.title || this.category?.name || t("rr.read.topic", "Topic");
      if (this.current_author_id) return this.articles[0]?.user?.name || this.current_author || t("rr.read.author", "Author");
      if (this.current_tag) return `#${this.current_tag}`;
      return t("rr.read.searchFor", "“{q}”", { q: String(this.current_search) });
    },
    crumbs() {
      const j = { label: t("rr.read.journal", "Journal") };
      return this.filtered ? [{ ...j, to: journalRoute() }, { label: this.heading }] : [j];
    },
    lede() {
      if (this.current_category) return this.category?.description || t("rr.read.ledeTopic", "Every post on this topic, newest first.");
      if (this.filtered) return t("rr.read.ledeMatch", "The posts that match, newest first.");
      return t("rr.read.jrLede", "Reading lists, short guides and gift ideas from {shop}.", { shop: this.shopName });
    },
    shopTo() {
      return catalogueRoute({});
    },
    /* The newest post as the feature card. Two posts sit side by side instead, so no card is alone on a row. */
    feature() {
      return this.filtered || this.articles.length === 2 ? null : this.articles[0] || null;
    },
    rest() {
      return this.feature ? this.articles.slice(1) : this.articles;
    },
  },

  watch: {
    "$route.fullPath"() {
      this.load();
    },
    current_search: {
      handler(v: any) {
        if (document.activeElement?.id !== "bl-q") this.q = String(v || "");
      },
      immediate: true,
    },
  },

  created() {
    this.setPageTitle?.(t("rr.read.journal", "Journal"));
    this.load();
    journalExtra()
      .then(({ categories }: any) => (this.categories = categories || []))
      .catch(() => {});
  },

  beforeUnmount() {
    clearTimeout(this.timer);
  },

  methods: {
    t,
    fmtDate,
    /* The search field writes Selldone's ?search= (a pause after typing). */
    searchSoon() {
      clearTimeout(this.timer);
      this.timer = setTimeout(this.search, 450);
    },
    search() {
      clearTimeout(this.timer);
      const v = this.q.trim();
      if (v === String(this.current_search || "")) return;
      this.$router.replace({ query: { ...this.$route.query, search: v || undefined } });
    },
    postRoute,
    journalRoute,
    image(a: any) {
      return a?.image ? window.CDN.GET_SHOP_IMAGE_PATH(a.image, null) : null;
    },
    /* Selldone's demo posts (another shop's sample articles) never count as the shop's journal. */
    own(list: any[]) {
      const shop = this.$store.getters.getShop || (window as any).shop;
      return list.filter((a: any) => !isDemoPost(a, shop));
    },
    hide(e: Event) {
      (e.target as HTMLElement).classList.add("rr-is-missing");
    },
    query(offsetPage: number, limit: number) {
      return {
        page: offsetPage,
        limit,
        category: this.current_category,
        author: this.current_author,
        author_id: this.current_author_id,
        tag: this.current_tag,
        search: this.current_search,
      };
    },
    load() {
      const asked = this.$route.fullPath;
      this.busy = true;
      this.page = 1;
      journalPage(this.query(1, FIRST))
        .then(({ articles, total }: any) => {
          if (asked !== this.$route.fullPath) return;
          const raw = articles || [];
          this.articles = this.own(raw);
          this.total = this.articles.length === raw.length ? total || raw.length : this.articles.length;
        })
        .catch(() => {
          this.articles = [];
          this.total = 0;
        })
        .finally(() => (this.busy = false));
    },
    /* The next thirteen. */
    loadMore() {
      if (this.busy) return;
      this.busy = true;
      this.page = (this.page || 1) + 1;
      journalPage(this.query(this.page, FIRST))
        .then(({ articles }: any) => {
          const seen = new Set(this.articles.map((a: any) => a.id));
          const fresh = this.own(articles || []).filter((a: any) => !seen.has(a.id));
          this.articles = this.articles.concat(fresh);
          if (!fresh.length) this.total = this.articles.length;
        })
        .catch(() => {})
        .finally(() => (this.busy = false));
    },
  },
};
</script>
