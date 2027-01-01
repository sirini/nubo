<template>
  <section class="bbs-window" aria-labelledby="move-title">
    <div class="bbs-titlebar"><h3 id="move-title" class="bbs-pixel break-keep text-center text-[22px] font-bold leading-snug">{{ t("bbsHub.moveOption") }}</h3></div>
    <div class="p-6 sm:p-8">
      <p class="max-w-[40em] break-keep leading-7">{{ t("bbsHub.moveLead") }}</p>
      <div role="tablist" :aria-label="t('bbsHub.moveFrom')" class="mt-5 flex flex-wrap gap-1.5">
        <button
          v-for="(guide, index) in IMPORT_GUIDES"
          :id="`move-tab-${guide.key}`"
          :key="guide.key"
          type="button"
          role="tab"
          :aria-selected="picked === index"
          aria-controls="move-panel"
          :tabindex="picked === index ? 0 : -1"
          class="border-2 border-foreground px-4 py-2 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          :class="picked === index ? 'bg-(--bbs-cursor) text-(--bbs-cursor-on)' : 'hover:bg-accent'"
          @click="picked = index"
          @keydown.right.prevent="move(1)"
          @keydown.left.prevent="move(-1)"
        >
          {{ t(guide.name) }}
        </button>
      </div>

      <div id="move-panel" role="tabpanel" :aria-labelledby="`move-tab-${current.key}`">
        <p class="mt-6 max-w-[40em] break-keep leading-7">{{ t(current.lead) }}</p>
        <ol class="mt-6 space-y-6">
          <li v-for="(step, index) in current.steps" :key="step.code" class="grid gap-x-4 gap-y-2 sm:grid-cols-[2rem_1fr]">
            <span class="bbs-pixel text-[22px] font-bold leading-none" aria-hidden="true">{{ index + 1 }}.</span>
            <div class="min-w-0">
              <p class="mb-2 break-keep leading-7">{{ t(step.text) }}</p>
              <CommandBlock :code="step.code" :label="t(current.name)" />
            </div>
          </li>
        </ol>
        <p class="mt-6"><a :href="current.guide" class="font-semibold underline underline-offset-4">{{ t("bbsHub.importGuide") }}</a></p>
      </div>
      <p class="mt-3 max-w-[40em] break-keep leading-7 text-muted-foreground">
        {{ t("bbsHub.importBeta") }}
        <a :href="`mailto:${IMPORT_CONTACT}`" class="font-semibold text-foreground underline underline-offset-4">{{ IMPORT_CONTACT }}</a>
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { IMPORT_CONTACT, IMPORT_GUIDES } from "../data/importGuides"
import CommandBlock from "./CommandBlock.vue"

const { t } = useI18n()
const route = useRoute()
const picked = ref(0)
const current = computed(() => IMPORT_GUIDES[picked.value]!)
const move = (step: number) => {
  picked.value = (picked.value + step + IMPORT_GUIDES.length) % IMPORT_GUIDES.length
  nextTick(() => document.getElementById(`move-tab-${current.value.key}`)?.focus())
}

// /install#wordpress 처럼 들어오면 그 안내를 펼쳐 보여 준다.
const follow = (hash: string) => {
  const index = IMPORT_GUIDES.findIndex((guide) => `#${guide.key}` === hash)
  if (index < 0) return
  picked.value = index
  nextTick(() => document.getElementById("move")?.scrollIntoView())
}
onMounted(() => watch(() => route.hash, follow, { immediate: true }))
</script>
