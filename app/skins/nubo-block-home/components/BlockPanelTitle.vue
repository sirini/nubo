<template>
  <div class="min-w-0">
    <h2
      :id="id"
      class="text-2xl leading-tight tracking-[-0.02em] sm:text-3xl"
      style="font-family: var(--font-display, inherit); font-weight: 600"
    >
      {{ recoverChars(config.name) }}
    </h2>
    <p v-if="config.info" class="mt-1.5 text-sm leading-5">{{ recoverChars(config.info) }}</p>
  </div>
</template>

<script setup lang="ts">
import type { BoardConfig } from "~/types/board"

defineProps<{ id: string; config: BoardConfig }>()
</script>
