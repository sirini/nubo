<template>
  <aside
    role="region"
    :aria-label="title"
    class="fixed inset-x-3 bottom-3 z-40 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-lg sm:left-auto sm:right-5 sm:bottom-5 sm:w-[23rem]"
  >
    <div class="flex items-start justify-between gap-3">
      <h2 class="break-keep text-base font-semibold leading-6">{{ title }}</h2>
      <button type="button" class="-mr-1.5 -mt-1.5 rounded-md p-1.5 text-muted-foreground hover:text-foreground" :aria-label="closeLabel" @click="$emit('close')">
        <XIcon class="size-4" />
      </button>
    </div>
    <div class="mt-2 break-keep text-sm leading-6 text-muted-foreground"><slot></slot></div>
    <div v-if="$slots.actions" class="mt-4 flex justify-end gap-2"><slot name="actions"></slot></div>
  </aside>
</template>

<script setup lang="ts">
import { XIcon } from "lucide-vue-next"

// 약관 변경과 소식 받기 안내의 틀. 무엇을 알릴지는 SiteNotice가 정하고 스킨은 모양만 그린다.
defineOptions({ name: "NuboMinimalNotice" })
defineProps<{ title: string; closeLabel: string }>()
defineEmits<{ close: [] }>()
</script>
