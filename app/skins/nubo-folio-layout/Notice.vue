<template>
  <aside
    role="region"
    :aria-label="title"
    class="fixed inset-x-0 bottom-0 z-40 border-t border-foreground bg-card px-5 py-5 text-card-foreground sm:left-auto sm:right-8 sm:bottom-8 sm:w-[24rem] sm:border sm:border-border sm:px-7 sm:py-6 sm:shadow-[0_1px_0_rgb(0_0_0/0.06),0_18px_40px_-24px_rgb(0_0_0/0.45)]"
  >
    <!-- 사진집 사이에 끼운 안내장. 붉은 점은 이 테마에서 "지금"을 가리킨다. -->
    <div class="flex items-start gap-3">
      <span class="mt-2.5 size-1.5 shrink-0 rounded-full bg-[var(--dot)]" aria-hidden="true"></span>
      <h2 class="folio-serif min-w-0 flex-1 break-keep text-lg leading-7">{{ title }}</h2>
      <button type="button" class="-mr-2 p-2 text-muted-foreground hover:text-foreground" :aria-label="closeLabel" @click="$emit('close')">
        <XIcon class="size-4" stroke-width="1.5" />
      </button>
    </div>
    <div class="mt-2 break-keep pl-[1.125rem] text-sm leading-7 text-muted-foreground"><slot></slot></div>
    <div v-if="$slots.actions" class="mt-4 flex gap-2 pl-[1.125rem]"><slot name="actions"></slot></div>
  </aside>
</template>

<script setup lang="ts">
import { XIcon } from "lucide-vue-next"

defineOptions({ name: "NuboFolioNotice" })
defineProps<{ title: string; closeLabel: string }>()
defineEmits<{ close: [] }>()
</script>
