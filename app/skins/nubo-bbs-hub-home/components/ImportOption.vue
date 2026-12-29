<template>
  <section class="bbs-window" :aria-labelledby="`${guide.key}-title`">
    <div class="bbs-titlebar"><h3 :id="`${guide.key}-title`" class="bbs-pixel break-keep text-center text-[22px] font-bold leading-snug">{{ t(guide.title) }}</h3></div>
    <div class="p-6 sm:p-8">
      <p class="max-w-[40em] break-keep leading-7">{{ t(guide.lead) }}</p>
      <ol class="mt-6 space-y-6">
        <li v-for="(step, index) in guide.steps" :key="step.code" class="grid gap-x-4 gap-y-2 sm:grid-cols-[2rem_1fr]">
          <span class="bbs-pixel text-[22px] font-bold leading-none" aria-hidden="true">{{ index + 1 }}.</span>
          <div class="min-w-0">
            <p class="mb-2 break-keep leading-7">{{ t(step.text) }}</p>
            <CommandBlock :code="step.code" :label="t(guide.title)" />
          </div>
        </li>
      </ol>
      <p class="mt-6 max-w-[40em] break-keep leading-7 text-muted-foreground">
        {{ t("bbsHub.importBeta") }}
        <a :href="`mailto:${IMPORT_CONTACT}`" class="font-semibold text-foreground underline underline-offset-4">{{ IMPORT_CONTACT }}</a>
      </p>
      <p class="mt-3"><a :href="guide.guide" class="font-semibold underline underline-offset-4">{{ t("bbsHub.importGuide") }}</a></p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { IMPORT_CONTACT, type ImportGuide } from "../data/importGuides"
import CommandBlock from "./CommandBlock.vue"

defineProps<{ guide: ImportGuide }>()
const { t } = useI18n()
</script>
