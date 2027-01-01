<template>
  <!-- 글쓰기, 댓글 입력란, 관리 화면에 모두 같은 내용을 보여 준다. -->
  <details v-if="brief" class="mb-3 text-xs leading-6 text-muted-foreground">
    <summary class="cursor-pointer">
      <VenetianMaskIcon class="mr-1.5 inline size-3.5 align-[-2px]" aria-hidden="true" />{{ t("anonymous.brief") }}
      <span class="underline underline-offset-4">{{ t("anonymous.more") }}</span>
    </summary>
    <ul class="mt-2 list-disc space-y-1 pl-5">
      <li v-for="key in NOTES" :key="key">{{ t(key) }}</li>
    </ul>
  </details>
  <div v-else class="rounded-lg border border-border/70 bg-muted/40 px-4 py-3 text-sm leading-6 text-muted-foreground">
    <p class="font-medium text-foreground">
      <VenetianMaskIcon class="mr-1.5 inline size-4 align-[-3px]" aria-hidden="true" />{{ t("anonymous.title") }}
    </p>
    <ul class="mt-2 list-disc space-y-1 pl-5">
      <li v-for="key in NOTES" :key="key">{{ t(key) }}</li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { VenetianMaskIcon } from "lucide-vue-next"
import type { MessageKey } from "~/locales"

const NOTES: MessageKey[] = ["anonymous.unknown", "anonymous.stripped", "anonymous.browser", "anonymous.numbers", "anonymous.traces", "anonymous.noAlert"]
// brief: 한 줄만 보이고 누르면 펼친다.
defineProps<{ brief?: boolean }>()
const { t } = useI18n()
</script>
