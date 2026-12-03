<!--
  Reading Room, home 11 (last): "From the journal". The shop's three newest posts of its own (Selldone's sample
  posts never count), each with its picture, its date, title and first lines. Renders nothing at all, not even
  the heading, while the shop has no post of its own.
-->
<template>
  <section v-if="posts.length" :class="['rr-sec', { 'rr-band-tint': band }]" aria-labelledby="rr-h-journal">
    <div class="rr-wrap">
      <rr-head id="rr-h-journal" :eyebrow="t('rr.home.journalKick', 'Journal')" :more="t('rr.home.allPosts', 'All posts')" :title="t('rr.home.journal', 'From the journal')" :to="blogTo" />
      <div :class="['rr-posts', 'rr-posts-' + posts.length]">
        <router-link v-for="a in posts" :key="a.id" :to="postRoute(a)" class="rr-post">
          <span class="rr-scene"><img v-if="a.image" :src="postImg(a)" alt="" decoding="async" loading="lazy" /></span>
          <div class="rr-post-body">
            <p v-if="a.created_at" class="rr-post-meta">
              <time :datetime="a.created_at">{{ fmtDate(a.created_at) }}</time>
            </p>
            <h3><bdi>{{ a.title }}</bdi></h3>
            <p v-if="a.description" class="rr-post-ex">{{ a.description }}</p>
            <div class="rr-post-foot">
              <span class="rr-post-read">{{ t("rr.home.readPost", "Read the post") }}<rr-icon :size="15" name="arrowRight" /></span>
            </div>
          </div>
        </router-link>
      </div>
    </div>
  </section>
</template>

<script>
import RrHead from "./RrHead.vue";
import RrIcon from "../shell/RrIcon.vue";
import rrHome, { loadPosts } from "./rr-home";
import { fmtDate } from "../../ly";
import { journalRoute, postRoute } from "../../../kalio/pages/kalio-journal";

export default {
  name: "RrJournal",
  components: { RrHead, RrIcon },
  mixins: [rrHome],
  computed: {
    /* one full row: three posts, or the one or two there are (the grid follows the count) */
    posts() {
      return this.home.posts.slice(0, 3);
    },
    blogTo() {
      return journalRoute();
    },
  },
  mounted() {
    loadPosts(this.shop);
  },
  methods: {
    fmtDate,
    postRoute,
    postImg(a) {
      const s = String(a.image || "");
      return /^https?:/.test(s) ? s : window.CDN.GET_SHOP_IMAGE_PATH(s, null);
    },
  },
};
</script>
