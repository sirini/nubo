<template>
  <div class="grid gap-x-10 gap-y-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
    <div role="tablist" aria-orientation="vertical" :aria-label="t('bbsHub.featuresTitle')" class="flex flex-wrap gap-1.5 lg:block lg:border-t-2 lg:border-foreground">
      <button
        v-for="(entry, index) in FEATURES"
        :id="`feature-tab-${index}`"
        :key="entry.name"
        type="button"
        role="tab"
        :aria-selected="picked === index"
        aria-controls="feature-panel"
        :tabindex="picked === index ? 0 : -1"
        class="flex items-baseline gap-3 border border-border px-3 py-2 text-left font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:w-full lg:border-0 lg:border-b lg:px-2 lg:py-3"
        :class="picked === index ? 'bg-accent text-accent-foreground' : 'hover:bg-accent/50'"
        @click="picked = index"
        @keydown.down.prevent="move(1)"
        @keydown.up.prevent="move(-1)"
      >
        <span class="bbs-pixel hidden w-6 shrink-0 text-right text-[11px] tabular-nums lg:inline" aria-hidden="true">{{ index + 1 }}.</span>
        {{ t(entry.name) }}
      </button>
    </div>

    <div id="feature-panel" role="tabpanel" :aria-labelledby="`feature-tab-${picked}`" class="min-w-0 border-2 border-foreground bg-card p-6 sm:p-9">
      <h3 class="bbs-pixel text-[22px] font-bold leading-snug sm:text-[33px]">{{ t(current.name) }}</h3>
      <p class="mt-4 max-w-[40em] break-keep text-lg leading-8">{{ t(current.body) }}</p>
      <ul class="mt-6 max-w-[44em] border-t border-border">
        <li v-for="point in current.points" :key="point" class="break-keep border-b border-border py-3 leading-7 text-muted-foreground">{{ t(point) }}</li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MessageKey } from "~/locales"

type Feature = { name: MessageKey; body: MessageKey; points: MessageKey[] }
const feature = (id: number): Feature => ({
  name: `bbsHub.f${id}Name` as MessageKey,
  body: `bbsHub.f${id}Body` as MessageKey,
  points: [1, 2, 3].map((point) => `bbsHub.f${id}P${point}` as MessageKey),
})
const FEATURES = [1, 2, 3, 4, 5, 6, 7].map(feature)

const { t } = useI18n()
const picked = ref(0)
const current = computed(() => FEATURES[picked.value]!)
const move = (step: number) => {
  picked.value = (picked.value + step + FEATURES.length) % FEATURES.length
  nextTick(() => document.getElementById(`feature-tab-${picked.value}`)?.focus())
}
</script>
