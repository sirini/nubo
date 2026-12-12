<template>
  <DropdownMenu :modal="false">
    <DropdownMenuTrigger as-child>
      <Button
        type="button"
        size="sm"
        :variant="isTableActive ? 'secondary' : 'ghost'"
        class="h-8 w-8 cursor-pointer p-0"
        title="표 삽입 및 편집"
        aria-label="표 삽입 및 편집"
        @mousedown.prevent
      >
        <Table2Icon class="size-4" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" class="w-56 p-2">
      <div class="px-1 pb-2">
        <div class="mb-2 flex items-center justify-between text-xs">
          <span class="font-medium text-foreground">표 삽입</span>
          <span class="font-mono text-[11px] text-muted-foreground tabular-nums">
            {{ hoverRows }} × {{ hoverCols }}
          </span>
        </div>
        <div
          class="grid grid-cols-6 gap-1"
          @mouseleave="resetHover"
        >
          <button
            v-for="cell in 36"
            :key="cell"
            type="button"
            class="h-5 w-full cursor-pointer rounded-[3px] border transition-colors"
            :class="
              isCellHighlighted(cell)
                ? 'border-foreground bg-foreground/20'
                : 'border-border/80 bg-surface/60 hover:border-foreground/50'
            "
            :aria-label="`${cellRow(cell)}행 ${cellCol(cell)}열 표 삽입`"
            :disabled="isTableActive"
            @mouseenter="setHover(cellRow(cell), cellCol(cell))"
            @mousedown.prevent
            @click="insertTableWithSize(cellRow(cell), cellCol(cell))"
          ></button>
        </div>
        <p v-if="isTableActive" class="mt-2 text-[11px] text-muted-foreground">
          현재 표 안에서는 상단 표 편집 바를 바로 사용할 수 있습니다.
        </p>
      </div>

      <DropdownMenuSeparator />
      <DropdownMenuItem
        class="cursor-pointer text-xs"
        :disabled="isTableActive"
        @select.prevent="insertTable"
      >
        <TablePropertiesIcon class="size-3.5" />
        3 × 3 기본 표 삽입
      </DropdownMenuItem>

      <template v-if="isTableActive">
        <DropdownMenuSeparator />
        <DropdownMenuLabel class="text-[11px] font-medium text-muted-foreground">행</DropdownMenuLabel>
        <DropdownMenuItem class="cursor-pointer text-xs" @select.prevent="addRowBefore">
          <Rows3Icon class="size-3.5" />
          위에 행 추가
        </DropdownMenuItem>
        <DropdownMenuItem class="cursor-pointer text-xs" @select.prevent="addRowAfter">
          <Rows3Icon class="size-3.5" />
          아래에 행 추가
        </DropdownMenuItem>
        <DropdownMenuItem class="cursor-pointer text-xs" @select.prevent="deleteRow">
          <Trash2Icon class="size-3.5" />
          현재 행 삭제
        </DropdownMenuItem>

        <DropdownMenuSeparator />
        <DropdownMenuLabel class="text-[11px] font-medium text-muted-foreground">열</DropdownMenuLabel>
        <DropdownMenuItem class="cursor-pointer text-xs" @select.prevent="addColumnBefore">
          <Columns3Icon class="size-3.5" />
          왼쪽에 열 추가
        </DropdownMenuItem>
        <DropdownMenuItem class="cursor-pointer text-xs" @select.prevent="addColumnAfter">
          <Columns3Icon class="size-3.5" />
          오른쪽에 열 추가
        </DropdownMenuItem>
        <DropdownMenuItem class="cursor-pointer text-xs" @select.prevent="deleteColumn">
          <Trash2Icon class="size-3.5" />
          현재 열 삭제
        </DropdownMenuItem>

        <DropdownMenuSeparator />
        <DropdownMenuItem class="cursor-pointer text-xs" @select.prevent="mergeOrSplit">
          <BetweenHorizontalEndIcon class="size-3.5" />
          셀 병합 또는 분할
        </DropdownMenuItem>
        <DropdownMenuItem class="cursor-pointer text-xs" @select.prevent="toggleHeaderRow">
          <PanelTopIcon class="size-3.5" />
          머리글 행 전환
        </DropdownMenuItem>
        <DropdownMenuItem
          class="cursor-pointer text-xs text-destructive focus:text-destructive"
          @select.prevent="deleteTable"
        >
          <Trash2Icon class="size-3.5" />
          표 삭제
        </DropdownMenuItem>
      </template>
    </DropdownMenuContent>
  </DropdownMenu>
