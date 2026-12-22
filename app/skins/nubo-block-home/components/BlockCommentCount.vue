<template>
  <span
    v-if="count > 0"
    class="inline-flex shrink-0 items-center gap-1 text-sm font-bold tabular-nums"
    :aria-label="t('blockSkin.commentCount', { count })"
  >
    <MessageCircleIcon class="size-4" aria-hidden="true" /> {{ num(count) }}
  </span>
</template>

<script setup lang="ts">
import { MessageCircleIcon } from "lucide-vue-next"

defineProps<{ count: number }>()
const { t } = useI18n()
</script>
