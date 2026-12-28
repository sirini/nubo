<template>
  <figure class="flex min-w-0" :aria-label="t('bbsHub.demoPreview')">
    <div class="frame" :class="`skin-${skin}`">
      <div class="chrome" aria-hidden="true">
        <i></i><i></i><i></i>
        <span>{{ url || t("bbsHub.demoUrl") }}</span>
      </div>
      <div class="page">
        <div class="head">
          <strong class="site">{{ name }}</strong>
          <span v-for="board in boards" :key="board.key" class="menu">{{ t(board.name) }}</span>
        </div>
        <TransitionGroup tag="div" name="panel" class="panels">
          <section v-for="board in boards" :key="board.key" class="panel" :class="`kind-${board.key}`">
            <h4>{{ t(board.name) }}</h4>
            <div v-if="board.key === 'talk'" class="rows"><i v-for="width in ['82%', '64%', '73%']" :key="width" :style="{ width }"></i></div>
            <div v-else-if="board.key === 'photo'" class="tiles"><i></i><i></i><i></i></div>
            <div v-else-if="board.key === 'blog'" class="article"><i></i><b></b><b></b></div>
            <div v-else-if="board.key === 'news'" class="rows"><i v-for="width in ['90%', '70%']" :key="width" :style="{ width }"></i></div>
            <p v-else class="figure">{{ board.sample ? t(board.sample) : "" }}</p>
          </section>
        </TransitionGroup>
      </div>
    </div>
  </figure>
</template>

<script setup lang="ts">
import type { DemoBoard } from "./SetupDemo.vue"

defineProps<{ name: string; boards: DemoBoard[]; skin: string; url?: string }>()
const { t } = useI18n()
</script>

<style scoped>
/* 스킨마다 달라지는 것은 아래 변수뿐이다. 실제 스킨의 색과 글꼴에서 가져왔다. */
.frame {
  --m-bg: #fcfcfd;
  --m-fg: #1b1c1f;
  --m-dim: #6b6e76;
  --m-panel: #ffffff;
  --m-line: #e3e4e8;
  --m-head: transparent;
  --m-head-fg: inherit;
  --m-mark: #1b1c1f;
  --m-font: inherit;
  --m-radius: 6px;
  --m-shadow: none;
  display: flex;
  flex: 1;
  flex-direction: column;
  border: 2px solid var(--foreground);
  background: var(--m-bg);
  color: var(--m-fg);
  transition: background-color 200ms, color 200ms;
}
.skin-block {
  --m-bg: #f3f4f6;
  --m-fg: #1a1d23;
  --m-dim: #5c626c;
  --m-line: transparent;
  --m-head: #2b2f37;
  --m-head-fg: #ffffff;
  --m-mark: #2456b8;
  --m-font: "IBM Plex Sans KR", inherit;
  --m-radius: 8px;
}
.skin-exhibit {
  --m-bg: #cccccc;
  --m-fg: #1f1f1f;
  --m-dim: #474747;
  --m-panel: transparent;
  --m-line: transparent;
  --m-mark: #c8102e;
  --m-font: "Hahmlet", "Noto Serif KR", "AppleMyungjo", "Batang", serif;
  --m-radius: 0;
  --m-shadow: 0 1px 2px rgb(0 0 0 / 0.3), 0 8px 14px -8px rgb(0 0 0 / 0.45);
}
.skin-folio {
  --m-bg: #f6f6f6;
  --m-fg: #161616;
  --m-dim: #5e5e5e;
  --m-panel: transparent;
  --m-line: #161616;
  --m-mark: #c9261c;
  --m-font: "Hahmlet", "Noto Serif KR", "AppleMyungjo", "Batang", serif;
  --m-radius: 0;
}
.skin-bbs {
  --m-bg: #dfdddb;
  --m-fg: #201f1d;
  --m-dim: #5d5b58;
  --m-panel: #fcfbfa;
  --m-line: #201f1d;
  --m-mark: #201f1d;
  --m-font: "Galmuri11", inherit;
  --m-radius: 0;
}
.chrome {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.45rem 0.7rem;
  border-bottom: 2px solid var(--foreground);
  background: var(--card);
  color: var(--foreground);
  font-size: 0.75rem;
}
.chrome i {
  width: 0.5rem;
  height: 0.5rem;
  background: currentColor;
}
.chrome span {
  margin-left: 0.5rem;
}
.page {
  flex: 1;
  min-height: 19rem;
  padding: 1rem 1.15rem 1.25rem;
}
.head {
  display: flex;
  align-items: baseline;
  gap: 0.9rem;
  padding-bottom: 0.7rem;
  border-bottom: 1px solid var(--m-line);
  overflow: hidden;
  white-space: nowrap;
}
.skin-block .head,
.skin-exhibit .head {
  border-bottom-color: color-mix(in srgb, var(--m-fg) 18%, transparent);
}
.site {
  font-family: var(--m-font);
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.3;
}
.skin-exhibit .site,
.skin-folio .site {
  font-weight: 500;
}
.menu {
  font-size: 0.8125rem;
  color: var(--m-dim);
}
.panels {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9.5rem, 1fr));
  gap: 0.6rem;
  margin-top: 0.9rem;
}
.panel {
  overflow: hidden;
  border: 1px solid var(--m-line);
  border-radius: var(--m-radius);
  background: var(--m-panel);
}
.panel h4 {
  padding: 0.5rem 0.7rem;
  background: var(--m-head);
  color: var(--m-head-fg);
  font-family: var(--m-font);
  font-size: 0.875rem;
  font-weight: 700;
}
.skin-block .kind-deal h4,
.skin-block .kind-photo h4 {
  background: var(--m-mark);
}
.skin-exhibit .panel h4,
.skin-folio .panel h4 {
  padding-inline: 0;
  font-weight: 500;
}
.skin-folio .panel {
  border-width: 1px 0 0;
}
.panel > :not(h4) {
  margin: 0 0.7rem 0.7rem;
}
.skin-exhibit .panel > :not(h4),
.skin-folio .panel > :not(h4) {
  margin-inline: 0;
}
.rows {
  display: grid;
  gap: 0.45rem;
  padding-top: 0.15rem;
}
.rows i {
  height: 0.45rem;
  background: currentColor;
  opacity: 0.22;
}
.tiles {
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr;
  gap: 0.35rem;
  height: 3.4rem;
}
.tiles i,
.article i {
  background: color-mix(in srgb, var(--m-fg) 26%, transparent);
  box-shadow: var(--m-shadow);
}
.article {
  display: grid;
  gap: 0.4rem;
}
.article i {
  height: 1.9rem;
}
.article b {
  height: 0.45rem;
  width: 80%;
  background: currentColor;
  opacity: 0.22;
}
.article b:last-child {
  width: 55%;
}
.figure {
  font-family: var(--m-font);
  font-size: 1.375rem;
  font-weight: 700;
  line-height: 1.25;
  color: var(--m-mark);
  font-variant-numeric: tabular-nums;
}
.skin-minimal .figure {
  color: inherit;
}
.panel-enter-active {
  transition: opacity 180ms, transform 180ms;
}
.panel-enter-from {
  opacity: 0;
  transform: translateY(-0.4rem);
}
@media (prefers-reduced-motion: reduce) {
  .frame,
  .panel-enter-active {
    transition: none;
  }
}
</style>
