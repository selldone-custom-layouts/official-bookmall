<!--
  Reading Room: one icon of the mockup's set (rr-icons.ts; 24px grid, one stroke in currentColor):
  <rr-icon name="search" :size="20" />. Decorative: the button or link around it carries the words. The width and
  height are attributes, so a stylesheet rule on the parent (".rr-hd-act svg { width: 22px }") still sizes it.
  name="mark" is the small open-book mark of the wordmark.
-->
<template>
  <svg
    :class="['rr-ic', cls]"
    :height="size"
    :stroke-width="name === 'mark' ? 1.7 : 1.75"
    :width="size"
    aria-hidden="true"
    fill="none"
    focusable="false"
    stroke="currentColor"
    stroke-linecap="round"
    stroke-linejoin="round"
    style="pointer-events: none"
    viewBox="0 0 24 24"
    v-html="paths"
  ></svg>
</template>

<script>
import { RR_ICONS, RR_MARK } from "./rr-icons";

export default {
  name: "RrIcon",
  props: {
    name: { type: String, required: true },
    size: { type: [Number, String], default: 20 },
    cls: { type: String, default: "" },
  },
  computed: {
    paths() {
      return this.name === "mark" ? RR_MARK : RR_ICONS[this.name] || "";
    },
  },
};
</script>
