<!--
  Reading Room: Questions and answers (bookmall-design/a/faq.html): the breadcrumb, the title band with a search
  over the questions (and the "Sample text" tag while the shop has no FAQ of its own), "Topics" (a sticky list that
  follows the group being read; a scrolling row on a phone) beside the questions grouped by topic, each question a
  row that opens (the first one open); then "Still wondering?" with the way to the contact page and the shop's own
  email and phone, only when it has them.

  The questions are the shop's own (Selldone's FAQ; its first tag is the topic) when it has some; until then sample
  questions for a marketplace of booksellers (rd.ts sampleFaq), with the shop's delivery ways and way to pay.
-->
<template>
  <div class="ly rr-rd rr-fqp">
    <section :aria-label="t('rr.read.faqT', 'Questions and answers')" class="rr-sec rr-rd-top">
      <div class="rr-wrap">
        <rd-crumbs :items="[{ label: t('rr.read.help', 'Help') }, { label: t('rr.read.questions', 'Questions') }]" />
        <div class="rr-title-band rr-rd-band">
          <p class="rr-eyebrow">{{ t("rr.read.help", "Help") }}</p>
          <h1>{{ t("rr.read.faqT", "Questions and answers") }}</h1>
          <p>{{ t("rr.read.faqLead", "How ordering from several booksellers at once works, from basket to doorstep.") }}</p>
          <div class="rr-fq-row">
            <label class="rr-rd-find"
              ><span class="rr-sr-only">{{ t("rr.read.faqSearch", "Search the questions") }}</span><rr-icon name="search" :size="18" /><input
                v-model="q"
                :placeholder="t('rr.read.faqSearchPh', 'Search the questions, for example “returns”')"
                autocomplete="off"
                class="rr-input"
                type="search"
            /></label>
            <span v-if="!own && !busy" class="rr-tag">{{ t("rr.read.sample", "Sample text") }}</span>
          </div>
        </div>

        <div v-if="busy" :aria-label="t('rr.read.loadingFaq', 'Loading the questions')" class="rr-rd-skel rr-rd-body" role="status"></div>
        <div v-else :class="['rr-fq', { 'rr-fq-one': groups.length < 2 }]">
          <nav v-if="groups.length > 1" :aria-label="t('rr.read.topics', 'Topics')" class="rr-fq-nav">
            <p class="rr-eyebrow">{{ t("rr.read.topics", "Topics") }}</p>
            <a v-for="g in groups" :key="g.id" :aria-current="active === g.id ? 'true' : undefined" :href="'#' + g.id" @click.prevent="jump(g.id)"><bdi>{{ g.name }}</bdi></a>
          </nav>
          <div>
            <section v-for="(g, i) in groups" :id="g.id" :key="g.id" :aria-labelledby="g.id + 'h'" class="rr-fq-grp">
              <div class="rr-fq-grp-h">
                <span><rr-icon :name="g.icon" :size="19" /></span>
                <h2 :id="g.id + 'h'"><bdi>{{ g.name }}</bdi></h2>
              </div>
              <details v-for="(x, j) in g.items" :key="x.key" :open="!!find || (i === 0 && j === 0)" class="rr-fq-qa">
                <summary>
                  <span><bdi>{{ x.q }}</bdi></span><span aria-hidden="true" class="rr-fq-chev"><rr-icon name="chevDown" :size="16" /></span>
                </summary>
                <div v-if="x.html" class="rr-fq-a" data-shop-text dir="auto" v-html="x.a"></div>
                <div v-else class="rr-fq-a" dir="auto">
                  <p>{{ x.a }}</p>
                </div>
              </details>
            </section>
            <div v-if="!groups.length" class="rr-empty">
              <span class="rr-empty-ic"><rr-icon name="search" :size="24" /></span>
              <h2 class="rr-empty-title">{{ t("rr.read.faqNoneT", "No question matches “{q}”", { q: find }) }}</h2>
              <p class="rr-empty-text">{{ t("rr.read.faqNoneP", "Try a shorter word, or write to us and we will answer by email.") }}</p>
              <div class="rr-empty-act">
                <button class="rr-btn rr-btn-outline" type="button" @click="q = ''">{{ t("rr.read.faqAll", "Show every question") }}</button>
                <router-link :to="{ name: contactRoute }" class="rr-btn rr-btn-primary">{{ t("rr.read.contactUs", "Contact us") }}</router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section aria-labelledby="fq-ask" class="rr-sec rr-band-tint">
      <div class="rr-wrap">
        <div class="rr-fq-ask">
          <div>
            <p class="rr-eyebrow">{{ t("rr.read.stillWondering", "Still wondering?") }}</p>
            <h2 id="fq-ask">{{ t("rr.read.askH", "Ask a question") }}</h2>
            <p class="rr-lead">{{ t("rr.read.askLead", "Write to us and we will answer by email. If your question is about a book or an order, its seller can usually help faster.") }}</p>
            <router-link :to="{ name: contactRoute }" class="rr-btn rr-btn-primary rr-btn-lg"><rr-icon name="mail" :size="18" />{{ t("rr.read.writeUs", "Write to us") }}</router-link>
          </div>
          <div class="rr-fq-notes">
            <div class="rr-rd-way">
              <span><rr-icon name="chat" :size="20" /></span>
              <div>
                <b>{{ t("rr.read.aboutOrder", "About an order?") }}</b>
                <p>{{ t("rr.read.aboutOrderP", "Open the order in your account and message its seller from the order page.") }}</p>
                <router-link :to="{ name: ordersRoute }" class="rr-link-arrow">{{ t("rr.read.yourOrders", "Your orders") }}<rr-icon name="arrowRight" :size="16" /></router-link>
              </div>
            </div>
            <div v-if="f.email" class="rr-rd-way">
              <span><rr-icon name="mail" :size="20" /></span>
              <div>
                <b>{{ t("rr.read.email", "Email") }}</b>
                <p><a :href="'mailto:' + f.email">{{ f.email }}</a></p>
              </div>
            </div>
            <div v-if="f.phone" class="rr-rd-way">
              <span><ly-icon name="phone" /></span>
              <div>
                <b>{{ t("rr.read.phone", "Phone") }}</b>
                <p><a :href="'tel:' + f.phone.replace(/[^\d+]/g, '')" dir="ltr">{{ f.phone }}</a></p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script lang="ts">
