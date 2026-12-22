<template>
  <div class="min-w-0">
    <h2
      :id="id"
      class="text-3xl leading-tight sm:text-4xl"
      style="font-family: var(--font-display, inherit)"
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
