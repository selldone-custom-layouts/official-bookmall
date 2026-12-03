<!--
  Reading Room: the styled select menu (bookmall-design/a/shell.js, "styled menu for every select"), used by every
  dropdown of the Layout.

    <rr-select v-model="sort" :options="[{ value: 'new', label: 'Newest' }]" label="Sort by" pill />

  A button with the chosen label and the chevron; it opens a rounded listbox (teleported to <body> in its own .ly
  wrapper, fixed, placed from the button, above it when there is no room below, scrolling inside). Keys: Up / Down /
  Home / End / Enter / Space / Esc and type-ahead; a click outside closes. Opening or choosing never scrolls the page
  (no scrollIntoView, focus with preventScroll). On a phone (760px or narrower, or a touch-only screen) it is the
  system's own <select>.
-->
<template>
  <span :class="['rr-select', { 'rr-select-pill': pill, 'rr-is-open': open }]">
    <select v-if="native" :id="id || undefined" :aria-label="label || undefined" :value="String(modelValue ?? '')" @change="onNative">
      <option v-for="o in options" :key="String(o.value)" :value="String(o.value)">{{ o.label }}</option>
    </select>
    <button
      v-else
      :id="id || undefined"
      ref="btn"
      :aria-activedescendant="open && act >= 0 ? uid + '-' + act : undefined"
      :aria-controls="open ? uid : undefined"
      :aria-expanded="open ? 'true' : 'false'"
      :aria-label="label ? label + ': ' + current : undefined"
      aria-haspopup="listbox"
      class="rr-select-btn"
      type="button"
      @click="toggle"
      @keydown="onKey"
    >
      <span class="rr-select-v">{{ current }}</span>
    </button>
    <teleport v-if="open" to="body">
      <div class="ly rr-selhost">
        <div :id="uid" ref="menu" :aria-label="label || undefined" :style="pos" class="rr-bm-selmenu" role="listbox" @mousedown.prevent @mousemove="onMove">
          <div
            v-for="(o, i) in options"
            :id="uid + '-' + i"
            :key="String(o.value)"
            :aria-selected="same(o.value, modelValue) ? 'true' : undefined"
            :class="{ 'rr-is-act': i === act }"
            :data-i="i"
            role="option"
            @click="pick(i)"
          >
            {{ o.label }}
          </div>
        </div>
      </div>
    </teleport>
  </span>
</template>

<script>
let seq = 0;
const PHONE = "(max-width: 760px), (hover: none) and (pointer: coarse)";

