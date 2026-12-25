<template>
  <aside class="rounded-xl border border-border/70 bg-surface/60 px-4 py-3 text-xs leading-5 text-muted-foreground">
    <p>{{ t("trade.noGuarantee", { site: String(config.public.title) }) }}</p>
    <p class="mt-1">{{ t("trade.safety") }}</p>
  </aside>
</template>

<script setup lang="ts">
const { t } = useI18n()
const config = useRuntimeConfig()
</script>
