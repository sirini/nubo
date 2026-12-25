<template>
  <section
    v-if="deal.previewTitle || deal.previewDescription || deal.officialUrl"
    class="mt-6 rounded-xl border border-border/80 bg-surface/60 p-5"
  >
    <h2 class="text-sm font-semibold text-foreground">{{ t(source ? "deal.introTitle" : "deal.introTitlePlain") }}</h2>
    <p v-if="deal.previewTitle" class="mt-2 break-keep text-sm font-medium">{{ recoverChars(deal.previewTitle) }}</p>
    <p v-if="deal.previewDescription" class="mt-1 whitespace-pre-line text-sm leading-6 text-muted-foreground">
      {{ recoverChars(deal.previewDescription) }}
    </p>
    <p v-if="source" class="mt-3 text-xs text-muted-foreground">
      {{ t("deal.source") }}
      <a :href="source" target="_blank" rel="nofollow noopener" class="underline underline-offset-2 hover:text-foreground">{{ linkHost(source) }}</a>
    </p>
  </section>
</template>

<script setup lang="ts">
import type { DealInfo } from "~/types/deal"
import { linkHost } from "~/utils/deal"

const props = defineProps<{ deal: DealInfo }>()
const { t } = useI18n()
const source = computed(() => props.deal.officialUrl)
</script>