export default {
  name: "RrSelect",
  props: {
    modelValue: { type: [String, Number], default: "" },
    /** Array<{ value: string | number, label: string }> */
    options: { type: Array, default: () => [] },
    /** the control's name for a screen reader (aria-label) */
    label: { type: String, default: "" },
    /** the 40px pill look (.rr-select-pill) */
    pill: { type: Boolean, default: false },
    id: { type: String, default: "" },
  },
  emits: ["update:modelValue", "change"],

  data: () => ({
    open: false,
    act: -1,
    pos: {},
    native: typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(PHONE).matches,
    uid: "rr-sel-" + ++seq,
  }),

  computed: {
    current() {
      const o = this.options.find((x) => this.same(x.value, this.modelValue));
      return o ? o.label : this.options[0]?.label || "";
    },
  },

  mounted() {
    this.mq = window.matchMedia ? window.matchMedia(PHONE) : null;
    this.onMq = () => {
      this.native = !!this.mq?.matches;
      if (this.native) this.close(false);
    };
    this.mq?.addEventListener?.("change", this.onMq);
  },

  beforeUnmount() {
    this.mq?.removeEventListener?.("change", this.onMq);
    this.unwire();
  },

  methods: {
    same(a, b) {
      return String(a ?? "") === String(b ?? "");
    },
    toggle() {
      if (this.open) this.close(true);
      else this.show();
    },
    show() {
      if (this.open || !this.options.length) return;
      this.open = true;
      const cur = this.options.findIndex((o) => this.same(o.value, this.modelValue));
      this.act = cur < 0 ? 0 : cur;
      this.pos = { visibility: "hidden", top: "0px", left: "0px" };
      this.wire();
      this.$nextTick(() => {
        this.place();
        this.reveal();
      });
    },
    close(focus) {
      if (!this.open) return;
      this.open = false;
      this.act = -1;
      this.unwire();
      if (focus) this.$refs.btn?.focus?.({ preventScroll: true });
    },
    /* the menu sits under the button (above it when there is more room there), never wider than the screen */
    place() {
      const btn = this.$refs.btn;
      const menu = this.$refs.menu;
      if (!btn || !menu) return;
      const r = btn.getBoundingClientRect();
      const vh = window.innerHeight;
      const below = vh - r.bottom - 16;
      const above = r.top - 16;
      const up = below < 180 && above > below;
      const max = Math.max(140, Math.min(440, up ? above : below));
      menu.style.minWidth = r.width + "px";
      menu.style.maxHeight = max + "px";
      const w = menu.offsetWidth;
      const left = Math.min(Math.max(8, r.left), Math.max(8, window.innerWidth - w - 8));
      this.pos = up
        ? { minWidth: r.width + "px", maxHeight: max + "px", left: left + "px", top: "auto", bottom: vh - r.top + 6 + "px" }
        : { minWidth: r.width + "px", maxHeight: max + "px", left: left + "px", bottom: "auto", top: r.bottom + 6 + "px" };
    },
    /* the active option into view by the menu's own scroll only (scrollIntoView could move the page) */
    reveal() {
      this.$nextTick(() => {
        const menu = this.$refs.menu;
        const el = menu?.querySelector?.(`[data-i="${this.act}"]`);
        if (!menu || !el) return;
        const top = el.offsetTop;
        const bottom = top + el.offsetHeight;
        if (top < menu.scrollTop) menu.scrollTop = top - 6;
        else if (bottom > menu.scrollTop + menu.clientHeight) menu.scrollTop = bottom - menu.clientHeight + 6;
      });
    },
    mark(i) {
      const n = this.options.length;
      if (!n) return;
      this.act = (i + n) % n;
      this.reveal();
    },
    pick(i) {
      const o = this.options[i];
      if (!o) return;
      const changed = !this.same(o.value, this.modelValue);
      this.close(true);
      if (changed) {
        this.$emit("update:modelValue", o.value);
        this.$emit("change", o.value);
      }
    },
    onNative(e) {
      const o = this.options.find((x) => String(x.value) === e.target.value);
      if (!o) return;
      this.$emit("update:modelValue", o.value);
      this.$emit("change", o.value);
    },
    onMove(e) {
      const el = e.target?.closest?.("[role=option]");
      if (!el) return;
      const i = Number(el.getAttribute("data-i"));
      if (i !== this.act) this.act = i;
    },
    onKey(e) {
      const k = e.key;
      if (!this.open) {
        if (k === "ArrowDown" || k === "ArrowUp" || k === "Enter" || k === " ") {
          e.preventDefault();
          this.show();
        }
        return;
      }
      if (k === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        this.close(true);
      } else if (k === "ArrowDown") {
        e.preventDefault();
        this.mark(this.act + 1);
      } else if (k === "ArrowUp") {
        e.preventDefault();
        this.mark(this.act - 1);
      } else if (k === "Home") {
        e.preventDefault();
        this.mark(0);
      } else if (k === "End") {
        e.preventDefault();
        this.mark(this.options.length - 1);
      } else if (k === "Enter" || k === " ") {
        e.preventDefault();
        this.pick(this.act);
      } else if (k === "Tab") {
        this.close(false);
      } else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const ch = k.toLowerCase();
        const n = this.options.length;
        for (let step = 1; step <= n; step++) {
          const j = (this.act + step) % n;
          if (String(this.options[j].label).trim().toLowerCase().startsWith(ch)) {
            this.mark(j);
            break;
          }
        }
      }
    },
    wire() {
      this.onDown = (e) => {
        const tEl = e.target;
        if (this.$refs.menu?.contains(tEl) || this.$el?.contains?.(tEl)) return;
        this.close(false);
      };
      this.onScroll = (e) => {
        if (e.target !== this.$refs.menu) this.place();
      };
      this.onGone = () => this.close(false);
      document.addEventListener("mousedown", this.onDown, true);
      document.addEventListener("touchstart", this.onDown, { capture: true, passive: true });
      window.addEventListener("scroll", this.onScroll, true);
      window.addEventListener("resize", this.onGone);
      window.addEventListener("blur", this.onGone);
    },
    unwire() {
      if (!this.onDown) return;
      document.removeEventListener("mousedown", this.onDown, true);
      document.removeEventListener("touchstart", this.onDown, { capture: true });
      window.removeEventListener("scroll", this.onScroll, true);
      window.removeEventListener("resize", this.onGone);
      window.removeEventListener("blur", this.onGone);
      this.onDown = null;
    },
  },
};
</script>
