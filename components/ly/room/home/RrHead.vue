<!--
  Reading Room: a section's heading (the mockup's .sec-head): the eyebrow, the title, one line under it, then the
  tools on the right: a "See all" link and, when the section holds a sideways row with something to scroll, the
  row's two arrows (nav: rowNav() from rr-home.ts, filled by RrRow).
-->
<template>
  <div class="rr-sec-head">
    <div>
      <p v-if="eyebrow" class="rr-eyebrow">{{ eyebrow }}</p>
      <component :is="tag" :id="id || undefined" class="rr-sec-title">{{ title }}</component>
      <p v-if="sub" class="rr-sec-sub">{{ sub }}</p>
    </div>
    <div class="rr-sec-tools">
      <router-link v-if="to" :to="to" class="rr-link-arrow">{{ more || t("rr.home.seeAll", "See all") }}<rr-icon :size="16" name="arrowRight" /></router-link>
      <div v-if="nav && nav.can" class="rr-row-arrows">
        <button :aria-label="t('rr.row.back', 'Scroll back')" :disabled="nav.start" class="rr-row-arrow" type="button" @click="nav.go && nav.go(-1)"><rr-icon :size="18" name="chevLeft" /></button>
        <button :aria-label="t('rr.row.forward', 'Scroll forward')" :disabled="nav.end" class="rr-row-arrow" type="button" @click="nav.go && nav.go(1)"><rr-icon :size="18" name="chevRight" /></button>
      </div>
    </div>
  </div>
</template>

<script>
import RrIcon from "../shell/RrIcon.vue";
import { t } from "../../../kalio/i18n/kalio-i18n";

export default {
  name: "RrHead",
  components: { RrIcon },
  props: {
    eyebrow: { type: String, default: "" },
    title: { type: String, required: true },
    sub: { type: String, default: "" },
    to: { type: [Object, String], default: null },
    more: { type: String, default: "" },
    id: { type: String, default: "" },
    tag: { type: String, default: "h2" },
    nav: { type: Object, default: null },
  },
  methods: { t },
};
</script>
