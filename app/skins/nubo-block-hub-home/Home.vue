<template>
  <BlockHome :feed="false">
    <template #intro>
      <section class="pb-16 pt-10 sm:pb-24 sm:pt-14" aria-labelledby="hub-title">
        <div class="mx-auto max-w-4xl text-center">
          <h1 id="hub-title" class="hub-display text-balance break-keep text-[clamp(2.5rem,6.4vw,5rem)] leading-[1.12]">{{ t("hub.title") }}</h1>
          <p class="mx-auto mt-6 max-w-[34em] text-pretty break-keep text-lg leading-8 text-muted-foreground sm:text-xl sm:leading-9">{{ t("hub.lead") }}</p>
          <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" class="h-12 px-7 text-base font-semibold" as-child><NuxtLink to="/install">{{ t("hub.install") }}</NuxtLink></Button>
            <Button size="lg" variant="outline" class="h-12 bg-card px-7 text-base font-semibold" as-child><a :href="REPOSITORY">{{ t("hub.github") }}</a></Button>
          </div>
          <a href="#hub-community" class="mt-5 inline-block text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">{{ t("hub.browse") }}</a>
        </div>
        <BlockStack class="mt-9 sm:mt-10" />
      </section>

      <section class="grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-12" aria-labelledby="hub-return">
        <div class="lg:col-span-5">
          <h2 id="hub-return" class="hub-display text-balance break-keep text-3xl leading-tight sm:text-5xl">{{ t("hub.returnTitle") }}</h2>
          <p class="mt-5 max-w-[32em] break-keep text-base leading-8 text-muted-foreground sm:text-lg">{{ t("hub.returnBody") }}</p>
        </div>
        <figure class="lg:col-span-6 lg:col-start-7">
          <div class="flex items-end gap-1.5" aria-hidden="true">
            <div
              v-for="day in 7"
              :key="day"
              class="grid flex-1 place-items-center rounded-md text-sm font-semibold tabular-nums sm:text-lg"
              :style="{ height: `${3 + day * 1.6}rem`, background: `var(--block-${day === 7 ? 4 : day > 4 ? 1 : 2})`, color: `var(--block-${day === 7 ? 4 : day > 4 ? 1 : 2}-on)` }"
            >{{ day === 7 ? "+20" : day }}</div>
          </div>
          <figcaption class="mt-4 text-sm text-muted-foreground">{{ t("hub.returnCaption") }}</figcaption>
        </figure>
      </section>

      <section class="grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-12" aria-labelledby="hub-item">
        <figure class="order-last lg:order-none lg:col-span-6">
          <div class="rounded-lg bg-card p-6 sm:p-9">
            <p class="hub-display text-2xl sm:text-3xl">{{ t("hub.itemSample") }}</p>
            <dl class="mt-6 text-base">
              <div v-for="row in itemRows" :key="row.name" class="flex items-baseline justify-between gap-4 border-t border-border py-4">
                <dt class="text-muted-foreground">{{ t(row.name) }}</dt>
                <dd class="text-right text-lg font-semibold tabular-nums">{{ t(row.value) }}</dd>
              </div>
            </dl>
          </div>
          <figcaption class="mt-4 text-sm text-muted-foreground">{{ t("hub.itemCaption") }}</figcaption>
        </figure>
        <div class="lg:col-span-5 lg:col-start-8">
          <h2 id="hub-item" class="hub-display text-balance break-keep text-3xl leading-tight sm:text-5xl">{{ t("hub.itemTitle") }}</h2>
          <p class="mt-5 max-w-[32em] break-keep text-base leading-8 text-muted-foreground sm:text-lg">{{ t("hub.itemBody") }}</p>
        </div>
      </section>

      <section class="my-10 rounded-lg bg-(--block-1) px-6 py-14 text-(--block-1-on) sm:px-12 sm:py-20" aria-labelledby="hub-own">
        <h2 id="hub-own" class="hub-display max-w-[16em] text-balance break-keep text-3xl leading-tight sm:text-5xl">{{ t("hub.ownTitle") }}</h2>
        <p class="mt-5 max-w-[36em] break-keep text-base leading-8 opacity-80 sm:text-lg">{{ t("hub.ownBody") }}</p>
        <dl class="mt-12 grid gap-8 sm:grid-cols-3">
          <div v-for="fact in facts" :key="fact.name">
            <dd class="hub-display text-3xl sm:text-4xl">{{ t(fact.value) }}</dd>
            <dt class="mt-2 text-sm opacity-75">{{ t(fact.name) }}</dt>
          </div>
        </dl>
      </section>

      <section class="py-14 sm:py-20" aria-labelledby="hub-more">
        <h2 id="hub-more" class="hub-display text-2xl sm:text-3xl">{{ t("hub.moreTitle") }}</h2>
        <dl class="mt-8 grid gap-x-12 gap-y-9 md:grid-cols-2">
          <div v-for="item in more" :key="item.name">
            <dt class="text-lg font-semibold">{{ t(item.name) }}</dt>
            <dd class="mt-1.5 max-w-[38em] break-keep leading-7 text-muted-foreground">{{ t(item.body) }}</dd>
          </div>
        </dl>
      </section>

      <section class="mb-20 rounded-lg bg-card px-6 py-14 text-center sm:px-12 sm:py-20" aria-labelledby="hub-start">
        <h2 id="hub-start" class="hub-display text-balance break-keep text-3xl leading-tight sm:text-5xl">{{ t("hub.startTitle") }}</h2>
        <p class="mx-auto mt-5 max-w-[34em] text-balance break-keep text-base leading-8 text-muted-foreground sm:text-lg">{{ t("hub.startBody") }}</p>
        <CommandBlock class="mx-auto mt-8 max-w-2xl" :code="COMMAND" :label="t('hub.startTitle')" />
        <div class="mt-8 flex flex-wrap justify-center gap-3">
          <Button size="lg" class="h-12 px-7 text-base font-semibold" as-child><NuxtLink to="/install">{{ t("hub.install") }}</NuxtLink></Button>
          <Button size="lg" variant="outline" class="h-12 px-7 text-base font-semibold" as-child><a :href="REPOSITORY">{{ t("hub.github") }}</a></Button>
        </div>
      </section>

      <h2 id="hub-community" class="hub-display mb-5 scroll-mt-24 text-2xl sm:text-3xl">{{ t("hub.communityTitle") }}</h2>
    </template>
  </BlockHome>
