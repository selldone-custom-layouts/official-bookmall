<!--
  Reading Room, home 3 and 7 (and any tag the owner adds): one sideways row of the books that carry a tag. The
  variant is the tag written with dashes ("new-release", "book-club"; add another in sections.json and the skin).
  "See all" opens the all-books listing filtered by the tag. Hidden while the tag has no books on sale.
-->
<template>
  <section v-if="list.length" :aria-labelledby="hid" :class="['rr-sec', { 'rr-band-tint': band }]">
    <div class="rr-wrap">
      <rr-head :id="hid" :eyebrow="words.eyebrow" :nav="nav" :sub="words.sub" :title="words.title" :to="tagTo(tag)" />
      <rr-row :eager="known === 'fresh'" :nav="nav" :products="list" />
    </div>
  </section>
</template>

<script>
import RrHead from "./RrHead.vue";
import RrRow from "./RrRow.vue";
import rrHome, { byTag, HOME, inStock, rowNav } from "./rr-home";
import { mixed } from "../../ly";

export default {
  name: "RrTagRow",
  components: { RrHead, RrRow },
  mixins: [rrHome],
  data: () => ({ nav: rowNav() }),
  computed: {
    tag() {
      return String(this.variant || "").replace(/-/g, " ");
    },
    hid() {
      return "rr-h-tag-" + this.variant;
    },
    /* the two rows the design names; any other tag is a plain row under its own name */
    known() {
      return this.tag === HOME.tags.fresh ? "fresh" : this.tag === HOME.tags.club ? "club" : "";
    },
    list() {
      void this.home.tagsReady;
      if (this.known) return this.plan[this.known];
      return mixed(byTag(this.tag).filter(inStock)).slice(0, 12);
    },
    words() {
      if (this.known === "fresh") return { eyebrow: this.t("rr.home.freshKick", "Just in"), title: this.t("rr.home.fresh", "New releases"), sub: this.t("rr.home.freshSub", "Fresh on the shelves.") };
      if (this.known === "club") return { eyebrow: this.t("rr.home.clubKick", "For your next meeting"), title: this.t("rr.home.club", "Book club picks"), sub: this.t("rr.home.clubSub", "Stories with plenty to talk about.") };
      return { eyebrow: "", title: this.tagLabel(this.tag), sub: "" };
    },
  },
};
</script>
