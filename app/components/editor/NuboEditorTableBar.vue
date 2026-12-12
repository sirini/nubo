<template>
  <div
    class="flex flex-wrap items-center gap-1 border-t border-border/60 bg-surface/80 px-2.5 py-1.5 text-xs"
    role="toolbar"
    aria-label="표 편집 도구"
  >
    <span class="mr-1 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
      <Table2Icon class="size-3.5" /> 표 편집
    </span>

    <div class="flex items-center gap-0.5">
      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="h-7 cursor-pointer gap-1 px-2 text-xs"
        title="위에 행 추가"
        aria-label="위에 행 추가"
        @mousedown.prevent
        @click="run(() => editor.chain().focus(undefined, { scrollIntoView: false }).addRowBefore().run())"
      >
        <ArrowUpFromLineIcon class="size-3.5" />
        <span class="hidden sm:inline">위 행+</span>
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="h-7 cursor-pointer gap-1 px-2 text-xs"
        title="아래에 행 추가"
        aria-label="아래에 행 추가"
        @mousedown.prevent
        @click="run(() => editor.chain().focus(undefined, { scrollIntoView: false }).addRowAfter().run())"
      >
        <ArrowDownFromLineIcon class="size-3.5" />
        <span class="hidden sm:inline">아래 행+</span>
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="h-7 cursor-pointer gap-1 px-2 text-xs text-muted-foreground hover:text-destructive"
        title="현재 행 삭제"
        aria-label="현재 행 삭제"
        @mousedown.prevent
        @click="run(() => editor.chain().focus(undefined, { scrollIntoView: false }).deleteRow().run())"
      >
        <Rows3Icon class="size-3.5" />
        <span class="hidden md:inline">행 삭제</span>
      </Button>
    </div>

    <div class="mx-1 h-4 w-px bg-border/80" ></div>

    <div class="flex items-center gap-0.5">
      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="h-7 cursor-pointer gap-1 px-2 text-xs"
        title="왼쪽에 열 추가"
        aria-label="왼쪽에 열 추가"
        @mousedown.prevent
        @click="run(() => editor.chain().focus(undefined, { scrollIntoView: false }).addColumnBefore().run())"
      >
        <ArrowLeftFromLineIcon class="size-3.5" />
        <span class="hidden sm:inline">왼쪽 열+</span>
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="h-7 cursor-pointer gap-1 px-2 text-xs"
        title="오른쪽에 열 추가"
        aria-label="오른쪽에 열 추가"
        @mousedown.prevent
        @click="run(() => editor.chain().focus(undefined, { scrollIntoView: false }).addColumnAfter().run())"
      >
        <ArrowRightFromLineIcon class="size-3.5" />
        <span class="hidden sm:inline">오른쪽 열+</span>
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="h-7 cursor-pointer gap-1 px-2 text-xs text-muted-foreground hover:text-destructive"
        title="현재 열 삭제"
        aria-label="현재 열 삭제"
        @mousedown.prevent
        @click="run(() => editor.chain().focus(undefined, { scrollIntoView: false }).deleteColumn().run())"
      >
        <Columns3Icon class="size-3.5" />
        <span class="hidden md:inline">열 삭제</span>
      </Button>
    </div>

    <div class="mx-1 h-4 w-px bg-border/80" ></div>

    <div class="flex items-center gap-0.5">
      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="h-7 cursor-pointer gap-1 px-2 text-xs"
        title="셀 병합 또는 분할"
        aria-label="셀 병합 또는 분할"
        @mousedown.prevent
        @click="run(() => editor.chain().focus(undefined, { scrollIntoView: false }).mergeOrSplit().run())"
      >
        <BetweenHorizontalEndIcon class="size-3.5" />
        <span class="hidden lg:inline">병합/분할</span>
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="h-7 cursor-pointer gap-1 px-2 text-xs"
        title="머리글 행 전환"
        aria-label="머리글 행 전환"
        @mousedown.prevent
        @click="run(() => editor.chain().focus(undefined, { scrollIntoView: false }).toggleHeaderRow().run())"
      >
        <PanelTopIcon class="size-3.5" />
        <span class="hidden lg:inline">머리글</span>
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="h-7 cursor-pointer gap-1 px-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
        title="표 삭제"
        aria-label="표 삭제"
        @mousedown.prevent
        @click="run(() => editor.chain().focus(undefined, { scrollIntoView: false }).deleteTable().run())"
      >
        <Trash2Icon class="size-3.5" />
        <span class="hidden sm:inline">표 삭제</span>
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Editor } from "@tiptap/vue-3"
import {
  ArrowDownFromLineIcon,
  ArrowLeftFromLineIcon,
  ArrowRightFromLineIcon,
  ArrowUpFromLineIcon,
  BetweenHorizontalEndIcon,
  Columns3Icon,
  PanelTopIcon,
  Rows3Icon,
  Table2Icon,
  Trash2Icon,
} from "lucide-vue-next"

defineProps<{ editor: Editor }>()

const run = (command: () => void) => {
  const scrollX = typeof window !== "undefined" ? window.scrollX : 0
  const scrollY = typeof window !== "undefined" ? window.scrollY : 0
  command()
  if (typeof window !== "undefined") {
    requestAnimationFrame(() => {
      window.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" as ScrollBehavior })
    })
  }
}
</script>
