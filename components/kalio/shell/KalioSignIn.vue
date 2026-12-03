<!--
  Reading Room: the sign-in sheet (bookmall-design/a/login.html) over the dimmed page: the Layout's wordmark and ✕,
  "Sign in or create an account", the email field and Continue (Selldone's one-time code by email), then the code
  sheet (back, the address with Change, six boxes, Sign in, "Send a new code"); the shop's own social ways in (Google,
  Apple, GitHub, LinkedIn, as the shop has switched them on) as quiet pill buttons; "Continue as a guest" when the
  shop's checkout does not need an account. ✕, Esc and a click outside close it. No "Login by Selldone" and no
  Selldone mark: Selldone's own account login appears as a way in only when it is the shop's single one.

  The sign-in itself is Selldone's: socials go through the storefront's LoginShop (its OAuth page), the email code
  through window.$storefront.auth.email (requestOtp / verifyOTP) and SetToken, as Selldone's SShopLogin does. A phone
  (SMS) login, when the shop uses it, is Selldone's own SShopLogin, placed under the ways in. The sheet opens on the
  app's "need-login" event, as Selldone's did.
-->
<template>
  <teleport to="body">
    <div :dir="rtl ? 'rtl' : 'ltr'" class="ly ly-layers ly-signin rr-auth">
      <div :class="['scrim', { open: show }]" @click="close"></div>
      <div id="loginm" :class="['modal', 'small', 'loginm', { open: show }]" aria-labelledby="loginm-t" aria-modal="true" role="dialog" @keydown.esc.stop="close">
        <div ref="dlg" class="md-card rr-sheet" tabindex="-1">
          <div class="rr-sheet-top">
            <div class="rr-sheet-l">
              <button v-if="step === 'code'" :aria-label="t('rr.auth.back', 'Back to email')" class="rr-icon-btn" type="button" @click="back"><rr-icon name="arrowLeft" /></button>
              <span class="rr-logo"><span aria-hidden="true" class="rr-logo-mark"><rr-icon name="mark" /></span><span class="rr-logo-word"><bdi>{{ shopName }}</bdi></span></span>
            </div>
            <button :aria-label="t('rr.auth.close', 'Close')" class="rr-icon-btn" type="button" @click="close"><rr-icon name="close" /></button>
          </div>

          <!-- 1. The ways in -->
          <template v-if="step === 'start'">
            <h2 id="loginm-t">{{ t("rr.auth.title", "Sign in or create an account") }}</h2>
            <p class="rr-sheet-intro">{{ emailOn ? t("rr.auth.why", "Enter your email and we will send you a one-time code. No password to remember.") : t("rr.auth.whyOther", "Sign in to see your orders, addresses and saved books.") }}</p>
            <form v-if="emailOn" novalidate @submit.prevent="requestCode">
              <div :class="['rr-field', { 'rr-is-bad': !!emailErr }]">
                <label class="rr-field-label" for="lg-m">{{ t("rr.auth.email", "Email address") }}</label>
                <input id="lg-m" ref="email" v-model.trim="email" :aria-invalid="emailErr ? 'true' : undefined" aria-describedby="lg-m-e" autocomplete="email" class="rr-input" placeholder="you@example.com" type="email" />
                <p id="lg-m-e" class="rr-field-err" role="alert"><rr-icon :size="15" name="info" />{{ emailErr }}</p>
              </div>
              <button :aria-disabled="busy ? 'true' : undefined" class="rr-btn rr-btn-primary rr-btn-lg rr-btn-block" type="submit">{{ busy ? t("rr.auth.sending", "Sending…") : t("rr.auth.continue", "Continue") }}<rr-icon v-if="!busy" name="arrowRight" /></button>
            </form>
            <template v-if="socials.length">
              <p v-if="emailOn" class="rr-or">{{ t("rr.auth.or", "or") }}</p>
              <ul class="rr-provs">
                <li v-for="s in socials" :key="s.mode">
                  <button :aria-disabled="redirecting ? 'true' : undefined" class="rr-btn rr-btn-quiet rr-btn-block" type="button" @click="redirecting || social(s.mode)">
                    <ly-icon :name="s.icon" /><span>{{ redirecting === s.mode ? t("rr.auth.opening", "Opening…") : t("rr.auth.continueWith", "Continue with {name}", { name: s.label }) }}</span>
                  </button>
                </li>
              </ul>
            </template>
            <s-shop-login v-if="smsOn" v-model:show="show" class="ly-lg-sms" />
            <template v-if="guest">
              <p class="rr-or">{{ t("rr.auth.or", "or") }}</p>
              <div class="rr-guest">
                <span class="rr-icd"><rr-icon name="bag" /></span>
                <div>
                  <b>{{ t("rr.auth.guestT", "Just buying today?") }}</b>
                  <p>{{ t("rr.auth.guestP", "Check out as a guest. Your order link arrives by email, and you can make an account later.") }}</p>
                  <button class="rr-link-arrow" type="button" @click="close">{{ t("rr.auth.guest", "Continue as a guest") }}<rr-icon name="arrowRight" /></button>
                </div>
              </div>
            </template>
            <p class="rr-legal">
              {{ t("rr.auth.legal", "By continuing you agree to the") }}
              <router-link :to="{ name: routes.SHOP_PROFILE_PAGE_TERMS }" @click="close">{{ t("rr.auth.terms", "Terms") }}</router-link>
              {{ t("rr.auth.and", "and the") }}
              <router-link :to="{ name: routes.SHOP_PROFILE_PAGE_PRIVACY }" @click="close">{{ t("rr.auth.privacy", "Privacy notice") }}</router-link>.
            </p>
          </template>

          <!-- 2. The code -->
          <template v-else-if="step === 'code'">
            <h2 id="loginm-t">{{ t("rr.auth.codeT", "Check your email") }}</h2>
            <p class="rr-sheet-intro">{{ t("rr.auth.codeP", "Type the 6-digit code we sent. It signs you in on this device.") }}</p>
            <div class="rr-to">
              <span class="rr-icd"><rr-icon name="mail" /></span><b><bdi>{{ email }}</bdi></b><button class="rr-text-btn" type="button" @click="back">{{ t("rr.auth.change", "Change") }}</button>
            </div>
            <form novalidate @submit.prevent="verify">
              <fieldset class="rr-code-set">
                <legend class="rr-sr-only">{{ t("rr.auth.code", "One-time code") }}</legend>
                <div class="rr-code" dir="ltr">
                  <input
                    v-for="(d, i) in digits"
                    :id="i === 0 ? 'lg-c' : undefined"
                    :key="i"
                    :ref="(el) => (boxes[i] = el)"
                    :aria-label="t('rr.auth.digit', 'Digit {n}', { n: i + 1 })"
                    :autocomplete="i ? 'off' : 'one-time-code'"
                    :class="{ 'rr-is-filled': !!d }"
                    :value="d"
                    inputmode="numeric"
                    maxlength="1"
                    type="text"
                    @input="onDigit(i, $event)"
                    @keydown="onKey(i, $event)"
                    @paste="onPaste"
                  />
                </div>
              </fieldset>
              <p v-if="codeErr" class="rr-field-err rr-is-on" role="alert"><rr-icon :size="15" name="info" />{{ codeErr }}</p>
              <p v-else class="rr-code-help">{{ t("rr.auth.paste", "You can also paste the whole code.") }}</p>
              <button :aria-disabled="busy ? 'true' : undefined" class="rr-btn rr-btn-primary rr-btn-lg rr-btn-block" type="submit"><rr-icon v-if="!busy" name="lock" />{{ busy ? t("rr.auth.checking", "Checking…") : t("rr.auth.verify", "Sign in") }}</button>
            </form>
            <div class="rr-resend">
              <span>{{ t("rr.auth.noEmail", "No email yet?") }} <button :aria-disabled="busy ? 'true' : undefined" class="rr-text-btn" type="button" @click="busy || requestCode()">{{ t("rr.auth.resend", "Send a new code") }}</button></span>
              <button class="rr-text-btn" type="button" @click="back">{{ t("rr.auth.other", "Use a different email") }}</button>
            </div>
            <div class="rr-safe">
              <span><rr-icon name="info" />{{ t("rr.auth.spam", "Check your spam folder if the code does not arrive in a minute.") }}</span>
              <span><rr-icon name="lock" />{{ t("rr.auth.never", "{shop} staff and sellers will never ask you for this code.", { shop: shopName }) }}</span>
            </div>
          </template>

          <!-- 3. Signed in -->
          <div v-else class="rr-auth-done">
            <span class="rr-empty-ic"><rr-icon name="check" /></span>
            <h2 id="loginm-t">{{ t("rr.auth.doneT", "Signed in") }}</h2>
            <p class="rr-sheet-intro">{{ email ? t("rr.auth.as", "Signed in as {email}.", { email }) : t("rr.auth.in", "You’re signed in.") }}</p>
            <router-link :to="{ name: 'KalioAccountHome' }" class="rr-btn rr-btn-primary rr-btn-lg rr-btn-block" @click="close">{{ t("rr.auth.account", "Go to your account") }}</router-link>
            <button class="rr-btn rr-btn-quiet rr-btn-block" type="button" @click="close">{{ t("rr.auth.backShop", "Back to the shop") }}</button>
          </div>
        </div>
      </div>
    </div>
  </teleport>
