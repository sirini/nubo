<template>
  <aside
    role="region"
    :aria-label="title"
    class="fixed inset-x-3 bottom-3 z-40 bg-[var(--placard)] p-5 text-[var(--placard-foreground)] shadow-[0_2px_3px_rgb(0_0_0/0.25)] sm:left-auto sm:right-8 sm:bottom-8 sm:w-[22rem]"
  >
    <!-- 작품 옆 벽에 붙인 설명 카드 -->
    <div class="flex items-start justify-between gap-3">
      <h2 class="break-keep font-[family-name:var(--font-display)] text-lg font-medium leading-7 tracking-[-0.02em]">{{ title }}</h2>
      <button type="button" class="-mr-2 -mt-1 p-2 text-[var(--placard-muted)] hover:text-[var(--placard-foreground)]" :aria-label="closeLabel" @click="$emit('close')">
        <XIcon class="size-4" stroke-width="1.5" />
      </button>
    </div>
    <div class="mt-2 break-keep text-sm leading-6 text-[var(--placard-muted)]"><slot></slot></div>
    <div v-if="$slots.actions" class="mt-4 flex gap-2"><slot name="actions"></slot></div>
  </aside>
</template>

<script setup lang="ts">
import { XIcon } from "lucide-vue-next"

defineOptions({ name: "NuboExhibitNotice" })
defineProps<{ title: string; closeLabel: string }>()
defineEmits<{ close: [] }>()
</script>