</template>

<script setup lang="ts">
import type { Editor } from "@tiptap/vue-3"
import {
  BetweenHorizontalEndIcon,
  Columns3Icon,
  PanelTopIcon,
  Rows3Icon,
  Table2Icon,
  TablePropertiesIcon,
  Trash2Icon,
} from "lucide-vue-next"

const props = defineProps<{ editor: Editor; active?: boolean }>()

const hoverRows = ref(3)
const hoverCols = ref(3)

const isTableActive = computed(() => props.active ?? props.editor.isActive("table"))

const cellRow = (cell: number) => Math.ceil(cell / 6)
const cellCol = (cell: number) => ((cell - 1) % 6) + 1
const isCellHighlighted = (cell: number) =>
  !isTableActive.value && cellRow(cell) <= hoverRows.value && cellCol(cell) <= hoverCols.value

const setHover = (rows: number, cols: number) => {
  hoverRows.value = rows
  hoverCols.value = cols
}
const resetHover = () => {
  hoverRows.value = 3
  hoverCols.value = 3
}

const runPreservingScroll = (command: () => void) => {
  const scrollX = typeof window !== "undefined" ? window.scrollX : 0
  const scrollY = typeof window !== "undefined" ? window.scrollY : 0
  command()
  if (typeof window !== "undefined") {
    requestAnimationFrame(() => {
      window.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" as ScrollBehavior })
    })
  }
}

const insertTableWithSize = (rows: number, cols: number) =>
  runPreservingScroll(() => {
    props.editor.chain().focus(undefined, { scrollIntoView: false }).insertTable({
      rows,
      cols,
      withHeaderRow: true,
    }).run()
  })

const insertTable = () => insertTableWithSize(3, 3)
const addRowBefore = () =>
  runPreservingScroll(() => {
    props.editor.chain().focus(undefined, { scrollIntoView: false }).addRowBefore().run()
  })
const addRowAfter = () =>
  runPreservingScroll(() => {
    props.editor.chain().focus(undefined, { scrollIntoView: false }).addRowAfter().run()
  })
const deleteRow = () =>
  runPreservingScroll(() => {
    props.editor.chain().focus(undefined, { scrollIntoView: false }).deleteRow().run()
  })
const addColumnBefore = () =>
  runPreservingScroll(() => {
    props.editor.chain().focus(undefined, { scrollIntoView: false }).addColumnBefore().run()
  })
const addColumnAfter = () =>
  runPreservingScroll(() => {
    props.editor.chain().focus(undefined, { scrollIntoView: false }).addColumnAfter().run()
  })
const deleteColumn = () =>
  runPreservingScroll(() => {
    props.editor.chain().focus(undefined, { scrollIntoView: false }).deleteColumn().run()
  })
const mergeOrSplit = () =>
  runPreservingScroll(() => {
    props.editor.chain().focus(undefined, { scrollIntoView: false }).mergeOrSplit().run()
  })
const toggleHeaderRow = () =>
  runPreservingScroll(() => {
    props.editor.chain().focus(undefined, { scrollIntoView: false }).toggleHeaderRow().run()
  })
const deleteTable = () =>
  runPreservingScroll(() => {
    props.editor.chain().focus(undefined, { scrollIntoView: false }).deleteTable().run()
  })
</script>
