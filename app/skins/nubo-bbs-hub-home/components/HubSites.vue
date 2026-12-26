<template>
  <div class="grid gap-x-10 gap-y-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
    <div role="tablist" :aria-label="t('bbsHub.sitesTitle')" class="flex gap-2 overflow-x-auto lg:flex-col lg:gap-0 lg:overflow-visible lg:border-t-2 lg:border-foreground">
      <button
        v-for="(site, index) in SITES"
        :id="`site-tab-${site.key}`"
        :key="site.key"
        type="button"
        role="tab"
        :aria-selected="picked === index"
        :aria-controls="`site-panel-${site.key}`"
        :tabindex="picked === index ? 0 : -1"
        class="shrink-0 border border-border px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:border-0 lg:border-b"
        :class="picked === index ? 'bg-accent text-accent-foreground' : 'hover:bg-accent/50'"
        @click="picked = index"
        @keydown.down.prevent="move(1)"
        @keydown.right.prevent="move(1)"
        @keydown.up.prevent="move(-1)"
        @keydown.left.prevent="move(-1)"
      >
        <span class="bbs-pixel block text-[22px] font-bold leading-snug">{{ site.name }}</span>
        <span class="block text-sm">{{ t(site.kind) }}</span>
      </button>
    </div>

    <div :id="`site-panel-${current.key}`" role="tabpanel" :aria-labelledby="`site-tab-${current.key}`" class="min-w-0">
      <a :href="current.url" class="block border-2 border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
        <img :key="current.key" :src="current.image" :alt="t('bbsHub.siteShot', { name: current.name })" width="1280" height="800" loading="lazy" class="block aspect-[16/10] w-full bg-media object-cover object-top" />
      </a>
      <div class="mt-4 flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
        <p class="max-w-[44em] break-keep leading-7">{{ t(current.body) }}</p>
        <a :href="current.url" class="shrink-0 font-semibold text-primary underline underline-offset-4">{{ t("bbsHub.siteOpen", { name: current.host }) }}</a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MessageKey } from "~/locales"
import keebShot from "../assets/site-keeb.jpg"
import nuboShot from "../assets/site-nubo.jpg"
import senstaShot from "../assets/site-sensta.jpg"

type Site = { key: string; name: string; host: string; url: string; image: string; kind: MessageKey; body: MessageKey }
const SITES: Site[] = [
  { key: "sensta", name: "SENSTA", host: "sensta.me", url: "https://sensta.me", image: senstaShot, kind: "bbsHub.siteSenstaKind", body: "bbsHub.siteSenstaBody" },
  { key: "keeb", name: "KEEB", host: "keeb.kr", url: "https://keeb.kr", image: keebShot, kind: "bbsHub.siteKeebKind", body: "bbsHub.siteKeebBody" },
  { key: "nubo", name: "NUBO", host: "nubohub.org", url: "https://nubohub.org", image: nuboShot, kind: "bbsHub.siteNuboKind", body: "bbsHub.siteNuboBody" },
]

const { t } = useI18n()
const picked = ref(0)
const current = computed(() => SITES[picked.value]!)
const move = (step: number) => {
  picked.value = (picked.value + step + SITES.length) % SITES.length
  nextTick(() => document.getElementById(`site-tab-${current.value.key}`)?.focus())
}
</script>
