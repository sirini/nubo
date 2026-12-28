<template>
  <section class="bbs-desk flex min-h-[calc(100dvh-57px)] items-center justify-center px-4 py-10 sm:py-14">
    <div class="bbs-window bbs-auth w-full max-w-md">
      <p class="bbs-titlebar"><span class="bbs-pixel truncate text-[11px] font-bold">{{ siteName }} ({{ place }})</span></p>

      <div class="px-5 pb-7 pt-6 sm:px-7">
        <header class="mb-6 flex items-start gap-4">
          <PixelIcon name="computer" class="size-12!" />
          <div class="min-w-0">
            <h1 class="bbs-pixel text-[22px] font-bold leading-snug">{{ title }}</h1>
            <p v-if="description" class="mt-1 text-sm leading-6 text-muted-foreground">{{ description }}</p>
          </div>
        </header>

        <slot></slot>
      </div>

      <p v-if="hint" class="border-t-2 border-foreground px-5 py-2 text-xs text-muted-foreground sm:px-7">{{ hint }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import PixelIcon from "~/components/pixel/PixelIcon.vue"

// 접속 창의 틀. 제목줄은 어디에 와 있는지, 맨 아랫줄은 누를 키를 알려 준다.
defineProps<{ title: string; description?: string; place: string; hint?: string }>()

const config = useRuntimeConfig()
const siteName = computed(() => String(config.public.title || "NUBO").split("|")[0]?.trim() || "NUBO")
</script>

<style scoped>
/* 입력 칸은 먹색 테두리로 그리고, 커서가 놓인 칸은 테두리를 두껍게 한다. */
.bbs-auth :deep(input:not([type="hidden"])) {
  border-width: 2px;
  border-color: var(--input);
  background: var(--background);
  box-shadow: none;
}
.bbs-auth :deep(input:focus-visible) {
  border-color: var(--foreground);
  box-shadow: 0 0 0 2px var(--foreground);
}
</style>