</template>

<script setup lang="ts">
import type { MessageKey } from "~/locales"
import BlockHome from "../nubo-block-home/Home.vue"
import BlockStack from "./components/BlockStack.vue"
import CommandBlock from "./components/CommandBlock.vue"
import { REPOSITORY } from "./links"

defineOptions({ name: "NuboBlockHubHome" })

const COMMAND = `git clone ${REPOSITORY}.git && cd nubo && ./bin/nubo setup`
type Row = { name: MessageKey; value: MessageKey }
const itemRows: Row[] = [
  { name: "hub.itemTalk", value: "hub.itemTalkValue" },
  { name: "hub.itemTrade", value: "hub.itemTradeValue" },
  { name: "hub.itemDeal", value: "hub.itemDealValue" },
]
const facts: Row[] = [
  { name: "hub.factLicense", value: "hub.factLicenseValue" },
  { name: "hub.factServer", value: "hub.factServerValue" },
  { name: "hub.factMemory", value: "hub.factMemoryValue" },
]
const more: { name: MessageKey; body: MessageKey }[] = [
  { name: "hub.moreAi", body: "hub.moreAiBody" },
  { name: "hub.moreSafe", body: "hub.moreSafeBody" },
  { name: "hub.moreSkin", body: "hub.moreSkinBody" },
  { name: "hub.morePhoto", body: "hub.morePhotoBody" },
]
const { t } = useI18n()
</script>

<style scoped>
.hub-display {
  font-family: var(--font-display, inherit);
  font-weight: 600;
  letter-spacing: -0.03em;
}
</style>