import RrIcon from "@app-storefront/components/ly/room/shell/RrIcon.vue";
import LyIcon from "@app-storefront/components/ly/LyIcon.vue";
import RdCrumbs from "@app-storefront/components/ly/read/RdCrumbs.vue";
import { guestCheckout, money, shopFacts } from "@app-storefront/components/ly/ly";
import { plainText, sampleFaq } from "@app-storefront/components/ly/read/rd";
import { withRetry } from "@app-storefront/components/bakini/bakini";
import { t } from "@app-storefront/components/kalio/i18n/kalio-i18n";

export default {
  name: "StorefrontPageFaq",
  components: { RrIcon, LyIcon, RdCrumbs },
  props: { shop: { type: Object } },

  data: () => ({ faqs: [] as any[], busy: true, q: "", active: "" }),

  computed: {
    theShop() {
      return this.$store.getters.getShop || this.shop;
    },
    f() {
      return shopFacts(this.theShop);
    },
    own() {
      return this.faqs.length > 0;
    },
    find() {
      return this.q.trim().toLowerCase();
    },
    /* The shop's questions (its first tag is the topic), else the sample. */
    items() {
      if (this.own)
        return this.faqs.map((x: any) => ({
          key: "f" + x.id,
          group: String(x.tag || (Array.isArray(x.tags) && x.tags[0]) || "").trim() || t("rr.read.general", "General"),
          q: x.question,
          a: x.answer || "",
          html: /<[a-z][\s\S]*>/i.test(String(x.answer || "")),
          icon: "chat",
        }));
      return sampleFaq(this.theShop, this.f, (n: number) => money(n, true), guestCheckout(this.theShop)).map((x, i) => ({ key: "s" + i, group: x.group, q: x.q, a: x.a, html: false, icon: x.icon }));
    },
    groups() {
      const out: { id: string; name: string; icon: string; items: any[] }[] = [];
      const all: string[] = [];
      for (const x of this.items) {
        if (!all.includes(x.group)) all.push(x.group);
        if (this.find && !`${x.q} ${plainText(x.a)}`.toLowerCase().includes(this.find)) continue;
        let g = out.find((y) => y.name === x.group);
        if (!g) out.push((g = { id: "fq" + all.indexOf(x.group), name: x.group, icon: x.icon, items: [] }));
        g.items.push(x);
      }
      return out;
    },
    contactRoute() {
      return window.$storefront.routes.SHOP_CONTACT_US;
    },
    ordersRoute() {
      return window.$storefront.routes.HISTORY_ORDERS_PHYSICAL;
    },
  },

  watch: {
    groups() {
      this.$nextTick(() => this.follow());
    },
  },

  created() {
    this.setPageTitle?.(t("rr.read.faqT", "Questions and answers"));
    withRetry(() => window.axios.get(window.XAPI.GET_FAQ(this.theShop.name), { params: { offset: 0, limit: 50 } }))
      .then(({ data }: any) => (this.faqs = data?.faqs || []))
      .catch(() => (this.faqs = []))
      .finally(() => {
        this.busy = false;
        this.$nextTick(() => this.follow());
      });
  },

  beforeUnmount() {
    this.io?.disconnect();
  },

  methods: {
    t,
    /* The topics follow the group being read. */
    follow() {
      this.io?.disconnect();
      if (!("IntersectionObserver" in window)) return;
      if (!this.groups.some((g: any) => g.id === this.active)) this.active = this.groups[0]?.id || "";
      this.io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (this.active = (e.target as HTMLElement).id)), { rootMargin: "-20% 0px -70% 0px" });
      this.groups.forEach((g: any) => {
        const el = document.getElementById(g.id);
        if (el) this.io.observe(el);
      });
    },
    jump(id: string) {
      const el = document.getElementById(id);
      el?.scrollIntoView({ behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? "auto" : "smooth", block: "start" });
      this.active = id;
      (el?.querySelector("summary") as HTMLElement | null)?.focus({ preventScroll: true });
    },
  },
};
</script>
