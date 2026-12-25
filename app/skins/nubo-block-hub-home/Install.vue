<template>
  <div class="mx-auto max-w-3xl px-4 pb-24 pt-12 sm:px-6 sm:pt-20">
    <h1 class="hub-display text-balance break-keep text-4xl leading-tight sm:text-6xl">{{ t("hub.guideTitle") }}</h1>
    <p class="mt-5 break-keep text-lg leading-8 text-muted-foreground">{{ t("hub.guideLead") }}</p>

    <section class="mt-10 rounded-lg bg-card p-6 sm:p-8" aria-labelledby="install-need">
      <h2 id="install-need" class="text-lg font-semibold">{{ t("hub.needTitle") }}</h2>
      <dl class="mt-3 text-[15px] leading-7">
        <div v-for="need in needs" :key="need.name" class="grid gap-x-4 border-t border-border py-3 sm:grid-cols-[8rem_1fr]">
          <dt class="text-muted-foreground">{{ t(need.name) }}</dt><dd class="font-medium">{{ t(need.value) }}</dd>
        </div>
      </dl>
      <p class="mt-3 break-keep text-sm leading-6 text-muted-foreground">{{ t("hub.needHint") }}</p>
    </section>

    <ol class="mt-14 space-y-14">
      <li v-for="(step, index) in steps" :key="step.title" class="grid gap-4 sm:grid-cols-[3.5rem_1fr]">
        <span
          class="grid size-10 place-items-center rounded-md text-lg font-semibold tabular-nums"
          :style="{ background: `var(--block-${index === steps.length - 1 ? 4 : 1})`, color: `var(--block-${index === steps.length - 1 ? 4 : 1}-on)` }"
          aria-hidden="true"
        >{{ index + 1 }}</span>
        <div class="min-w-0">
          <h2 class="hub-display text-2xl leading-snug sm:text-3xl">{{ t(step.title) }}</h2>
          <p class="mb-4 mt-2 break-keep leading-7 text-muted-foreground">{{ t(step.body) }}</p>
          <CommandBlock v-for="code in step.codes" :key="code" class="mt-2" :code="code" :label="t(step.title)" />
        </div>
      </li>
    </ol>

    <section class="mt-20 rounded-lg bg-card p-6 text-center sm:p-12" aria-labelledby="install-next">
      <h2 id="install-next" class="hub-display text-balance break-keep text-2xl sm:text-4xl">{{ t("hub.nextTitle") }}</h2>
      <p class="mx-auto mt-4 max-w-[34em] text-balance break-keep leading-8 text-muted-foreground">{{ t("hub.nextBody") }}</p>
      <div class="mt-7 flex flex-wrap justify-center gap-3">
        <Button size="lg" class="h-12 px-7 text-base font-semibold" as-child><a :href="GUIDE">{{ t("hub.fullGuide") }}</a></Button>
        <Button size="lg" variant="outline" class="h-12 px-7 text-base font-semibold" as-child><a :href="`${REPOSITORY}/issues`">{{ t("hub.ask") }}</a></Button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import type { MessageKey } from "~/locales"
import CommandBlock from "./components/CommandBlock.vue"
import { GUIDE, REPOSITORY } from "./links"

defineOptions({ name: "NuboBlockHubInstall" })

const { t } = useI18n()
const config = useRuntimeConfig()
const needs: { name: MessageKey; value: MessageKey }[] = [
  { name: "hub.needServer", value: "hub.needServerValue" },
  { name: "hub.needMemory", value: "hub.needMemoryValue" },
  { name: "hub.needSoftware", value: "hub.needSoftwareValue" },
]
const steps: { title: MessageKey; body: MessageKey; codes: string[] }[] = [
  {
    title: "hub.stepDb", body: "hub.stepDbBody",
    codes: [
      `CREATE DATABASE nubo CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
CREATE USER 'nubo'@'localhost' IDENTIFIED BY '${t("hub.password")}';
GRANT ALL PRIVILEGES ON nubo.* TO 'nubo'@'localhost';`,
    ],
  },
  { title: "hub.stepSetup", body: "hub.stepSetupBody", codes: [`git clone ${REPOSITORY}.git\ncd nubo\n./bin/nubo setup`] },
  { title: "hub.stepBackend", body: "hub.stepBackendBody", codes: ["./bin/nubo download\nNUBO_ENV_FILE=.env.goapi ./bin/goapi install"] },
  { title: "hub.stepBuild", body: "hub.stepBuildBody", codes: ["npm ci\nnpm run build\n./bin/nubo doctor"] },
  { title: "hub.stepRun", body: "hub.stepRunBody", codes: ["NUBO_ENV_FILE=.env.goapi ./bin/goapi", "npm start"] },
  { title: "hub.stepDomain", body: "hub.stepDomainBody", codes: [] },
]
useSeoMeta({
  title: () => `${t("hub.guideTitle")} | ${config.public.title}`,
  description: () => t("hub.guideLead"),
  ogTitle: () => t("hub.guideTitle"),
  ogDescription: () => t("hub.guideLead"),
})
</script>

<style scoped>
.hub-display {
  font-family: var(--font-display, inherit);
  font-weight: 600;
  letter-spacing: -0.03em;
}
</style>
