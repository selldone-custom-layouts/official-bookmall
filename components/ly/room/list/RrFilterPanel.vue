<!--
  Reading Room: the listing's filter panel (bookmall-design/a/list-kit.js panelHTML): a white panel of groups that
  fold. Availability first (switches), then the groups the page gives it (pill checkboxes: the whole pill is the
  control; a long group shows its first options and "Show more"; a "single" group keeps one choice), then the price
  (a two-thumb slider whose track runs through the thumb centres, and two short number fields with the currency sign
  fixed beside the value), then the groups marked "last" (the seller). No option shows a count.

  The panel holds no filter state: it shows what it is given and says what was tapped. The page draws it twice (the
  side column, and the phone's bottom sheet), so both always agree.
-->
<template>
  <div class="rr-lk-panel">
    <div class="rr-lk-ph">
      <h2><rr-icon :size="18" name="filter" />{{ t("rr.ls.filters", "Filters") }}</h2>
      <button v-if="active" class="rr-text-btn" type="button" @click="$emit('clear')">{{ t("rr.ls.clearAll", "Clear all") }}</button>
    </div>

    <section v-if="toggles.length" class="rr-lk-group">
      <button :aria-controls="uid + '-avail'" :aria-expanded="isOpen('avail') ? 'true' : 'false'" class="rr-lk-gh" type="button" @click="fold('avail')">
        <span>{{ t("rr.ls.availability", "Availability") }}</span><rr-icon :size="16" name="chevDown" />
      </button>
      <div v-show="isOpen('avail')" :id="uid + '-avail'" class="rr-lk-gb rr-lk-toggles">
        <label v-for="x in toggles" :key="x.id" class="rr-switch">
          <input :checked="x.on" type="checkbox" @change="$emit('toggle', x.id, $event.target.checked)" /><span class="rr-switch-track"></span>{{ x.label }}
        </label>
      </div>
    </section>

    <template v-for="part in ['first', 'price', 'last']" :key="part">
      <section v-if="part === 'price' && price" class="rr-lk-group">
        <button :aria-controls="uid + '-price'" :aria-expanded="isOpen('price') ? 'true' : 'false'" class="rr-lk-gh" type="button" @click="fold('price')">
          <span>{{ t("rr.ls.price", "Price") }}</span><rr-icon :size="16" name="chevDown" />
        </button>
        <div v-show="isOpen('price')" :id="uid + '-price'" class="rr-lk-gb">
          <div :style="{ '--a': pct(price.min) + '%', '--b': pct(price.max) + '%' }" class="rr-lk-range">
            <div class="rr-lk-track"><span class="rr-lk-fill"></span></div>
            <input
              :aria-label="t('rr.ls.minPrice', 'Lowest price')"
              :max="price.hi"
              :min="price.lo"
              :style="{ zIndex: price.min >= price.hi - (price.hi - price.lo) * 0.05 ? 3 : 1 }"
              :value="price.min"
              step="1"
              type="range"
              @input="slide('min', $event)"
            />
            <input :aria-label="t('rr.ls.maxPrice', 'Highest price')" :max="price.hi" :min="price.lo" :value="price.max" step="1" style="z-index: 2" type="range" @input="slide('max', $event)" />
          </div>
          <div class="rr-lk-pboxes">
            <label class="rr-lk-pbox"
              ><span>{{ price.sign }}</span
              ><input :aria-label="t('rr.ls.minPrice', 'Lowest price')" :max="price.hi" :min="price.lo" :value="price.min" inputmode="numeric" type="number" @change="box('min', $event)"
            /></label>
            <span aria-hidden="true" class="rr-lk-dash">–</span>
            <label class="rr-lk-pbox"
              ><span>{{ price.sign }}</span
              ><input :aria-label="t('rr.ls.maxPrice', 'Highest price')" :max="price.hi" :min="price.lo" :value="price.max" inputmode="numeric" type="number" @change="box('max', $event)"
            /></label>
          </div>
        </div>
      </section>

      <template v-else-if="part !== 'price'">
        <section v-for="g in groups.filter((x) => !!x.last === (part === 'last'))" :key="g.id" :data-group="g.id" class="rr-lk-group">
          <button :aria-controls="uid + '-' + slug(g.id)" :aria-expanded="isOpen(g.id) ? 'true' : 'false'" class="rr-lk-gh" type="button" @click="fold(g.id)">
            <span><bdi>{{ g.label }}</bdi></span><rr-icon :size="16" name="chevDown" />
          </button>
          <div v-show="isOpen(g.id)" :id="uid + '-' + slug(g.id)" class="rr-lk-gb">
            <div class="rr-lk-opts">
              <template v-for="(v, i) in g.values" :key="v.value">
                <label v-if="!long(g) || i < CUT || more[g.id] || v.on" class="rr-check">
                  <input :checked="v.on" type="checkbox" @change="$emit('pick', g.id, v.value, $event.target.checked)" /><span><bdi>{{ v.label }}</bdi></span>
                </label>
              </template>
            </div>
            <button v-if="long(g)" :aria-expanded="more[g.id] ? 'true' : 'false'" class="rr-lk-showmore" type="button" @click="more = { ...more, [g.id]: !more[g.id] }">
              <rr-icon :size="15" name="chevDown" /><span>{{ more[g.id] ? t("rr.ls.showFewer", "Show fewer") : t("rr.ls.showMore", "Show more") }}</span>
            </button>
          </div>
        </section>
      </template>
    </template>
  </div>
</template>

<script>
import RrIcon from "../shell/RrIcon.vue";
import { t } from "../../../kalio/i18n/kalio-i18n";

let seq = 0;

export default {
  name: "RrFilterPanel",
  components: { RrIcon },
  props: {
    /** [{ id, label, on }] */
    toggles: { type: Array, default: () => [] },
    /** [{ id, label, single?, last?, values: [{ value, label, on }] }] */
    groups: { type: Array, default: () => [] },
    /** { lo, hi, min, max, sign } or null */
    price: { type: Object, default: null },
    /** how many filters are on (shows "Clear all") */
    active: { type: Number, default: 0 },
  },
  emits: ["toggle", "pick", "price", "clear"],
  data: () => ({ closed: {}, more: {}, uid: "rr-lk-" + ++seq, CUT: 8 }),
  methods: {
    t,
    slug(id) {
      return String(id).replace(/[^a-z0-9]+/gi, "-");
    },
    isOpen(id) {
      return !this.closed[id];
    },
    fold(id) {
      this.closed = { ...this.closed, [id]: !this.closed[id] };
    },
    long(g) {
      return g.values.length > this.CUT + 2;
    },
    pct(v) {
      const span = this.price.hi - this.price.lo || 1;
      return ((v - this.price.lo) / span) * 100;
    },
    slide(which, e) {
      let n = Number(e.target.value);
      if (which === "min") n = Math.min(n, this.price.max);
      else n = Math.max(n, this.price.min);
      e.target.value = n;
      this.$emit("price", which === "min" ? { min: n, max: this.price.max } : { min: this.price.min, max: n }, true);
    },
    box(which, e) {
      let n = Math.round(Number(e.target.value));
      if (!Number.isFinite(n)) n = which === "min" ? this.price.lo : this.price.hi;
      n = Math.max(this.price.lo, Math.min(this.price.hi, n));
      if (which === "min") n = Math.min(n, this.price.max);
      else n = Math.max(n, this.price.min);
      e.target.value = n;
      this.$emit("price", which === "min" ? { min: n, max: this.price.max } : { min: this.price.min, max: n }, false);
    },
  },
};
</script>
