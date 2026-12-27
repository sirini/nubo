<template>
  <section class="flex min-h-[calc(100dvh-57px)] items-center justify-center px-4 py-10 sm:py-14">
    <div class="bbs-screen bbs-auth w-full max-w-md border-2 border-(--bbs-screen-deep)">
      <p class="flex items-center justify-between gap-4 border-b border-(--bbs-line) px-5 py-2 text-xs text-muted-foreground sm:px-7">
        <span class="truncate">{{ config.public.title }}</span>
        <span class="shrink-0">{{ place }}</span>
      </p>

      <div class="px-5 pb-7 pt-6 sm:px-7">
        <header class="mb-6">
          <h1 class="bbs-pixel text-[22px] font-bold leading-snug sm:text-[33px]">{{ title }}</h1>
          <p v-if="description" class="mt-2 text-sm leading-6 text-muted-foreground">{{ description }}</p>
        </header>

        <slot></slot>
      </div>

      <p v-if="hint" class="border-t border-(--bbs-line) px-5 py-2 text-xs text-muted-foreground sm:px-7">{{ hint }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
// 접속 화면의 틀. 맨 윗줄은 어디에 와 있는지, 맨 아랫줄은 누를 키를 알려 준다.
defineProps<{ title: string; description?: string; place: string; hint?: string }>()

const config = useRuntimeConfig()
</script>

<style scoped>
/* 파란 화면 안에서는 칸을 밑줄 하나로 그리고, 커서가 놓인 칸만 노랑으로 가리킨다. */
.bbs-auth :deep(input:not([type="hidden"])) {
  border-radius: 0;
  border-width: 0 0 2px;
  border-color: var(--bbs-line);
  background: transparent;
  box-shadow: none;
  padding-left: 0.125rem;
  caret-color: var(--bbs-cursor);
}
.bbs-auth :deep(input:focus-visible) {
  border-color: var(--bbs-cursor);
  box-shadow: none;
}
.bbs-auth :deep(label) {
  color: var(--bbs-dim);
}
.bbs-auth :deep(.bg-card) {
  background: var(--background);
}
</style>
