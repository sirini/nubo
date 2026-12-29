<template>
  <BbsHome :menu-title="t('hub.communityTitle')">
    <template #intro>
      <section class="hub-hero" aria-labelledby="hub-title">
        <div class="mx-auto grid max-w-[84rem] items-center gap-x-14 gap-y-10 px-4 pb-8 pt-10 sm:px-6 sm:pb-10 sm:pt-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div class="lg:pb-24">
            <BbsBlockLogo :label="t('bbsHub.logoLabel')" class="h-auto w-[15rem] sm:w-[19rem]" />
            <h1 id="hub-title" class="bbs-pixel mt-8 break-keep text-[33px] font-bold leading-[1.35] sm:text-[44px]">{{ t("bbsHub.title") }}</h1>
            <p class="mt-5 max-w-[30em] break-keep text-lg leading-8">{{ t("bbsHub.lead") }}</p>
            <div class="mt-8 flex flex-wrap gap-4">
              <Button size="lg" class="h-12 px-6 text-base font-bold" as-child><NuxtLink to="/install">{{ t("hub.install") }}</NuxtLink></Button>
              <Button size="lg" variant="outline" class="h-12 px-6 text-base font-bold" as-child><a :href="REPOSITORY">{{ t("hub.github") }}</a></Button>
            </div>
            <p class="mt-6 text-sm text-muted-foreground">{{ t("bbsHub.facts") }}</p>
          </div>
          <PixelComputer><SpeedScreen v-model="versus" /></PixelComputer>
        </div>
      </section>

      <div class="border-y-2 border-foreground bg-card">
        <p class="mx-auto max-w-[84rem] break-keep px-4 py-4 text-sm leading-6 text-muted-foreground sm:px-6">
          {{ t(SPEED_RIVALS[versus]!.how) }}
          <a :href="SPEED_GUIDE" class="font-semibold text-foreground underline underline-offset-4">{{ t("bbsHub.speedGuide") }}</a>
        </p>
      </div>

      <div class="mx-auto max-w-[84rem] px-4 sm:px-6">
        <section class="pt-16 sm:pt-24" aria-labelledby="hub-demo">
          <h2 id="hub-demo" class="bbs-pixel break-keep text-[22px] font-bold leading-snug sm:text-[33px]">{{ t("bbsHub.demoTitle") }}</h2>
          <p class="mb-8 mt-3 max-w-[40em] break-keep text-lg leading-8 text-muted-foreground">{{ t("bbsHub.demoNote") }}</p>
          <SetupDemo />
        </section>

        <section class="py-16 sm:py-24" aria-labelledby="hub-sites">
          <h2 id="hub-sites" class="bbs-pixel break-keep text-[22px] font-bold leading-snug sm:text-[33px]">{{ t("bbsHub.sitesTitle") }}</h2>
          <p class="mb-8 mt-3 max-w-[40em] break-keep text-lg leading-8 text-muted-foreground">{{ t("bbsHub.sitesLead") }}</p>
          <HubSites />
        </section>

        <section class="pb-16 sm:pb-24" aria-labelledby="hub-features">
          <h2 id="hub-features" class="bbs-pixel mb-8 break-keep text-[22px] font-bold leading-snug sm:text-[33px]">{{ t("bbsHub.featuresTitle") }}</h2>
          <HubFeatures />
        </section>

        <section class="bbs-window mb-16 px-5 py-10 sm:mb-24 sm:px-12 sm:py-12" aria-labelledby="hub-gnuboard">
          <h2 id="hub-gnuboard" class="bbs-pixel break-keep text-[22px] font-bold leading-snug sm:text-[33px]">{{ t("bbsHub.g5HomeTitle") }}</h2>
          <p class="mt-4 max-w-[40em] break-keep text-lg leading-8 text-muted-foreground">{{ t("bbsHub.g5HomeBody") }}</p>
          <Button size="lg" variant="outline" class="mt-7 h-12 px-6 text-base font-bold" as-child><NuxtLink to="/install#gnuboard">{{ t("bbsHub.g5HomeAction") }}</NuxtLink></Button>
          <Button size="lg" variant="outline" class="ml-3 mt-7 h-12 px-6 text-base font-bold" as-child><NuxtLink to="/install#rhymix">{{ t("bbsHub.rxHomeAction") }}</NuxtLink></Button>
        </section>

        <section class="grid gap-x-16 gap-y-12 border-t-2 border-foreground py-16 sm:py-24 lg:grid-cols-2">
          <div aria-labelledby="hub-own">
            <h2 id="hub-own" class="bbs-pixel break-keep text-[22px] font-bold leading-snug sm:text-[33px]">{{ t("hub.ownTitle") }}</h2>
            <p class="mt-4 max-w-[34em] break-keep text-lg leading-8 text-muted-foreground">{{ t("hub.ownBody") }}</p>
            <dl class="mt-8 max-w-md border-t border-border">
              <div v-for="fact in facts" :key="fact.name" class="flex items-baseline justify-between gap-6 border-b border-border py-3">
                <dt class="text-muted-foreground">{{ t(fact.name) }}</dt>
                <dd class="bbs-pixel text-[22px] font-bold leading-none">{{ t(fact.value) }}</dd>
              </div>
            </dl>
          </div>
          <div aria-labelledby="hub-ai">
            <h2 id="hub-ai" class="bbs-pixel break-keep text-[22px] font-bold leading-snug sm:text-[33px]">{{ t("bbsHub.aiTitle") }}</h2>
            <p class="mt-4 max-w-[34em] break-keep text-lg leading-8 text-muted-foreground">{{ t("bbsHub.aiBody") }}</p>
            <ul class="mt-8 space-y-3 font-semibold">
              <li><a :href="AI_GUIDE" class="text-primary underline underline-offset-4">{{ t("bbsHub.aiGuide") }}</a></li>
              <li><a :href="SKIN_GUIDE" class="text-primary underline underline-offset-4">{{ t("bbsHub.skinGuide") }}</a></li>
            </ul>
          </div>
        </section>

        <section class="bbs-window mb-16 px-5 py-12 sm:mb-24 sm:px-12 sm:py-16" aria-labelledby="hub-start">
          <h2 id="hub-start" class="bbs-pixel break-keep text-[22px] font-bold leading-snug sm:text-[33px]">{{ t("hub.startTitle") }}</h2>
          <p class="mt-4 max-w-[40em] break-keep text-lg leading-8 text-muted-foreground">{{ t("hub.startBody") }}</p>
          <CommandBlock class="mt-7 max-w-3xl" :code="COMMAND" :label="t('hub.startTitle')" />
          <div class="mt-7 flex flex-wrap gap-4">
            <Button size="lg" class="h-12 px-6 text-base font-bold" as-child><NuxtLink to="/install">{{ t("hub.install") }}</NuxtLink></Button>
            <Button size="lg" variant="outline" class="h-12 px-6 text-base font-bold" as-child><a :href="REPOSITORY">{{ t("hub.github") }}</a></Button>
          </div>
        </section>
      </div>
    </template>
  </BbsHome>