</template>

<script>
import { throttle } from "lodash-es";
import SShopLogin from "@selldone/components-vue/storefront/login/SShopLogin.vue";
import { EventBus } from "@selldone/components-vue/utils/events/EventBus.ts";
import LyIcon from "../../ly/LyIcon.vue";
import RrIcon from "../../ly/room/shell/RrIcon.vue";
import { guestCheckout, lockPage, shopFacts } from "../../ly/ly";
import { isRtl } from "../../region-switcher/region";
import { t } from "../i18n/kalio-i18n";
import { wordmarkDot, wordmarkSub, wordmarkWord } from "../../ly/ly-wordmark";

/* The social ways in this sheet draws, in the mockup's order. */
const SOCIAL = [
  { mode: "google", icon: "google", label: "Google" },
  { mode: "apple", icon: "apple", label: "Apple" },
  { mode: "github", icon: "github", label: "GitHub" },
  { mode: "linkedin", icon: "linkedin", label: "LinkedIn" },
  { mode: "facebook", icon: "user", label: "Facebook" },
];

export default {
  name: "KalioSignIn",
  components: { SShopLogin, LyIcon, RrIcon },
  inject: ["$shop"],

  data: () => ({
    show: false,
    step: "start",
    email: "",
    emailErr: "",
    digits: ["", "", "", "", "", ""],
    boxes: [],
    codeErr: "",
    busy: false,
    redirecting: "",
  }),

  computed: {
    shop() {
      return this.$store.getters.getShop || this.$shop;
    },
    routes() {
      return window.$storefront.routes;
    },
    rtl() {
      return isRtl();
    },
    /* the header's wordmark: the skin's case, dot and sub line (ly-wordmark.ts; it was the title with a capital) */
    shopWord() {
      return wordmarkWord(String(this.shop?.title || "").trim());
    },
    wmDot() {
      return wordmarkDot;
    },
    /* the header wordmark: the shop live title */
    shopName() {
      const n = String(this.shop?.title || "").trim();
      return n.charAt(0).toUpperCase() + n.slice(1);
    },
    shopCity() {
      try {
        return wordmarkSub(shopFacts(this.shop).city || "");
      } catch {
        return "";
      }
    },
    modes() {
      return Array.isArray(this.shop?.login_modes) ? this.shop.login_modes : [];
    },
    socials() {
      const list = SOCIAL.filter((s) => this.modes.includes(s.mode));
      /* Selldone's own account login only when it is the shop's single way in. */
      if (!list.length && !this.emailOn && !this.smsOn && this.modes.includes("selldone")) return [{ mode: "selldone", icon: "user", label: t("ly.lg.account2", "your account") }];
      return list;
    },
    emailOn() {
      return this.modes.includes("email");
    },
    smsOn() {
      return this.modes.includes("sms");
    },
    guest() {
      return guestCheckout(this.shop) && !this.$store.getters.getUser;
    },
    user() {
      return this.$store.getters.getUser;
    },
  },

  watch: {
    show(value) {
      this.$store.commit("setForceHideNavigation", value);
      lockPage(!!value);
      if (value) {
        this.step = "start";
        this.codeErr = "";
        this.emailErr = "";
        this.redirecting = "";
        /* Focus moves into the sheet (Tab and Esc work at once) and back to
           the button that opened it on close. */
        this.opener = document.activeElement;
        this.$nextTick(() => this.$refs.dlg?.focus({ preventScroll: true }));
      } else if (this.opener && document.contains(this.opener)) {
        this.opener.focus({ preventScroll: true });
        this.opener = null;
      }
    },
    /* Signed in (by the code or a redirect back): say so, then close. */
    user(u) {
      if (u && this.show) {
        this.step = "done";
        setTimeout(() => (this.show = false), 1400);
      }
    },
  },

  mounted() {
    /* Esc closes the sheet wherever the focus is (a click on the page behind
       can leave it outside the sheet). */
    this.onEsc = (e) => {
      if (e.key === "Escape" && this.show) this.close();
    };
    document.addEventListener("keydown", this.onEsc);
  },
  beforeUnmount() {
    document.removeEventListener("keydown", this.onEsc);
  },

  created() {
    EventBus.$on(
      "need-login",
      throttle((show) => {
        this.show = show;
      }, 800),
    );
  },

  methods: {
    t,
    close() {
      this.show = false;
    },
    back() {
      this.step = "start";
      this.$nextTick(() => this.$refs.email?.focus());
    },
    social(mode) {
      this.redirecting = mode;
      try {
        this.LoginShop(null, mode === "selldone" ? null : mode, false);
      } catch (e) {
        this.redirecting = "";
      }
    },
    requestCode() {
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(this.email || "");
      this.emailErr = ok ? "" : this.email ? t("ly.lg.errEmailBad", "Add a valid email address") : t("ly.lg.errEmail", "Add your email");
      if (!ok) return this.$refs.email?.focus();
      this.busy = true;
      this.codeErr = "";
      window.$storefront.auth.email
        .requestOtp(this.email)
        .then(() => {
          this.digits = ["", "", "", "", "", ""];
          this.step = "code";
          this.$nextTick(() => this.boxes[0]?.focus());
        })
        .catch((e) => {
          const msg = e?.error_msg || t("bakini.n.rd.lgFailed", "That did not go through. Please try again.");
          if (this.step === "code") this.codeErr = msg;
          else this.emailErr = msg;
        })
        .finally(() => (this.busy = false));
    },
    verify() {
      const code = this.digits.join("");
      if (code.length < 6) {
        this.codeErr = t("ly.lg.all6", "Enter the 6 digits");
        return;
      }
      this.busy = true;
      this.codeErr = "";
      window.$storefront.auth.email
        .verifyOTP(this.email, code, "customer")
        .then(({ token, expires_in }) => {
          const expire = new Date();
          expire.setUTCSeconds(expires_in);
          window.SetToken(token, expire, "access_token");
          this.step = "done";
        })
        .catch((e) => (this.codeErr = e?.error_msg || t("bakini.n.rd.lgWrong", "That code did not work. Check it, or send a new one.")))
        .finally(() => (this.busy = false));
    },
    /* The code in one field (the mockup's), digits only; six of them sign in. */
    onCode(e) {
      const v = String(e.target.value || "").replace(/\D/g, "").slice(0, 6);
      e.target.value = v;
      this.digits = Array.from({ length: 6 }, (_, k) => v[k] || "");
      this.codeErr = "";
      if (v.length === 6) this.verify();
    },
    onDigit(i, e) {
      const v = String(e.target.value || "").replace(/\D/g, "").slice(-1);
      this.digits[i] = v;
      e.target.value = v;
      if (v && this.boxes[i + 1]) this.boxes[i + 1].focus();
      if (v && i === 5 && this.digits.join("").length === 6) this.verify();
    },
    onKey(i, e) {
      if (e.key === "Backspace" && !this.digits[i] && this.boxes[i - 1]) this.boxes[i - 1].focus();
      if (e.key === "Enter") this.verify();
    },
    onPaste(e) {
      const text = (e.clipboardData?.getData("text") || "").replace(/\D/g, "").slice(0, 6);
      if (!text) return;
      e.preventDefault();
      this.digits = Array.from({ length: 6 }, (_, k) => text[k] || "");
      (this.boxes[text.length] || this.boxes[5])?.focus();
      if (text.length === 6) this.verify();
    },
  },
};
</script>
