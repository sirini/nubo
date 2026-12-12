<template>
  <DropdownMenu :modal="false">
    <DropdownMenuTrigger as-child>
      <Button
        type="button"
        size="sm"
        :variant="isTableActive ? 'secondary' : 'ghost'"
        class="h-8 w-8 cursor-pointer p-0"
        :title="t('editor.tableMenuTitle')"
        :aria-label="t('editor.tableMenuTitle')"
        @mousedown.prevent
      >
        <Table2Icon class="size-4" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" class="w-56 p-2">
      <div class="px-1 pb-2">
        <div class="mb-2 flex items-center justify-between text-xs">
          <span class="font-medium text-foreground">{{ t("editor.insertTable") }}</span>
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
            :aria-label="t('editor.insertTableSizeAria', { rows: cellRow(cell), cols: cellCol(cell) })"
            :disabled="isTableActive"
            @mouseenter="setHover(cellRow(cell), cellCol(cell))"
            @mousedown.prevent
            @click="insertTableWithSize(cellRow(cell), cellCol(cell))"
          ></button>
        </div>
        <p v-if="isTableActive" class="mt-2 text-[11px] text-muted-foreground">
          {{ t("editor.tableBarHint") }}
        </p>
      </div>

      <DropdownMenuSeparator />
      <DropdownMenuItem
        class="cursor-pointer text-xs"
        :disabled="isTableActive"
        @select.prevent="insertTable"
      >
        <TablePropertiesIcon class="size-3.5" />
        {{ t("editor.insertDefaultTable") }}
      </DropdownMenuItem>

      <template v-if="isTableActive">
        <DropdownMenuSeparator />
        <DropdownMenuLabel class="text-[11px] font-medium text-muted-foreground">{{ t("editor.rowLabel") }}</DropdownMenuLabel>
        <DropdownMenuItem class="cursor-pointer text-xs" @select.prevent="addRowBefore">
          <Rows3Icon class="size-3.5" />
          {{ t("editor.addRowBefore") }}
        </DropdownMenuItem>
        <DropdownMenuItem class="cursor-pointer text-xs" @select.prevent="addRowAfter">
          <Rows3Icon class="size-3.5" />
          {{ t("editor.addRowAfter") }}
        </DropdownMenuItem>
        <DropdownMenuItem class="cursor-pointer text-xs" @select.prevent="deleteRow">
          <Trash2Icon class="size-3.5" />
          {{ t("editor.deleteRow") }}
        </DropdownMenuItem>

        <DropdownMenuSeparator />
        <DropdownMenuLabel class="text-[11px] font-medium text-muted-foreground">{{ t("editor.colLabel") }}</DropdownMenuLabel>
        <DropdownMenuItem class="cursor-pointer text-xs" @select.prevent="addColumnBefore">
          <Columns3Icon class="size-3.5" />
          {{ t("editor.addColBefore") }}
        </DropdownMenuItem>
        <DropdownMenuItem class="cursor-pointer text-xs" @select.prevent="addColumnAfter">
          <Columns3Icon class="size-3.5" />
          {{ t("editor.addColAfter") }}
        </DropdownMenuItem>
        <DropdownMenuItem class="cursor-pointer text-xs" @select.prevent="deleteColumn">
          <Trash2Icon class="size-3.5" />
          {{ t("editor.deleteCol") }}
        </DropdownMenuItem>

        <DropdownMenuSeparator />
        <DropdownMenuItem class="cursor-pointer text-xs" @select.prevent="mergeOrSplit">
          <BetweenHorizontalEndIcon class="size-3.5" />
          {{ t("editor.mergeOrSplit") }}
        </DropdownMenuItem>
        <DropdownMenuItem class="cursor-pointer text-xs" @select.prevent="toggleHeaderRow">
          <PanelTopIcon class="size-3.5" />
          {{ t("editor.toggleHeaderRow") }}
        </DropdownMenuItem>
        <DropdownMenuItem
          class="cursor-pointer text-xs text-destructive focus:text-destructive"
          @select.prevent="deleteTable"
        >
          <Trash2Icon class="size-3.5" />
          {{ t("editor.deleteTable") }}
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
const { t } = useI18n()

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
