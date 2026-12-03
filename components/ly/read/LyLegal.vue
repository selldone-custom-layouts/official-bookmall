<!--
  Reading Room: Terms of use and the Privacy notice (bookmall-design/a/terms.html, privacy.html): the breadcrumb,
  the title band (the shop's name, the page's title, a line, and the "Sample text" tag while the shop has not
  written the page), then "On this page" (a sticky index) beside one reading column: the notice that the text is a
  sample, the text in .rr-prose (each section's number before its heading), and where to ask.

  The text is the shop's own page (Selldone dashboard › Shop › Profile) when it has written one: its headings become
  the index. Until then sample copy for a marketplace of booksellers (rd.ts), with the shop's own delivery ways and
  way to pay where a sentence needs them, shown under the tag and the notice.
-->
<template>
  <div class="ly rr-rd rr-lgp">
    <section :aria-label="title" class="rr-sec rr-rd-top">
      <div class="rr-wrap">
        <rd-crumbs :items="[{ label: title }]" />
        <div class="rr-title-band rr-rd-band">
          <p class="rr-eyebrow"><bdi>{{ name }}</bdi></p>
          <h1>{{ title }}</h1>
          <p>{{ lead }}</p>
          <p v-if="!busy && !own" class="rr-rd-meta">
            <span class="rr-tag">{{ t("rr.read.sample", "Sample text") }}</span><span>{{ t("rr.read.sampleNot", "The shop has not written this page yet") }}</span>
          </p>
          <p v-else-if="updated" class="rr-rd-meta">
            <span>{{ t("rr.read.updated", "Last updated {date}", { date: updated }) }}</span>
          </p>
        </div>

        <div v-if="busy" :aria-label="t('rr.read.loadingPage', 'Loading the page')" class="rr-rd-skel rr-rd-body" role="status"></div>
        <div v-else :class="['rr-lg', { 'rr-lg-one': index.length < 2 }]">
          <nav v-if="index.length > 1" :aria-label="t('rr.read.onPage', 'On this page')" class="rr-lg-toc">
            <p class="rr-eyebrow">{{ t("rr.read.onPage", "On this page") }}</p>
            <ol>
              <li v-for="s in index" :key="s.id">
                <a :aria-current="active === s.id ? 'true' : undefined" :href="'#' + s.id" @click.prevent="jump(s.id)"><bdi>{{ s.title }}</bdi></a>
              </li>
            </ol>
          </nav>
          <div class="rr-lg-body">
            <div v-if="!own" class="rr-lg-notice">
              <span><rr-icon name="info" :size="19" /></span>
              <div>
                <b>{{ t("rr.read.noticeT", "This is sample text.") }}</b
                >{{ kind === "terms" ? t("rr.read.noticeTerms", "It shows how the terms page looks. The shop’s own terms will replace it.") : t("rr.read.noticePrivacy", "It shows how the privacy page looks. The shop’s own notice will replace it.") }}
              </div>
            </div>
            <div v-if="own" ref="own" class="rr-prose" data-shop-text v-html="ownHtml"></div>
            <div v-else class="rr-prose">
              <template v-for="(s, i) in sections" :key="i">
                <h2 :id="'t' + (i + 1)"><span class="rr-lg-no">{{ (i < 9 ? "0" : "") + (i + 1) }}</span>{{ s.title }}</h2>
                <p v-for="(p, j) in s.text" :key="i + 'p' + j">{{ p }}</p>
                <ul v-if="s.list && s.list.length">
                  <li v-for="(p, j) in s.list" :key="i + 'l' + j">{{ p }}</li>
                </ul>
              </template>
            </div>
            <div class="rr-lg-foot">
              <div>
                <b>{{ kind === "terms" ? t("rr.read.askTerms", "Questions about these terms?") : t("rr.read.askPrivacy", "Questions about your data?") }}</b
                ><span>{{ t("rr.read.askP", "Write to us and we will answer by email.") }}</span>
              </div>
              <div class="rr-lg-foot-b">
                <router-link :to="{ name: otherRoute }" class="rr-btn rr-btn-outline">{{ kind === "terms" ? t("rr.read.privacyT", "Privacy notice") : t("rr.read.termsT", "Terms of use") }}</router-link>
                <router-link :to="{ name: contactRoute }" class="rr-btn rr-btn-primary">{{ t("rr.read.contactUs", "Contact us") }}</router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script lang="ts">
import RrIcon from "../room/shell/RrIcon.vue";
import RdCrumbs from "./RdCrumbs.vue";
import { money, shopFacts } from "../ly";
import { ownText, samplePrivacy, sampleTerms, shopName, shopProfile } from "./rd";
import { currentCurrency } from "../../region-switcher/region";
import { formatDate, t } from "../../kalio/i18n/kalio-i18n";

export default {
  name: "LyLegal",
  components: { RrIcon, RdCrumbs },
  inject: ["$shop"],
  props: {
    /** "terms" | "privacy" */
    kind: { type: String, required: true },
  },

  data: () => ({ profile: null as any, busy: true, toc: [] as { id: string; title: string }[], active: "" }),

  computed: {
    shop() {
      return this.$store.getters.getShop;
    },
    f() {
      return shopFacts(this.shop);
    },
    name() {
      return shopName(this.shop);
    },
    title() {
      return this.kind === "terms" ? t("rr.read.termsT", "Terms of use") : t("rr.read.privacyT", "Privacy notice");
    },
    lead() {
      return this.kind === "terms"
        ? t("rr.read.termsLead", "The rules for buying on {shop}, in plain words: who sells to you, how orders, delivery and returns work.", { shop: this.name })
        : t("rr.read.privLead", "What is collected when you shop on {shop}, why, who sees it, and how to ask for it to be changed or removed.", { shop: this.name });
    },
    own() {
      return ownText(this.profile?.body);
    },
    ownHtml() {
      return String(this.profile?.body || "").replace(/\scontenteditable="[^"]*"/g, "");
    },
    updated() {
      if (!this.own) return "";
      const d = this.profile?.updated_at || this.profile?.created_at;
      return d ? formatDate(d) : "";
    },
    sections() {
      return this.kind === "terms" ? sampleTerms(this.shop, this.f, (n: number) => money(n, true), currentCurrency()) : samplePrivacy(this.f);
    },
    index() {
      if (this.own) return this.toc;
      return this.sections.map((s: any, i: number) => ({ id: "t" + (i + 1), title: s.title }));
    },
    otherRoute() {
      const r = window.$storefront.routes;
      return this.kind === "terms" ? r.SHOP_PROFILE_PAGE_PRIVACY : r.SHOP_PROFILE_PAGE_TERMS;
    },
    contactRoute() {
      return window.$storefront.routes.SHOP_CONTACT_US;
    },
  },

  created() {
    this.setPageTitle?.(this.title);
    shopProfile(this.$shop.name, this.kind).then((p) => {
      this.profile = p;
      this.busy = false;
      this.$nextTick(() => this.makeIndex());
    });
  },

  beforeUnmount() {
    this.io?.disconnect();
  },

  methods: {
    t,
    /* The shop's own headings become the index. */
    makeIndex() {
      const root = this.$refs.own as HTMLElement | undefined;
      if (root) {
        const heads = [...root.querySelectorAll("h2")];
        const list = heads.length > 1 ? heads : [...root.querySelectorAll("h3")];
        this.toc = list.map((el, i) => {
          el.id = `l${i + 1}`;
          return { id: el.id, title: (el.textContent || "").trim() };
        });
      }
      this.$nextTick(() => this.follow());
    },
    /* The index follows the section being read. */
    follow() {
      this.io?.disconnect();
      if (!("IntersectionObserver" in window)) return;
      if (!this.active && this.index[0]) this.active = this.index[0].id;
      this.io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (this.active = (e.target as HTMLElement).id)), { rootMargin: "-15% 0px -75% 0px" });
      this.index.forEach((s: any) => {
        const el = document.getElementById(s.id);
        if (el) this.io.observe(el);
      });
    },
    jump(id: string) {
      const el = document.getElementById(id);
      if (!el) return;
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      this.active = id;
    },
  },
};
</script>
