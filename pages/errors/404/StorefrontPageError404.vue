<!--
  Reading Room: Page not found (bookmall-design/a/404.html, its first section), inside the Layout with the header
  and the footer (router: BakiniNotFound). "Error 404 · Page not found", one honest line, a search (Selldone's own
  catalogue search), the shop's live categories as a row of chips, "Back to the home page" and "All books"; beside
  it the skin's "empty" photo (without the file: the scene's calm tint).
-->
<template>
  <div class="ly rr-rd rr-nfp">
    <section aria-labelledby="nf-h" class="rr-sec rr-nf-top">
      <div class="rr-wrap">
        <div class="rr-nf">
          <div>
            <p class="rr-nf-code">{{ t("rr.read.nfCode", "Error 404 · Page not found") }}</p>
            <h1 id="nf-h">{{ t("rr.read.nfH1", "This page is not") }} <em>{{ t("rr.read.nfH2", "on the shelf") }}</em>.</h1>
            <p class="rr-lead">{{ t("rr.read.nfP", "The link may be old, or the book may have moved. Try a search, or pick a shelf below.") }}</p>
            <form class="rr-nf-search" role="search" @submit.prevent="go">
              <label class="rr-sr-only" for="nfq">{{ t("rr.read.nfSearch", "Search books") }}</label>
              <input id="nfq" v-model="q" :placeholder="t('rr.read.nfPh', 'Title, author or publisher')" autocomplete="off" enterkeyhint="search" type="search" />
              <button class="rr-btn rr-btn-primary" type="submit"><rr-icon name="search" :size="18" />{{ t("rr.read.nfGo", "Search") }}</button>
            </form>
            <div v-if="ly.cats.length" class="rr-nf-cats">
              <p class="rr-eyebrow">{{ t("rr.read.nfBrowse", "Or browse a category") }}</p>
              <div class="rr-chip-row">
                <router-link v-for="c in ly.cats" :key="c.id" :to="catTo(c)" class="rr-chip"><bdi>{{ catTitle(c) }}</bdi></router-link>
              </div>
            </div>
            <div class="rr-nf-acts">
              <router-link :to="{ path: '/' }" class="rr-btn rr-btn-quiet"><rr-icon name="arrowLeft" :size="18" />{{ t("rr.read.nfHome", "Back to the home page") }}</router-link>
              <router-link :to="allTo" class="rr-btn rr-btn-ghost">{{ t("rr.read.allBooks", "All books") }}</router-link>
            </div>
          </div>
          <figure class="rr-nf-pic">
            <span class="rr-scene"><img v-if="photo" :alt="t('rr.read.nfAlt', 'An empty reading chair beside a half-empty bookshelf')" :src="photo" decoding="async" /></span>
            <figcaption><rr-icon name="book" :size="15" />{{ t("rr.read.nfCap", "Nothing here yet") }}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";
import RrIcon from "../../../components/ly/room/shell/RrIcon.vue";
import { catTitle, catTo, ly, loadDm } from "../../../components/ly/ly";
import { slotPhoto } from "../../../components/ly/ly-photos";
import { catalogueRoute } from "../../../components/kalio/kalio-catalog";
import { t } from "../../../components/kalio/i18n/kalio-i18n";

export default defineComponent({
  name: "StorefrontPageError404",
  components: { RrIcon },
  data: () => ({ q: "", ly }),
  computed: {
    photo(): string | null {
      return slotPhoto("empty");
    },
    allTo(): any {
      return catalogueRoute({});
    },
  },
  created() {
    loadDm();
    (this as any).setPageTitle?.(t("rr.read.nfTitle", "Page not found"));
  },
  methods: {
    t,
    catTo,
    catTitle,
    go() {
      const text = this.q.trim();
      const r = (window as any).$storefront.routes;
      this.$router.push(text ? { name: r.SHOP_PAGE, query: { search: text } } : catalogueRoute({}));
    },
  },
});
</script>
