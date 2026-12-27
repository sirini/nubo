<template>
  <!-- 가짜 터미널 창. 키 입력을 받아 알리기만 하고, 무엇을 보여 줄지는 부모가 정한다. -->
  <div
    ref="root"
    class="sim-term"
    tabindex="0"
    role="group"
    :aria-label="label"
    :aria-describedby="hintId"
    @keydown="onKey"
    @pointerup="onPointer"
  >
    <div class="bar bbs-pixel" aria-hidden="true">
      <span>■ {{ name }}</span>
      <span class="where">{{ where }}</span>
    </div>

    <div ref="body" class="body" role="log" aria-live="off">
      <template v-for="line in lines" :key="line.key">
        <BbsBlockLogo v-if="line.kind === 'logo'" label="NUBO" class="logo framed" />
        <div v-else-if="line.kind === 'out'" class="line" :class="[`tone-${line.tone || 'plain'}`, { framed: line.frame }]">
          <template v-if="line.cols"><span class="col-name">{{ line.cols[0] }}</span><span class="tone-dim">{{ line.cols[1] }}</span></template>
          <template v-else>{{ line.text || "\u00a0" }}</template>
        </div>
        <div v-else class="line" :class="{ active: line.active, framed: line.frame }">
          <span v-if="line.prompt" class="prompt">{{ line.prompt }}</span>
          <template v-if="line.chord">
            <kbd v-for="key in line.text ? line.text.split(/\s{2,}/) : []" :key="key">{{ key }}</kbd>
          </template>
          <span v-else-if="line.mask !== 'silent' && line.text">{{ line.text }}</span>
          <span v-if="line.active" class="cursor" aria-hidden="true"></span>
          <span v-if="!line.text && line.placeholder" class="tone-dim">{{ line.placeholder }}</span>
        </div>
      </template>
    </div>

    <div class="status">
      <span class="bbs-pixel">{{ status }}</span>
      <span :id="hintId">{{ hint }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ScreenLine } from "../lib/installSim"
import BbsBlockLogo from "./BbsBlockLogo.vue"

const props = defineProps<{ lines: ScreenLine[]; label: string; name: string; where: string; status: string; hint: string }>()
const emit = defineEmits<{ press: []; erase: []; enter: []; act: [] }>()

const hintId = useId()
const root = ref<HTMLElement>()
const body = ref<HTMLElement>()

const onKey = (event: KeyboardEvent) => {
  // 브라우저와 보조 기기의 단축키는 그대로 둔다.
  if (event.ctrlKey || event.metaKey || event.altKey) return
  if (event.key === "Enter") {
    event.preventDefault()
    emit("enter")
  } else if (event.key === "Backspace") {
    event.preventDefault()
    emit("erase")
  } else if (event.key.length === 1 || event.key === "Process" || event.isComposing) {
    // 무슨 글자를 누르든 대본의 다음 글자가 들어간다. 한글 입력 상태에서도 같다.
    event.preventDefault()
    emit("press")
  }
}

// 손가락으로 누르면 한 걸음 나아가고, 마우스로 누르면 입력할 자리만 잡는다.
const onPointer = (event: PointerEvent) => {
  if (event.pointerType === "touch") emit("act")
}

// 보통은 맨 아래를 보여 준다. 화면 전체를 쓰는 프로그램은 첫 줄부터 보여 주되, 입력할 줄이 가려지면 그 줄까지 내린다.
watch(
  () => props.lines,
  () => {
    const box = body.value
    if (!box) return
    // 로고는 SVG라 offsetTop이 없으므로 화면 좌표로 잰다.
    const edge = box.getBoundingClientRect().top - box.scrollTop
    let top = box.scrollHeight - box.clientHeight
    const first = box.querySelector(".framed")
    if (first) top = Math.min(top, first.getBoundingClientRect().top - edge - 12)
    const active = box.querySelector(".active")
    if (active) top = Math.max(top, active.getBoundingClientRect().bottom - edge + 32 - box.clientHeight)
    box.scrollTop = Math.max(0, top)
  },
  { flush: "post" },
)

defineExpose({ focus: () => root.value?.focus({ preventScroll: true }) })
</script>

<style scoped>
.sim-term {
  --t-bg: var(--bbs-screen);
  --t-fg: var(--bbs-on);
  --t-dim: var(--bbs-dim);
  --t-ok: var(--bbs-cyan);
  --t-warn: #ffb8ad;
  --t-mark: var(--bbs-cursor);
  --t-mark-on: var(--bbs-cursor-on);
  display: flex;
  flex-direction: column;
  border: 2px solid var(--foreground);
  background: var(--t-bg);
  color: var(--t-fg);
  cursor: text;
}
:global(.dark[data-nubo-theme="bbs"] .sim-term) {
  --t-bg: var(--bbs-screen-deep);
}
.sim-term:focus-visible {
  outline: 3px solid var(--ring);
  outline-offset: 3px;
}

.bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0 1rem;
  padding: 0.45rem 0.75rem;
  background: var(--t-fg);
  color: var(--t-mark-on);
  font-size: 11px;
  font-weight: 700;
  line-height: 1.5;
}
.where {
  font-weight: 400;
}

.body {
  height: clamp(17rem, 46vh, 31rem);
  overflow-y: auto;
  padding: 0.9rem 0.9rem 1.1rem;
  font-family: ui-monospace, "D2Coding", "Nanum Gothic Coding", SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12.5px;
  line-height: 1.7;
  scrollbar-color: var(--t-dim) transparent;
}
@media (min-width: 640px) {
  .body {
    padding: 1.1rem 1.25rem 1.4rem;
    font-size: 13.5px;
  }
}
.line {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.prompt {
  color: var(--t-ok);
}
.tone-dim {
  color: var(--t-dim);
}
.tone-ok {
  color: var(--t-ok);
}
.tone-warn {
  color: var(--t-warn);
}
.tone-accent {
  color: var(--t-mark);
  font-weight: 700;
}
.tone-head {
  font-weight: 700;
}
.tone-bar {
  background: var(--t-fg);
  color: var(--t-mark-on);
}
.col-name {
  display: inline-block;
  min-width: 13.5em;
  padding-left: 1.2em;
}
.logo {
  width: min(15rem, 80%);
  margin: 0.4rem 0 0.2rem;
}
.logo :deep(rect) {
  animation: none;
}
kbd {
  display: inline-block;
  margin-right: 0.4em;
  border: 1px solid var(--t-mark);
  padding: 0 0.45em;
  color: var(--t-mark);
  font: inherit;
}

/* 노랑은 지금 입력이 들어갈 자리다. 창을 고르지 않았을 때는 실제 터미널처럼 테두리만 남는다. */
.cursor {
  display: inline-block;
  width: 0.6em;
  height: 1.15em;
  margin-right: 0.15em;
  vertical-align: text-bottom;
  outline: 1px solid var(--t-mark);
  outline-offset: -1px;
}
.sim-term:focus .cursor {
  background: var(--t-mark);
  animation: sim-blink 1.1s steps(1) infinite;
}
@keyframes sim-blink {
  50% {
    background: transparent;
  }
}
@media (prefers-reduced-motion: reduce) {
  .sim-term:focus .cursor {
    animation: none;
  }
}

.status {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.1rem 1rem;
  padding: 0.45rem 0.75rem;
  background: var(--t-mark);
  color: var(--t-mark-on);
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1.5;
}
.status .bbs-pixel {
  font-size: 11px;
  font-weight: 700;
}
</style>
