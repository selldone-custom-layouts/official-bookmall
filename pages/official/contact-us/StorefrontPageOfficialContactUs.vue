<!--
  Reading Room: Contact (bookmall-design/a/contact.html): the breadcrumb; the top panel (Contact, "Write to us", a
  line; the skin's "contact" photo); then the form box beside the side column, and the two END ON THE SAME LINE
  (the owner's ask: the grid stretches both, the message field takes the spare height of the form and the side's
  cards share the spare height of the column).

  The form is the base's own: name, email, message, sent with Selldone's contact call; a missing field is named
  under it before sending; a call that fails says so calmly in the box (never a raw error). The shop's own "Contact
  us" text, when it has written one, shows above the fields. The side column: how to ask about an order (from its
  order page), the quick answers, then only the shop's real facts, each only when it exists: email, phone, address,
  the opening line, the pickup point.
-->
<template>
  <div class="ly rr-rd rr-ctp">
    <section :aria-label="t('rr.read.contact', 'Contact')" class="rr-sec rr-rd-top">
      <div class="rr-wrap">
        <rd-crumbs :items="[{ label: t('rr.read.help', 'Help') }, { label: t('rr.read.contact', 'Contact') }]" />
        <div class="rr-ct-top">
          <span class="rr-scene"><img v-if="photo" :alt="t('rr.read.contactAlt', 'Two readers at a café table with a book and a cup of coffee')" :src="photo" decoding="async" /></span>
          <div class="rr-ct-copy">
            <p class="rr-eyebrow">{{ t("rr.read.contact", "Contact") }}</p>
            <h1>{{ t("rr.read.writeToUs", "Write to us") }}</h1>
            <p>{{ t("rr.read.ctLede", "A question about {shop}, an idea, or a bookshop that would like to sell here: send a note and a person will answer by email.", { shop: name }) }}</p>
          </div>
        </div>
      </div>
    </section>

    <section :aria-label="t('rr.read.writeToUs', 'Write to us')" class="rr-sec">
      <div class="rr-wrap">
        <div class="rr-ct-grid">
          <form class="rr-ct-form" novalidate @submit.prevent="send">
            <h2>{{ t("rr.read.sendH", "Send a message") }}</h2>
            <p>{{ t("rr.read.sendP", "We answer every message by email.") }}</p>
            <div v-if="own" class="rr-prose rr-ct-own" data-shop-text v-html="ownHtml"></div>
            <div class="rr-ct-fields">
              <label :class="['rr-field', { 'rr-ct-bad': !!errs.name }]"
                ><span class="rr-field-label">{{ t("rr.read.fName", "Your name") }}</span
                ><input v-model.trim="form.name" :aria-invalid="errs.name ? 'true' : undefined" autocomplete="name" class="rr-input" name="name" /><span class="rr-ct-err" role="alert">{{ errs.name }}</span></label
              >
              <label :class="['rr-field', { 'rr-ct-bad': !!errs.email }]"
                ><span class="rr-field-label">{{ t("rr.read.fEmail", "Email") }}</span
                ><input v-model.trim="form.email" :aria-invalid="errs.email ? 'true' : undefined" autocomplete="email" class="rr-input" name="email" type="email" /><span class="rr-ct-err" role="alert">{{ errs.email }}</span></label
              >
              <label :class="['rr-field', 'rr-ct-full', { 'rr-ct-bad': !!errs.message }]"
                ><span class="rr-field-label">{{ t("rr.read.fMessage", "Message") }}</span
                ><textarea v-model="form.message" :aria-invalid="errs.message ? 'true' : undefined" :placeholder="t('rr.read.fMessagePh', 'How can we help?')" class="rr-textarea" name="message" rows="6"></textarea
                ><span class="rr-ct-err" role="alert">{{ errs.message }}</span></label
              >
            </div>
            <div v-if="sent" class="rr-ct-sent" role="status">
              <span><rr-icon name="check" :size="18" /></span>
              <div>
                <b>{{ t("rr.read.sentT", "Message sent") }}</b>
                <p>{{ t("rr.read.sentP", "The answer arrives at the email you gave.") }}</p>
              </div>
            </div>
            <div v-else-if="failed" class="rr-ct-sent rr-ct-fail" role="alert">
              <span><rr-icon name="info" :size="18" /></span>
              <div>
                <b>{{ t("rr.read.failT", "The message was not sent") }}</b>
                <p>{{ failed }}</p>
              </div>
            </div>
            <div class="rr-ct-foot">
              <span class="rr-muted">{{ t("rr.read.formNote", "For a delivery or a book in your order, its seller can help faster from the order page.") }}</span>
              <button :aria-disabled="busy ? 'true' : undefined" class="rr-btn rr-btn-primary rr-btn-lg" type="submit"><rr-icon name="mail" :size="18" />{{ t("rr.read.send", "Send message") }}</button>
            </div>
          </form>

          <aside :aria-label="t('rr.read.otherWays', 'Other ways to get help')" class="rr-ct-side">
            <section aria-labelledby="ct-ord" class="rr-ct-note">
              <span class="rr-ct-note-ic"><rr-icon name="chat" :size="22" /></span>
              <h3 id="ct-ord">{{ t("rr.read.noteH", "About an order? Message its seller.") }}</h3>
              <p>{{ t("rr.read.noteP", "Every order is packed and sent by the bookseller who sold it, so they know it best. The order page has a chat with the seller.") }}</p>
              <ol>
                <li><i>1</i>{{ t("rr.read.note1", "Open Account, then Orders.") }}</li>
                <li><i>2</i>{{ t("rr.read.note2", "Choose the order.") }}</li>
                <li><i>3</i>{{ t("rr.read.note3", "Write to the seller in the chat.") }}</li>
              </ol>
              <router-link :to="{ name: ordersRoute }" class="rr-btn rr-btn-paper rr-btn-sm">{{ t("rr.read.yourOrders", "Your orders") }}<rr-icon name="arrowRight" :size="16" /></router-link>
            </section>
            <div v-if="hasFaq" class="rr-rd-way">
              <span><rr-icon name="info" :size="20" /></span>
              <div>
                <b>{{ t("rr.read.quick", "Quick answers") }}</b>
                <p>{{ t("rr.read.quickP", "Delivery, returns, downloads and sign-in codes.") }}</p>
                <router-link :to="{ name: 'ShopFAQ' }" class="rr-link-arrow">{{ t("rr.read.readQuestions", "Read the questions") }}<rr-icon name="arrowRight" :size="16" /></router-link>
              </div>
            </div>
            <div v-if="f.email || f.phone" class="rr-rd-way">
              <span><rr-icon name="mail" :size="20" /></span>
              <div>
                <b>{{ f.email && f.phone ? t("rr.read.callWrite", "Call or write") : f.phone ? t("rr.read.call", "Call") : t("rr.read.write", "Write") }}</b>
                <p v-if="f.email"><a :href="'mailto:' + f.email">{{ f.email }}</a></p>
                <p v-if="f.phone"><a :href="tel" dir="ltr">{{ f.phone }}</a></p>
              </div>
            </div>
            <div v-if="f.address || open" class="rr-rd-way">
              <span><rr-icon :name="f.address ? 'pin' : 'clock'" :size="20" /></span>
              <div>
                <b>{{ f.address ? t("rr.read.address", "Address") : t("rr.read.hours", "Opening hours") }}</b>
                <p v-if="f.address" data-shop-text dir="auto"><bdi>{{ fullAddress }}</bdi></p>
                <p v-if="open">{{ open }}</p>
              </div>
            </div>
            <div v-if="point" class="rr-rd-way">
              <span><rr-icon name="store" :size="20" /></span>
              <div>
                <b>{{ t("rr.read.pickupPoint", "Pickup point") }}</b>
                <p data-shop-text dir="auto"><bdi>{{ pointLine }}</bdi></p>
                <router-link :to="{ name: 'RrPickup' }" class="rr-link-arrow">{{ t("rr.read.seePoint", "See the pickup point") }}<rr-icon name="arrowRight" :size="16" /></router-link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  </div>
