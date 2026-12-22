<template>
  <span
    v-if="count > 0"
    class="inline-flex shrink-0 items-center gap-1.5 text-sm tabular-nums"
    :aria-label="t('exhibitSkin.likes', { count })"
  >
    <!-- 전시장에서 작품 옆에 붙이는 빨간 스티커 -->
    <span class="size-2.5 rounded-full" style="background: var(--dot, currentColor)" aria-hidden="true"></span>
    <span aria-hidden="true">{{ num(count) }}</span>
  </span>
</template>

<script setup lang="ts">
defineProps<{ count: number }>()
const { t } = useI18n()
</script>
