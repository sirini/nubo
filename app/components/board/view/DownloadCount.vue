<template>
  <span v-if="count" class="shrink-0 font-normal text-muted-foreground tabular-nums">{{ t("board.downloadCount", { count: num(count) }) }}</span>
</template>

<script setup lang="ts">
defineProps<{ count?: number }>()
const { t } = useI18n()
</script>