</template>

<script setup lang="ts">
import type { MessageKey } from "~/locales"
import BbsHome from "../nubo-bbs-home/Home.vue"
import BbsBlockLogo from "./components/BbsBlockLogo.vue"
import CommandBlock from "./components/CommandBlock.vue"
import HubFeatures from "./components/HubFeatures.vue"
import HubSites from "./components/HubSites.vue"
import PixelComputer from "./components/PixelComputer.vue"
import SetupDemo from "./components/SetupDemo.vue"
import { SPEED_RIVALS } from "./data/speed"
import SpeedScreen from "./components/SpeedScreen.vue"
import { AI_GUIDE, REPOSITORY, SKIN_GUIDE, SPEED_GUIDE } from "./links"

defineOptions({ name: "NuboBbsHubHome" })

const COMMAND = `git clone ${REPOSITORY}.git && cd nubo && ./bin/nubo setup`
const facts: { name: MessageKey; value: MessageKey }[] = [
  { name: "hub.factLicense", value: "hub.factLicenseValue" },
  { name: "hub.factServer", value: "hub.factServerValue" },
  { name: "hub.factMemory", value: "hub.factMemoryValue" },
]
const { t } = useI18n()
const versus = ref(0)
</script>

<style scoped>
/* 컴퓨터는 점무늬 책상 위에 놓는다. 글은 무늬가 없는 벽 쪽에 온다. */
.hub-hero {
  background:
    linear-gradient(var(--background) 0 0) 0 0 / 100% calc(100% - 6.5rem) no-repeat,
    linear-gradient(var(--foreground) 0 0) 0 calc(100% - 6.5rem + 2px) / 100% 4px no-repeat,
    conic-gradient(var(--bbs-desk-dot) 25%, var(--bbs-desk) 0 50%, var(--bbs-desk-dot) 0 75%, var(--bbs-desk) 0) 0 100% / 4px 4px;
}
</style>
