<!--
  Reading Room: a journal card (blog.html card()): the cover, the post's date (never a reading time: the list has
  no text to count), the title, the post's own description and "Read the post". No cover: the scene's calm tint.
  variant "more": the small card under an article (cover, date, title).
-->
<template>
  <router-link :class="variant === 'more' ? 'rr-ar-post' : 'rr-jr-post'" :to="to">
    <span class="rr-scene"><img v-if="img" :src="img" alt="" decoding="async" loading="lazy" @error="hide" /></span>
    <div :class="variant === 'more' ? 'rr-ar-post-b' : 'rr-jr-post-b'">
      <p v-if="post.created_at" class="rr-jr-meta">
        <time :datetime="post.created_at">{{ fmtDate(post.created_at) }}</time>
      </p>
      <h3><bdi>{{ post.title }}</bdi></h3>
      <template v-if="variant !== 'more'">
        <p v-if="post.description" class="rr-jr-post-ex" data-shop-text dir="auto">{{ post.description }}</p>
        <div class="rr-jr-post-f">
          <span class="rr-jr-read">{{ t("rr.read.readPost", "Read the post") }}<rr-icon name="arrowRight" :size="15" /></span>
        </div>
      </template>
    </div>
  </router-link>
</template>

<script>
import RrIcon from "../room/shell/RrIcon.vue";
import { fmtDate } from "../ly";
import { postRoute } from "../../kalio/pages/kalio-journal";
import { t } from "../../kalio/i18n/kalio-i18n";

export default {
  name: "LyPost",
  components: { RrIcon },
  props: { post: { type: Object, required: true }, variant: { type: String, default: "" } },
  computed: {
    to() {
      return postRoute(this.post);
    },
    img() {
      return this.post.image ? window.CDN.GET_SHOP_IMAGE_PATH(this.post.image, null) : null;
    },
  },
  methods: {
    t,
    fmtDate,
    hide(e) {
      e.target.classList.add("rr-is-missing");
    },
  },
};
</script>
