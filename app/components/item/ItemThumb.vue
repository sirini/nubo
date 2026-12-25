<template>
  <span class="flex shrink-0 items-center justify-center overflow-hidden rounded-md border border-border/70 bg-surface">
    <img
      v-if="image"
      :src="image"
      alt=""
      loading="lazy"
      referrerpolicy="no-referrer"
      class="size-full object-contain"
    />
    <PackageIcon v-else class="size-1/2 text-muted-foreground/50" />
  </span>
</template>

<script setup lang="ts">
import { PackageIcon } from "lucide-vue-next"

defineProps<{ image: string }>()
</script>
