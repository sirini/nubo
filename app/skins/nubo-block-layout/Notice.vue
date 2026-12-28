<template>
  <aside
    role="region"
    :aria-label="title"
    class="fixed inset-x-3 bottom-3 z-40 grid gap-1 sm:left-auto sm:right-5 sm:bottom-5 sm:w-[24rem]"
  >
    <!-- 짙은 면에 제목, 밝은 면에 내용을 쌓는다. -->
    <div class="flex items-start justify-between gap-3 rounded-lg bg-[var(--block-1)] py-3 pl-5 pr-3 text-[var(--block-1-on)]">
      <h2 class="break-keep py-0.5 font-[family-name:var(--font-display)] text-base font-semibold leading-6">{{ title }}</h2>
      <button type="button" class="rounded-md p-1.5 opacity-75 hover:opacity-100" :aria-label="closeLabel" @click="$emit('close')">
        <XIcon class="size-4" />
      </button>
    </div>
    <div class="rounded-lg border border-border bg-card p-5 text-card-foreground">
      <div class="break-keep text-sm leading-6"><slot></slot></div>
      <div v-if="$slots.actions" class="mt-4 flex gap-2 [&>*]:flex-1"><slot name="actions"></slot></div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { XIcon } from "lucide-vue-next"

defineOptions({ name: "NuboBlockNotice" })
defineProps<{ title: string; closeLabel: string }>()
defineEmits<{ close: [] }>()
</script>
