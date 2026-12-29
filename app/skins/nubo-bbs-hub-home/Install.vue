<template>
  <div>
    <header class="bbs-desk border-b-2 border-foreground">
      <div class="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div class="bbs-window px-5 py-6 sm:px-8 sm:py-8">
          <h1 class="bbs-pixel break-keep text-[33px] font-bold leading-snug sm:text-[44px]">{{ t("hub.guideTitle") }}</h1>
          <p class="mt-4 max-w-[38em] break-keep text-lg leading-8">{{ t("bbsHub.guideLead") }}</p>
        </div>
      </div>
    </header>

    <div class="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
      <InstallSimulator class="mt-8" :steps="steps" :notes="notes" />

      <section id="install-real" class="mt-20 scroll-mt-20" aria-labelledby="install-real-title">
        <div class="max-w-3xl">
          <h2 id="install-real-title" class="bbs-pixel break-keep text-[22px] font-bold leading-snug sm:text-[33px]">{{ t("bbsHub.realTitle") }}</h2>
          <p class="mt-3 break-keep leading-7 text-muted-foreground">{{ t("bbsHub.realLead") }}</p>

          <div class="bbs-window mt-8 p-6 sm:p-8">
            <h3 class="bbs-pixel text-[22px] font-bold leading-snug">{{ t("hub.needTitle") }}</h3>
            <dl class="mt-3 text-[15px] leading-7">
              <div v-for="need in needs" :key="need.name" class="grid gap-x-4 border-t border-border py-3 sm:grid-cols-[8rem_1fr]">
                <dt class="text-muted-foreground">{{ t(need.name) }}</dt><dd class="font-medium">{{ t(need.value) }}</dd>
              </div>
            </dl>
            <p class="mt-3 break-keep text-sm leading-6 text-muted-foreground">{{ t("hub.needHint") }}</p>
          </div>

          <ol class="mt-12 space-y-12">
            <li v-for="(step, index) in steps" :key="step.id" class="grid gap-x-5 gap-y-3 sm:grid-cols-[3.5rem_1fr]">
              <span class="bbs-pixel text-[33px] font-bold leading-none text-primary" aria-hidden="true">{{ index + 1 }}.</span>
              <div class="min-w-0">
                <h3 class="bbs-pixel break-keep text-[22px] font-bold leading-snug">{{ notes.steps[step.id].title }}</h3>
                <p class="mb-4 mt-2 break-keep leading-7 text-muted-foreground">{{ notes.steps[step.id].does }}</p>
                <template v-for="(code, order) in step.commands" :key="code">
                  <CommandBlock class="mt-2" :code="code" :label="notes.steps[step.id].title" />
                  <!-- 편집기를 연 다음에 넣을 내용 -->
                  <CommandBlock v-if="step.id === 'domain' && order === 0" class="mt-2" :code="nginxConfig()" :label="t('bbsHub.realConfig')" />
                </template>
              </div>
            </li>
          </ol>

          <BunOption id="bun" class="mt-16 scroll-mt-20" />
          <ImportOption v-for="guide in IMPORT_GUIDES" :id="guide.key" :key="guide.key" :guide="guide" class="mt-12 scroll-mt-20" />

          <div class="bbs-window mt-12 p-6 sm:p-10">
            <h2 class="bbs-pixel break-keep text-[22px] font-bold leading-snug">{{ t("hub.nextTitle") }}</h2>
            <p class="mt-4 max-w-[36em] break-keep leading-8 text-muted-foreground">{{ t("hub.nextBody") }}</p>
            <div class="mt-7 flex flex-wrap gap-4">
              <Button size="lg" class="h-12 px-6 text-base font-bold" as-child><a :href="GUIDE">{{ t("hub.fullGuide") }}</a></Button>
              <Button size="lg" variant="outline" class="h-12 px-6 text-base font-bold" as-child><a :href="`${REPOSITORY}/issues`">{{ t("hub.ask") }}</a></Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MessageKey } from "~/locales"
import BunOption from "./components/BunOption.vue"
import ImportOption from "./components/ImportOption.vue"
import CommandBlock from "./components/CommandBlock.vue"
import InstallSimulator from "./components/InstallSimulator.vue"
import { IMPORT_GUIDES } from "./data/importGuides"
import { installNotes } from "./data/installNotes"
import { buildInstallScript, nginxConfig } from "./data/installScript"
import { GUIDE, REPOSITORY } from "./links"

defineOptions({ name: "NuboBbsHubInstall" })

const { t, locale } = useI18n()
const config = useRuntimeConfig()
const needs: { name: MessageKey; value: MessageKey }[] = [
  { name: "hub.needServer", value: "hub.needServerValue" },
  { name: "hub.needMemory", value: "hub.needMemoryValue" },
  { name: "hub.needSoftware", value: "hub.needSoftwareValue" },
]

// 연습 화면과 아래의 명령 모음이 같은 대본을 쓴다.
const notes = computed(() => installNotes(locale.value))
const steps = computed(() => buildInstallScript(String(config.public.version || "2"), notes.value.script))

useSeoMeta({
  title: () => `${t("hub.guideTitle")} | ${config.public.title}`,
  description: () => t("bbsHub.guideLead"),
  ogTitle: () => t("hub.guideTitle"),
  ogDescription: () => t("bbsHub.guideLead"),
})
</script>