</template>

<script lang="ts">
import RrIcon from "@app-storefront/components/ly/room/shell/RrIcon.vue";
import RdCrumbs from "@app-storefront/components/ly/read/RdCrumbs.vue";
import { openLine as openWords, pickupName, shopFacts } from "@app-storefront/components/ly/ly";
import { slotPhoto } from "@app-storefront/components/ly/ly-photos";
import { cityLine, ownText, shopName, shopProfile, streetOf } from "@app-storefront/components/ly/read/rd";
import { t } from "@app-storefront/components/kalio/i18n/kalio-i18n";

export default {
  name: "StorefrontPageOfficialContactUs",
  components: { RrIcon, RdCrumbs },
  inject: ["$shop"],

  data: () => ({
    profile: null as any,
    form: { name: "", email: "", message: "" },
    errs: { name: "", email: "", message: "" } as Record<string, string>,
    busy: false,
    sent: false,
    failed: "",
  }),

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
    street() {
      return streetOf(this.f);
    },
    cityLine() {
      return [cityLine(this.f), this.f.country].filter(Boolean).join(", ");
    },
    open() {
      return openWords(this.f);
    },
    tel() {
      return "tel:" + String(this.f.phone || "").replace(/[^\d+]/g, "");
    },
    photo() {
      return slotPhoto("contact");
    },
    /* "12 Mill Lane, Bristol, BS1 4AB, United Kingdom": the shop's own address, once */
    fullAddress() {
      const street = this.street;
      const rest = this.cityLine;
      return [street, rest].filter(Boolean).join(", ") || this.f.address;
    },
    /* the shop's pickup point (Selldone's Pickup way), only when it has one */
    point() {
      return this.f.pickupPoint || null;
    },
    pointLine() {
      const p = this.point || {};
      return [pickupName(p), [p.address, p.city].filter(Boolean).join(", ")].filter((x, i, l) => x && l.indexOf(x) === i).join(" · ");
    },
    hasFaq() {
      return this.$router.hasRoute("ShopFAQ");
    },
    ordersRoute() {
      return window.$storefront.routes.HISTORY_ORDERS_PHYSICAL;
    },
    own() {
      return ownText(this.profile?.body);
    },
    ownHtml() {
      return String(this.profile?.body || "").replace(/\scontenteditable="[^"]*"/g, "");
    },
  },

  created() {
    this.setPageTitle?.(t("rr.read.contact", "Contact"));
    shopProfile(this.$shop.name, "contact-us").then((p) => (this.profile = p));
    const u = this.USER?.();
    if (u) {
      this.form.name = u.name || "";
      this.form.email = u.email || "";
    }
  },

  methods: {
    t,
    check() {
      const f = this.form;
      this.errs = {
        name: f.name.length > 1 ? "" : t("rr.read.errName", "Add your name"),
        email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email) ? "" : t("rr.read.errEmail", "Add a valid email address"),
        message: f.message.trim().length > 3 ? "" : t("rr.read.errMessage", "Write a message"),
      };
      const first = ["name", "email", "message"].find((k) => this.errs[k]);
      if (first) (this.$el.querySelector(`[name="${first}"]`) as HTMLElement | null)?.focus();
      return !first;
    },
    send() {
      if (this.busy) return;
      this.failed = "";
      this.sent = false;
      if (!this.check()) return;
      this.busy = true;
      window.axios
        .post(window.XAPI.POST_CONTACT_US_FORM(this.$shop.name), {
          name: this.form.name,
          email: this.form.email,
          phone: this.USER?.()?.phone || null,
          message: this.form.message.trim(),
          category: "Contact",
          url: window.location.href,
        })
        .then(({ data }: any) => {
          if (data?.error) {
            this.failed = t("rr.read.failed", "It did not go through. Please try again.");
            return;
          }
          this.form.message = "";
          this.sent = true;
        })
        .catch(() => (this.failed = t("rr.read.failedLater", "It did not go through. Please try again in a moment.")))
        .finally(() => (this.busy = false));
    },
  },
};
</script>
