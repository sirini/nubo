<template>
  <section class="bbs-window" aria-labelledby="g5-title">
    <div class="bbs-titlebar"><h3 id="g5-title" class="bbs-pixel break-keep text-center text-[22px] font-bold leading-snug">{{ t("bbsHub.g5Title") }}</h3></div>
    <div class="p-6 sm:p-8">
      <p class="max-w-[40em] break-keep leading-7">{{ t("bbsHub.g5Lead") }}</p>
      <ol class="mt-6 space-y-6">
        <li v-for="(step, index) in GNUBOARD_STEPS" :key="step.code" class="grid gap-x-4 gap-y-2 sm:grid-cols-[2rem_1fr]">
          <span class="bbs-pixel text-[22px] font-bold leading-none" aria-hidden="true">{{ index + 1 }}.</span>
          <div class="min-w-0">
            <p class="mb-2 break-keep leading-7">{{ t(step.text) }}</p>
            <CommandBlock :code="step.code" :label="t('bbsHub.g5Title')" />
          </div>
        </li>
      </ol>
      <p class="mt-6 max-w-[40em] break-keep leading-7 text-muted-foreground">
        {{ t("bbsHub.g5Beta") }}
        <a :href="`mailto:${GNUBOARD_CONTACT}`" class="font-semibold text-foreground underline underline-offset-4">{{ GNUBOARD_CONTACT }}</a>
      </p>
      <p class="mt-3"><a :href="GNUBOARD_GUIDE" class="font-semibold underline underline-offset-4">{{ t("bbsHub.g5Guide") }}</a></p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { GNUBOARD_CONTACT, GNUBOARD_STEPS } from "../data/gnuboard"
import { GNUBOARD_GUIDE } from "../links"
import CommandBlock from "./CommandBlock.vue"

const { t } = useI18n()
</script>
