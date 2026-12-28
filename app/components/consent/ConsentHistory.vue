<template>
  <ul class="divide-y divide-border/70 text-xs leading-5">
    <li v-for="(item, index) in items" :key="index" class="py-2">
      <p class="flex flex-wrap justify-between gap-x-3">
        <span class="font-medium">{{ label(item) }}</span>
        <time class="tabular-nums text-muted-foreground" :datetime="new Date(item.created).toISOString()">{{ format(item.created) }}</time>
      </p>
      <p class="text-muted-foreground">
        {{ t(`consent.source.${item.source}`) }}<template v-if="item.version">, {{ t("consent.documentDate", { date: item.version }) }}</template>
      </p>
      <p v-if="item.wording" class="text-muted-foreground">{{ item.wording }}</p>
    </li>
  </ul>
</template>

<script setup lang="ts">
import type { ConsentRecord } from "~/types/consent"

defineProps<{ items: ConsentRecord[] }>()
const { t, locale } = useI18n()
const label = (item: ConsentRecord) =>
  item.kind === "newsletter" ? t(item.granted ? "consent.kind.newsletterOn" : "consent.kind.newsletterOff") : t(`consent.kind.${item.kind}`)
const format = (time: number) =>
  new Intl.DateTimeFormat(locale.value, { dateStyle: "medium", timeStyle: "short" }).format(new Date(time))
</script>
