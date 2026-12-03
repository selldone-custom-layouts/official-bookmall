<!--
  Reading Room: a journal post (bookmall-design/a/article.html). One reading column (760px): the breadcrumb, the
  head (Journal, the post's title, its own description as the lead, the byline with the post's date), the cover on
  top (once: Selldone makes the body's first picture the post's cover, so a body that opens with that picture loses
  that copy and its caption goes under the cover), the post's text in .rr-prose (the only underlined links of the
  site), ONE panel with the books the post links to (its /product/<id> links, else the books it names; at most four,
  one row; "Add all to basket"), the Share row, the comments (Selldone's; signing in opens the sheet), and "More
  from the journal" (the shop's own other posts; hidden without any).
-->
<template>
  <div class="ly rr-rd rr-ar">
    <article v-if="article" :aria-label="article.title">
      <section class="rr-sec rr-rd-top rr-rd-flush">
        <div class="rr-wrap-text">
          <rd-crumbs :items="[{ label: t('rr.read.journal', 'Journal'), to: journalRoute() }, { label: article.title }]" />
          <header class="rr-ar-head">
            <p class="rr-eyebrow">{{ t("rr.read.journal", "Journal") }}</p>
            <h1><bdi>{{ article.title }}</bdi></h1>
            <p v-if="lede" class="rr-lead" data-shop-text dir="auto">{{ lede }}</p>
            <div class="rr-ar-by">
              <span class="rr-ar-av"><rr-icon name="feather" :size="20" /></span>
              <span
                ><b>{{ t("rr.read.byline", "{shop} Journal", { shop: shopName }) }}</b
                ><time v-if="article.created_at" :datetime="article.created_at">{{ fmtDate(article.created_at) }}</time></span
              >
            </div>
          </header>
        </div>
        <figure v-if="cover" class="rr-ar-cover">
          <span class="rr-scene"><img :alt="lead.alt" :src="cover" decoding="async" fetchpriority="high" @error="hide" /></span>
          <figcaption v-if="lead.cap" data-shop-text dir="auto">{{ lead.cap }}</figcaption>
        </figure>
        <div class="rr-wrap-text rr-ar-body">
          <div v-if="body" class="rr-prose" data-shop-text @click="bodyClick" v-html="body"></div>
          <p v-else class="rr-ar-note"><rr-icon name="info" :size="18" /><span>{{ t("rr.read.onlySummary", "Only this post’s summary is in the shop for now.") }}</span></p>

          <section v-if="products.length" aria-labelledby="ap-h" class="rr-ar-picks">
            <div class="rr-ar-picks-h">
              <div>
                <h2 id="ap-h">{{ t("rr.read.picksH", "Books in this post") }}</h2>
                <p>{{ t("rr.read.picksP", "Each one sold and sent by its bookseller.") }}</p>
              </div>
              <button v-if="products.length > 1" :aria-disabled="adding ? 'true' : undefined" :class="['rr-btn', 'rr-btn-sm', added ? 'rr-btn-quiet' : 'rr-btn-primary']" type="button" @click="adding || addAll()">
                <rr-icon :name="added ? 'check' : 'bag'" :size="16" /><span>{{ added ? t("rr.read.inBasket", "In your basket") : t("rr.read.addAll", "Add all to basket") }}</span>
              </button>
            </div>
            <div class="rr-grid rr-grid-4">
              <ly-card v-for="p in products" :key="p.id" :product="p" />
            </div>
          </section>

          <div class="rr-ar-share">
            <span class="rr-eyebrow">{{ t("rr.read.share", "Share this post") }}</span>
            <div class="rr-chip-row">
              <button class="rr-chip" type="button" @click="copyLink">
                <rr-icon :name="copied ? 'check' : 'feather'" :size="16" /><span>{{ copied ? t("rr.read.copied", "Link copied") : t("rr.read.copy", "Copy link") }}</span>
              </button>
              <a :href="mailto" class="rr-chip"><rr-icon name="mail" :size="16" />{{ t("rr.read.email", "Email") }}</a>
              <router-link :to="journalRoute()" class="rr-chip"><rr-icon name="arrowLeft" :size="16" />{{ t("rr.read.allPosts", "All posts") }}</router-link>
            </div>
          </div>

          <section aria-labelledby="cm-h" class="rr-ar-com">
            <h2 id="cm-h">{{ t("rr.read.comments", "Comments") }}</h2>
            <s-article-comments :article-id="article.id" :article-user-id="article.user_id" class="ly-comments" is-selldone is-shop>
              <template v-slot:login>
                <div class="rr-empty">
                  <span class="rr-empty-ic"><rr-icon name="chat" :size="24" /></span>
                  <h3 class="rr-empty-title">{{ t("rr.read.comFirstT", "No comments yet") }}</h3>
                  <p class="rr-empty-text">{{ t("rr.read.comFirstP", "Have a book to add? Sign in and leave a comment for other readers.") }}</p>
                  <div class="rr-empty-act">
                    <button class="rr-btn rr-btn-outline" type="button" @click="signIn">{{ t("rr.read.comSignIn", "Sign in to comment") }}</button>
                  </div>
                </div>
              </template>
            </s-article-comments>
          </section>
        </div>
      </section>
    </article>

    <section v-else-if="busy" :aria-label="t('rr.read.loadingPost', 'Loading the post')" class="rr-sec rr-rd-top" role="status">
      <div class="rr-wrap-text">
        <rd-crumbs :items="[{ label: t('rr.read.journal', 'Journal'), to: journalRoute() }, { label: t('rr.read.post', 'Post') }]" />
        <div class="rr-rd-skel rr-rd-body"></div>
      </div>
    </section>

    <section v-else class="rr-sec rr-rd-top">
      <div class="rr-wrap">
        <rd-crumbs :items="[{ label: t('rr.read.journal', 'Journal'), to: journalRoute() }, { label: t('rr.read.post', 'Post') }]" />
        <div class="rr-empty rr-rd-body">
          <span class="rr-empty-ic"><rr-icon name="search" :size="24" /></span>
          <h1 class="rr-empty-title">{{ t("rr.read.goneT", "We can’t find this post") }}</h1>
          <p class="rr-empty-text">{{ t("rr.read.goneP", "The link may be old, or the post has moved. Every other post is in the journal.") }}</p>
          <div class="rr-empty-act">
            <router-link :to="journalRoute()" class="rr-btn rr-btn-primary">{{ t("rr.read.backJournal", "Back to the journal") }}</router-link>
          </div>
        </div>
      </div>
    </section>

    <section v-if="more.length" aria-labelledby="mp-h" class="rr-sec rr-band-tint rr-ar-more">
      <div class="rr-wrap">
        <div class="rr-sec-head">
          <div>
            <p class="rr-eyebrow">{{ t("rr.read.journal", "Journal") }}</p>
            <h2 id="mp-h" class="rr-sec-title">{{ t("rr.read.moreH", "More from the journal") }}</h2>
          </div>
          <div class="rr-sec-tools">
            <router-link :to="journalRoute()" class="rr-link-arrow">{{ t("rr.read.allPosts", "All posts") }}<rr-icon name="arrowRight" :size="16" /></router-link>
          </div>
        </div>
        <div class="rr-ar-posts">
          <ly-post v-for="b in more" :key="b.id" :post="b" variant="more" />
        </div>
      </div>
    </section>
  </div>
</template>

<script lang="ts">
import SArticleComments from "@selldone/components-vue/article/comment/SArticleComments.vue";
import { EventBus } from "@selldone/components-vue/utils/events/EventBus.ts";
import { StorefrontSeo } from "../../../helpers/StorefrontSeo";
import RrIcon from "@app-storefront/components/ly/room/shell/RrIcon.vue";
import RdCrumbs from "@app-storefront/components/ly/read/RdCrumbs.vue";
import LyCard from "@app-storefront/components/ly/ui/LyCard.vue";
import LyPost from "@app-storefront/components/ly/read/LyPost.vue";
import { ly, fmtDate, loadDm, productTo } from "@app-storefront/components/ly/ly";
import { plainText } from "@app-storefront/components/ly/read/rd";
import { addCount, basketLine, mayBuy } from "@app-storefront/components/kalio/kalio-basket";
import { isDemoPost, journalPage, journalPost, journalRoute, postRoute, productsIn } from "@app-storefront/components/kalio/pages/kalio-journal";
import { t } from "@app-storefront/components/kalio/i18n/kalio-i18n";

/** The product ids a story's text links to, in order, once each. */
function linkedIds(html: string): number[] {
  const ids: number[] = [];
  for (const m of String(html || "").matchAll(/href="[^"]*\/product\/(\d+)[^"]*"/g)) {
    const id = Number(m[1]);
    if (id && !ids.includes(id)) ids.push(id);
  }
  return ids;
}

export default {
  name: "StorefrontPageBlogsView",
  components: { SArticleComments, RrIcon, RdCrumbs, LyCard, LyPost },
  inject: ["$shop"],

  data: () => ({
    article: null as any,
    busy: false,
    more: [] as any[],
    adding: false,
    added: false,
    copied: false,
    ly,
    seoNavigation: StorefrontSeo.captureNavigation(),
  }),

  computed: {
    blogId() {
      return this.$route.params.blog_id;
    },
    shop() {
      return this.$store.getters.getShop;
    },
    /* The shop's text, with the editor's leftovers taken out. */
    /* The body without its opening picture when that picture is the cover (see the template), with the picture's alt
       and caption kept for the cover. A body that opens with words, or with another picture, is left as it is. */
    lead() {
      const html = String(this.article?.body || "")
        .replace(/\scontenteditable="[^"]*"/g, "")
        .replace(/src="http:/g, 'src="');
      const out = { html, alt: "", cap: "" };
      const image = this.article?.image;
      if (!image || !html || typeof document === "undefined") return out;
      const key = (u: string) => String(u || "").split(/[?#]/)[0].replace(/\.(png|jpe?g|webp)\d+\.(png|jpe?g|webp)$/i, ".$1").split("/").pop()!.toLowerCase();
      const root = document.createElement("div");
      root.innerHTML = html;
      const img = root.querySelector("img");
      if (!img || key(img.getAttribute("src") || "") !== key(image)) return out;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let n: Node | null;
      while ((n = walker.nextNode())) if (img.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_PRECEDING && (n.textContent || "").trim()) return out;
      let box: Element = img.closest("figure") || img;
      const wrap = box.parentElement;
      if (wrap && wrap !== root && wrap.children.length === 1) box = wrap;
      out.alt = img.getAttribute("alt") || "";
      out.cap = (box.querySelector?.("figcaption")?.textContent || "").trim();
      box.remove();
      out.html = root.innerHTML;
      return out;
    },
    body() {
      return this.lead.html;
    },
    cover() {
      const image = this.article?.image;
      return image ? window.CDN.GET_SHOP_IMAGE_PATH(image, null) : null;
    },
    /* The description, unless it is only the first words of the text. */
    lede() {
      const d = plainText(this.article?.description);
      if (!d) return "";
      const start = plainText(this.article?.body).slice(0, 40);
      return start && d.startsWith(start) ? "" : d;
    },
    /* The pastries the story links to (else the ones it names), at most four. */
    products() {
      if (!this.article) return [];
      const byId = new Map(this.ly.products.map((p: any) => [p.id, p]));
      const linked = linkedIds(this.article.body)
        .map((id) => byId.get(id))
        .filter(Boolean)
        .slice(0, 4);
      if (linked.length) return linked;
      return productsIn(this.article.body, this.ly.products, 4);
    },
    shopName() {
      const n = String(this.shop?.title || "");
      return n.charAt(0).toUpperCase() + n.slice(1);
    },
    mailto() {
      return `mailto:?subject=${encodeURIComponent(this.article?.title || "")}&body=${encodeURIComponent(location.href)}`;
    },
  },

  watch: {
    blogId() {
      this.load();
    },
    "$route.fullPath"() {
      this.seoNavigation = StorefrontSeo.captureNavigation();
    },
  },

  created() {
    loadDm();
    this.load();
  },

  methods: {
    t,
    fmtDate,
    journalRoute,
    hide(e: Event) {
      (e.target as HTMLElement).classList.add("rr-is-missing");
    },
    load() {
      const asked = this.blogId;
      this.busy = true;
      this.article = null;
      this.more = [];
      /* The post's own address is /blog/<slug>-<blog id>. An address that starts with a number (/blog/<id>-<slug>, an
         article id or a blog id) still opens the post: the number is tried as the blog id, then looked up among the
         journal's posts as an article id; the address then becomes the post's own (Toy Fair d20c173, Storybook 98b73d5). */
      const lead = /^(\d+)(?:-|$)/.exec(String(asked || ""));
      const num = lead ? lead[1] : asked;
      journalPost(num)
        .catch((err: any) => {
          if (!lead) throw err;
          return journalPage({ page: 1, limit: 60 }).then(({ articles }: any) => {
            const hit = (articles || []).find((a: any) => String(a.id) === num || String(a.parent_id) === num);
            if (!hit) throw err;
            return journalPost(hit.parent_id || hit.id);
          });
        })
        .then((data: any) => {
          if (asked !== this.blogId) return;
          if (lead && data?.article) this.$router.replace(postRoute(data.article)).catch(() => {});
          this.article = data.article;
          this.setPageTitle?.(data.article.title);
          StorefrontSeo.updateArticle(data.article, this.$store.getters.getShop, this.seoNavigation);
          journalPage({ page: 1, limit: 4 })
            .then(({ articles }: any) => {
              /* the shop's own other posts (Selldone's demo posts never count), three at most */
              const shop = this.$store.getters.getShop || (window as any).shop;
              if (asked === this.blogId) this.more = (articles || []).filter((a: any) => a.id !== data.article.id && !isDemoPost(a, shop)).slice(0, 3);
            })
            .catch(() => {});
        })
        .catch(() => {})
        .finally(() => {
          if (asked === this.blogId) this.busy = false;
        });
    },
    /* A link inside the story to this shop opens in the app. */
    bodyClick(e: MouseEvent) {
      const a = (e.target as HTMLElement)?.closest?.("a") as HTMLAnchorElement | null;
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
      let url: URL;
      try {
        url = new URL(a.getAttribute("href") || "", location.href);
      } catch {
        return;
      }
      if (url.origin !== location.origin) return;
      const m = /\/product\/(\d+)/.exec(url.pathname);
      e.preventDefault();
      if (m) this.$router.push(productTo({ id: Number(m[1]) }));
      else this.$router.push(url.pathname + url.search + url.hash).catch(() => {});
    },
    async addAll() {
      if (!mayBuy(this)) return;
      this.adding = true;
      try {
        for (const p of this.products) {
          if (!(p.quantity > 0)) continue;
          if (basketLine(this, p)?.count > 0) continue;
          await addCount(this, p, null, 1);
        }
        this.added = true;
        setTimeout(() => (this.added = false), 1500);
      } finally {
        this.adding = false;
      }
    },
    copyLink() {
      const done = () => {
        this.copied = true;
        setTimeout(() => (this.copied = false), 1500);
      };
      try {
        navigator.clipboard?.writeText(location.href).then(done, done);
      } catch {
        done();
      }
    },
    signIn() {
      EventBus.$emit("need-login", true);
    },
  },
};
</script>
