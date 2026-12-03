<!--
  Reading Room: the breadcrumb of a reading page (shell.js crumbs()): Home, then the trail; the last item is the
  page itself. items: [{ label, to? }].
-->
<template>
  <nav :aria-label="t('rr.read.crumbs', 'Breadcrumb')" class="rr-crumbs">
    <router-link :to="{ path: '/' }">{{ t("rr.read.home", "Home") }}</router-link>
    <template v-for="(it, i) in items" :key="i">
      <span class="rr-sep"><rr-icon name="chevRight" :size="12" /></span>
      <router-link v-if="it.to && i < items.length - 1" :to="it.to"><bdi>{{ it.label }}</bdi></router-link>
      <span v-else :aria-current="i === items.length - 1 ? 'page' : undefined"><bdi>{{ it.label }}</bdi></span>
    </template>
  </nav>
</template>

<script>
import RrIcon from "../room/shell/RrIcon.vue";
import { t } from "../../kalio/i18n/kalio-i18n";

export default {
  name: "RdCrumbs",
  components: { RrIcon },
  props: { items: { type: Array, default: () => [] } },
  methods: { t },
};
</script>
