<template>
  <span class="flex shrink-0">
    <Button type="button" size="icon" variant="ghost" class="size-8" :aria-label="`${name} 위로`" :disabled="index === 0" @click="emit('move', -1)"><ArrowUpIcon class="size-4" /></Button>
    <Button type="button" size="icon" variant="ghost" class="size-8" :aria-label="`${name} 아래로`" :disabled="index === count - 1" @click="emit('move', 1)"><ArrowDownIcon class="size-4" /></Button>
  </span>
</template>

<script setup lang="ts">
import { ArrowDownIcon, ArrowUpIcon } from "lucide-vue-next"

defineProps<{ name: string; index: number; count: number }>()
const emit = defineEmits<{ move: [step: -1 | 1] }>()
</script>
