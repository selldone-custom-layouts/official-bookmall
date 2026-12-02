<!-- Regent: a section head: the title in the display serif, an optional line under it, and an optional "more" pill
     at the end of the row. -->
<template>
  <div class="rr-shead">
    <div class="rr-shead-t">
      <h2>{{ title }}</h2>
      <p v-if="sub">{{ sub }}</p>
    </div>
    <router-link v-if="to && more" :to="to" class="rr-more">{{ more }}<ly-icon name="arrow" /></router-link>
  </div>
</template>

<script>
import LyIcon from "../../LyIcon.vue";

export default {
  name: "RrShead",
  components: { LyIcon },
  props: {
    icon: { type: String, default: "" },
    title: { type: String, default: "" },
    sub: { type: String, default: "" },
    more: { type: String, default: "" },
    to: { type: [Object, String], default: null },
  },
};
</script>
