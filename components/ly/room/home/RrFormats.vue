<!--
  Reading Room, home 5: "Read it your way". One panel per format the shop really sells (print: physical books;
  ebooks and audiobooks: file products, told apart by their own Format row), each with three of its covers fanned
  out and a link to the all-books listing filtered by that format (?format=print|ebook|audio, the header's links).
-->
<template>
  <section v-if="panels.length" :class="['rr-sec', { 'rr-band-tint': band }]" aria-labelledby="rr-h-formats">
    <div class="rr-wrap">
      <rr-head id="rr-h-formats" :eyebrow="t('rr.home.fmtKick', 'Formats')" :sub="panels.length > 1 ? t('rr.home.fmtSub', 'The same love of stories on paper, on a screen or in your ears.') : ''" :title="t('rr.home.fmt', 'Read it your way')" />
      <div :class="['rr-formats', 'rr-formats-' + panels.length]">
        <article v-for="f in panels" :key="f.key" class="rr-fmt">
          <div aria-hidden="true" class="rr-fmt-fan"><img v-for="p in f.books" :key="p.id" :src="img(p)" alt="" decoding="async" height="420" loading="lazy" width="420" /></div>
          <div class="rr-fmt-body">
            <div class="rr-fmt-head">
              <span class="rr-fmt-ic"><rr-icon :name="f.icon" :size="21" /></span>
              <h3>{{ f.title }}</h3>
            </div>
            <p>{{ f.text }}</p>
            <ul>
              <li v-for="x in f.points" :key="x[1]"><rr-icon :name="x[0]" :size="15" />{{ x[1] }}</li>
            </ul>
            <div class="rr-fmt-foot">
              <router-link :to="formatTo(f.key)" class="rr-link-arrow">{{ f.more }}<rr-icon :size="16" name="arrowRight" /></router-link>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script>
import RrHead from "./RrHead.vue";
import RrIcon from "../shell/RrIcon.vue";
import rrHome, { formatOf, inStock } from "./rr-home";
import { mixed } from "../../ly";

export default {
  name: "RrFormats",
  components: { RrHead, RrIcon },
  mixins: [rrHome],
  computed: {
    panels() {
      const t = this.t;
      const many = this.sellers.length > 0;
      const download = ["download", t("rr.home.fmtLink", "Download link in your order")];
      const noWait = ["clock", t("rr.home.fmtNoWait", "No waiting for delivery")];
      const all = [
        {
          key: "print",
          icon: "book",
          title: t("rr.home.fPrint", "Print"),
          text: many ? t("rr.home.fPrintP", "Paperbacks and hardcovers, packed and posted by the bookseller who sells them.") : t("rr.home.fPrintPlain", "Paperbacks and hardcovers, packed with care and posted to you."),
          points: many ? [["truck", t("rr.home.fPrintShip", "Each seller ships their own books")]] : [],
          more: t("rr.home.fPrintMore", "Browse print"),
        },
        {
          key: "ebook",
          icon: "ebook",
          title: t("rr.home.fEbook", "Ebooks"),
          text: t("rr.home.fEbookP", "A PDF to download right after you pay. Read it on a phone, a tablet or an e-reader."),
          points: [download, noWait],
          more: t("rr.home.fEbookMore", "Browse ebooks"),
        },
        {
          key: "audio",
          icon: "audio",
          title: t("rr.home.fAudio", "Audiobooks"),
          text: t("rr.home.fAudioP", "Listen on the way to work or on a long walk. Each one is an MP3 file, yours to keep."),
          points: [download, noWait],
          more: t("rr.home.fAudioMore", "Browse audiobooks"),
        },
      ];
      /* the printed books' own return window, when every one of them has the same */
      const prints = this.ly.products.filter((p) => formatOf(p) === "print");
      const days = [...new Set(prints.map((p) => Number(p.return_warranty) || 0))];
      if (prints.length && days.length === 1 && days[0] > 0) all[0].points.push(["returns", t("rr.home.fReturns", "Returns accepted within {n} days", { n: days[0] })]);
      return all
        .map((f) => ({ ...f, books: mixed(this.ly.products.filter((p) => formatOf(p) === f.key && inStock(p))).slice(0, 3) }))
        .filter((f) => f.books.length);
    },
  },
};
</script>
