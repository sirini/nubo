<template>
  <section
    v-if="description"
    class="rounded-xl border border-border/70 bg-muted/35 p-4"
    :aria-label="label"
  >
    <h2 class="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
      <component :is="written ? CaptionsIcon : SparklesIcon" class="size-3.5" /> {{ label }}
    </h2>
    <p class="mt-3 text-sm leading-6 text-foreground/85">
      {{ recoverChars(description) }}
    </p>
  </section>
</template>

<script setup lang="ts">
import { CaptionsIcon, SparklesIcon } from "lucide-vue-next"

const props = defineProps<{ description: string; written?: boolean }>()
const { t } = useI18n()
const label = computed(() => t(props.written ? "photo.captionWritten" : "photo.captionAi"))
</script>
