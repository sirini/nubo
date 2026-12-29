<template>
  <section class="speed" aria-labelledby="speed-title">
    <h2 id="speed-title" class="bbs-pixel break-keep text-[22px] font-bold leading-snug">{{ t("bbsHub.speedTitle") }}</h2>

    <div role="group" :aria-label="t('bbsHub.speedRival')" class="mt-3 flex flex-wrap items-center gap-x-1 gap-y-0.5 border-b-2 border-border pb-2">
      <button v-for="(item, index) in SPEED_RIVALS" :key="item.key" type="button" class="tab" :aria-pressed="versus === index" @click="versus = index">
        <span aria-hidden="true">{{ versus === index ? "[x]" : "[ ]" }}</span> {{ t(item.name) }}
      </button>
    </div>

    <div role="tablist" :aria-label="t('bbsHub.speedTitle')" class="mt-3 flex flex-wrap gap-x-1 gap-y-0.5">
      <button
        v-for="(item, index) in rival.cases"
        :id="`speed-tab-${item.key}`"
        :key="item.key"
        type="button"
        role="tab"
        :aria-selected="picked === index"
        aria-controls="speed-panel"
        :tabindex="picked === index ? 0 : -1"
        class="tab"
        @click="picked = index"
        @keydown.right.prevent="move(1)"
        @keydown.left.prevent="move(-1)"
      >
        {{ t(item.name) }}
      </button>
    </div>

    <div id="speed-panel" role="tabpanel" :aria-labelledby="`speed-tab-${current.key}`" class="mt-4">
      <p class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span class="text-sm text-muted-foreground">{{ t(current.measure) }}</span>
        <strong class="bbs-pixel text-[22px] font-bold leading-none">{{ t("bbsHub.speedTimes", { times: speedRatio(current) }) }}</strong>
      </p>

      <dl :key="`${rival.key}-${current.key}`" class="mt-4 space-y-3">
        <div v-for="bar in bars" :key="bar.name">
          <div class="flex items-baseline justify-between gap-3">
            <dt class="font-semibold">{{ bar.name }}</dt>
            <dd class="bbs-pixel text-[22px] font-bold leading-none tabular-nums">{{ bar.value }}</dd>
          </div>
          <div class="track" aria-hidden="true"><div class="bar" :class="bar.kind" :style="{ width: bar.width }"></div></div>
        </div>
      </dl>
      <p class="mt-4 min-h-[4.5rem] break-keep text-sm leading-6 text-muted-foreground sm:min-h-12">{{ t(current.note) }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { SPEED_RIVALS, speedRatio } from "../data/speed"

const { t, locale } = useI18n()
const versus = defineModel<number>({ default: 0 })
const picked = ref(0)
const rival = computed(() => SPEED_RIVALS[versus.value]!)
const current = computed(() => rival.value.cases[picked.value]!)
const bars = computed(() => {
  const { nubo, rival: other, better } = current.value
  const longest = Math.max(nubo, other)
  const show = (value: number) => value.toLocaleString(locale.value) + (better === "less" ? "ms" : "")
  return [
    { kind: "nubo", name: "NUBO", value: show(nubo), width: `${(nubo / longest) * 100}%` },
    { kind: "rival", name: t(rival.value.name), value: show(other), width: `${(other / longest) * 100}%` },
  ]
})
const move = (step: number) => {
  picked.value = (picked.value + step + rival.value.cases.length) % rival.value.cases.length
  nextTick(() => document.getElementById(`speed-tab-${current.value.key}`)?.focus())
}
</script>

<style scoped>
.speed {
  padding: 1rem;
}
@media (min-width: 640px) {
  .speed {
    padding: 1.5rem 1.75rem 1.25rem;
  }
}
.tab {
  padding: 0.3rem 0.6rem;
  font-size: 0.9375rem;
  font-weight: 600;
}
.tab:hover {
  background: var(--accent);
}
.tab[aria-selected="true"] {
  background: var(--bbs-cursor);
  color: var(--bbs-cursor-on);
}
.tab:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}
/* 색 대신 무늬로 나눈다. NUBO는 꽉 찬 칸, 비교 대상은 점무늬다. */
.track {
  margin-top: 0.4rem;
  border-bottom: 2px solid var(--border);
}
.bar {
  min-width: 4px;
  height: 20px;
  animation: speed-fill 700ms steps(24) backwards;
}
.bar.nubo {
  background: var(--foreground);
}
.bar.rival {
  background: conic-gradient(var(--bbs-dim) 25%, transparent 0 50%, var(--bbs-dim) 0 75%, transparent 0) 0 0 / 4px 4px;
}
@keyframes speed-fill {
  from {
    width: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .bar {
    animation: none;
  }
}
</style>
