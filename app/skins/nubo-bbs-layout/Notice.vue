<template>
  <aside role="region" :aria-label="title" class="bbs-window fixed inset-x-3 bottom-4 z-40 sm:left-auto sm:right-6 sm:bottom-6 sm:w-[23rem]">
    <div class="bbs-titlebar">
      <h2 class="bbs-pixel break-keep text-[11px] font-bold leading-5">{{ title }}</h2>
      <button
        type="button"
        class="order-last grid size-6 shrink-0 place-items-center border-2 border-foreground bg-card hover:bg-foreground hover:text-background"
        :aria-label="closeLabel"
        @click="$emit('close')"
      >
        <!-- 창을 닫는 네모 단추: 11칸 픽셀로 그린 가위표 -->
        <svg viewBox="0 0 7 7" class="size-3.5" shape-rendering="crispEdges" aria-hidden="true">
          <path fill="currentColor" d="M0 0h1v1H0zM1 1h1v1H1zM2 2h1v1H2zM3 3h1v1H3zM4 4h1v1H4zM5 5h1v1H5zM6 6h1v1H6zM6 0h1v1H6zM5 1h1v1H5zM4 2h1v1H4zM2 4h1v1H2zM1 5h1v1H1zM0 6h1v1H0z" />
        </svg>
      </button>
    </div>
    <div class="break-keep p-4 text-sm leading-6"><slot></slot></div>
    <div v-if="$slots.actions" class="flex justify-end gap-3 px-4 pb-4"><slot name="actions"></slot></div>
  </aside>
</template>

<script setup lang="ts">
// 흑백 픽셀 화면에 뜨는 알림 창
defineOptions({ name: "NuboBbsNotice" })
defineProps<{ title: string; closeLabel: string }>()
defineEmits<{ close: [] }>()
</script>
