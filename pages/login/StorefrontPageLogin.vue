<!--
  - Copyright (c) 2023. Selldone® Business OS™
  -
  - Author: M.Pajuhaan
  - Web: https://selldone.com
  - ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  -
  - All rights reserved. In the weave of time, where traditions and innovations intermingle, this content was crafted.
  - From the essence of thought, through the corridors of creativity, each word, and sentiment has been molded.
  - Not just to exist, but to inspire. Like an artist's stroke or a sculptor's chisel, every nuance is deliberate.
  - Our journey is not just about reaching a destination, but about creating a masterpiece.
  - Tread carefully, for you're treading on dreams.
  -->

<!--
  Reading Room: the sign-in page. The way in is the Layout own sign-in sheet (components/kalio/shell/KalioSignIn.vue:
  the email and its one-time code, the shop own social ways in): this page opens it and stays behind it as a calm
  panel, never Selldone default login card. Signed in: on to the account.
-->
<template>
  <div class="ly rr-loginpage">
    <section class="rr-sec">
      <div class="rr-wrap">
        <div class="rr-empty">
          <span class="rr-empty-ic"><rr-icon name="user" /></span>
          <h1 class="rr-empty-title">{{ user ? t("rr.auth.doneT", "Signed in") : t("rr.auth.title", "Sign in or create an account") }}</h1>
          <p class="rr-empty-text">{{ busy_user ? t("rr.auth.moment", "One moment…") : t("rr.auth.pageP", "Your orders, addresses and saved books are kept with your account.") }}</p>
          <div v-if="!user && !busy_user" class="rr-empty-act">
            <button class="rr-btn rr-btn-primary" type="button" @click="open">{{ t("rr.auth.signIn", "Sign in") }}</button>
            <router-link :to="{ path: '/' }" class="rr-btn rr-btn-quiet">{{ t("rr.auth.backShop", "Back to the shop") }}</router-link>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script lang="ts">
import { StorefrontRoutesName } from "@selldone/core-js/enums/route/StorefrontRoutesName.ts";
import { EventBus } from "@selldone/components-vue/utils/events/EventBus.ts";
import RrIcon from "../../components/ly/room/shell/RrIcon.vue";
import { t } from "../../components/kalio/i18n/kalio-i18n";

export default {
  name: "StorefrontPageLogin",
  components: { RrIcon },

  computed: {
    user() {
      return this.USER();
    },
    busy_user() {
      return this.$store.getters.getBusyUser;
    },
  },
  watch: {
    user(user) {
      if (user) {
        this.$router.push({ name: StorefrontRoutesName.USER_PROFILE_PAGE });
      }
    },
    busy_user(busy) {
      if (!busy && !this.user) this.open();
    },
  },
  created() {
    if (this.user) {
      this.$router.push({ name: StorefrontRoutesName.USER_PROFILE_PAGE });
    }
  },
  mounted() {
    if (!this.user && !this.busy_user) this.open();
  },
  methods: {
    t,
    open() {
      EventBus.$emit("need-login", true);
    },
  },
};
</script>
