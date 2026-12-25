<template>
  <ul v-if="notices.length" class="mb-6 divide-y divide-border/60 rounded-xl border border-border/80 bg-card">
    <li v-for="notice in notices" :key="notice.uid">
      <NuxtLink
        :to="`/board/${config.id}/${notice.uid}`"
        class="flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-accent/50"
      >
        <span class="shrink-0 rounded bg-foreground/10 px-1.5 py-0.5 text-[11px] font-medium">{{ t("board.notice") }}</span>
        <span class="truncate font-medium">{{ recoverChars(notice.title) }}</span>
      </NuxtLink>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { useNuboListContext } from "~/providers/contexts/list"

const { t } = useI18n()
const { config, notices } = useNuboListContext()
</script>
