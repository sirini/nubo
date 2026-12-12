<template>
  <TooltipProvider v-if="src">
    <Tooltip :delay-duration="150">
      <TooltipTrigger as-child>
        <span class="min-w-0 flex-1 cursor-zoom-in rounded-sm" tabindex="0">
          <slot></slot>
        </span>
      </TooltipTrigger>
      <TooltipContent
        side="top"
        class="max-w-[min(22rem,calc(100vw-2rem))] border border-border bg-popover p-1 shadow-xl"
      >
        <img
          :src="src"
          :alt="t('gallery.previewAlt', { name })"
          class="max-h-[min(20rem,50dvh)] max-w-full rounded-sm object-contain"
        />
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
  <span v-else class="min-w-0 flex-1">
    <slot></slot>
  </span>
</template>

<script setup lang="ts">
defineProps<{ name: string; src: string }>()
const { t } = useI18n()
</script>
