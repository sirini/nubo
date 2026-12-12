<template>
  <div
    class="flex flex-wrap items-center gap-1 border-t border-border/60 bg-surface/80 px-2.5 py-1.5 text-xs"
    role="toolbar"
    :aria-label="t('editor.tableBarAria')"
  >
    <span class="mr-1 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
      <Table2Icon class="size-3.5" /> {{ t("editor.tableEdit") }}
    </span>

    <div class="flex items-center gap-0.5">
      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="h-7 cursor-pointer gap-1 px-2 text-xs"
        :title="t('editor.addRowBefore')"
        :aria-label="t('editor.addRowBefore')"
        @mousedown.prevent
        @click="run(() => editor.chain().focus(undefined, { scrollIntoView: false }).addRowBefore().run())"
      >
        <ArrowUpFromLineIcon class="size-3.5" />
        <span class="hidden sm:inline">{{ t("editor.addRowBeforeShort") }}</span>
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="h-7 cursor-pointer gap-1 px-2 text-xs"
        :title="t('editor.addRowAfter')"
        :aria-label="t('editor.addRowAfter')"
        @mousedown.prevent
        @click="run(() => editor.chain().focus(undefined, { scrollIntoView: false }).addRowAfter().run())"
      >
        <ArrowDownFromLineIcon class="size-3.5" />
        <span class="hidden sm:inline">{{ t("editor.addRowAfterShort") }}</span>
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="h-7 cursor-pointer gap-1 px-2 text-xs text-muted-foreground hover:text-destructive"
        :title="t('editor.deleteRow')"
        :aria-label="t('editor.deleteRow')"
        @mousedown.prevent
        @click="run(() => editor.chain().focus(undefined, { scrollIntoView: false }).deleteRow().run())"
      >
        <Rows3Icon class="size-3.5" />
        <span class="hidden md:inline">{{ t("editor.deleteRowShort") }}</span>
      </Button>
    </div>

    <div class="mx-1 h-4 w-px bg-border/80" ></div>

    <div class="flex items-center gap-0.5">
      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="h-7 cursor-pointer gap-1 px-2 text-xs"
        :title="t('editor.addColBefore')"
        :aria-label="t('editor.addColBefore')"
        @mousedown.prevent
        @click="run(() => editor.chain().focus(undefined, { scrollIntoView: false }).addColumnBefore().run())"
      >
        <ArrowLeftFromLineIcon class="size-3.5" />
        <span class="hidden sm:inline">{{ t("editor.addColBeforeShort") }}</span>
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="h-7 cursor-pointer gap-1 px-2 text-xs"
        :title="t('editor.addColAfter')"
        :aria-label="t('editor.addColAfter')"
        @mousedown.prevent
        @click="run(() => editor.chain().focus(undefined, { scrollIntoView: false }).addColumnAfter().run())"
      >
        <ArrowRightFromLineIcon class="size-3.5" />
        <span class="hidden sm:inline">{{ t("editor.addColAfterShort") }}</span>
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="h-7 cursor-pointer gap-1 px-2 text-xs text-muted-foreground hover:text-destructive"
        :title="t('editor.deleteCol')"
        :aria-label="t('editor.deleteCol')"
        @mousedown.prevent
        @click="run(() => editor.chain().focus(undefined, { scrollIntoView: false }).deleteColumn().run())"
      >
        <Columns3Icon class="size-3.5" />
        <span class="hidden md:inline">{{ t("editor.deleteColShort") }}</span>
      </Button>
    </div>

    <div class="mx-1 h-4 w-px bg-border/80" ></div>

    <div class="flex items-center gap-0.5">
      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="h-7 cursor-pointer gap-1 px-2 text-xs"
        :title="t('editor.mergeOrSplit')"
        :aria-label="t('editor.mergeOrSplit')"
        @mousedown.prevent
        @click="run(() => editor.chain().focus(undefined, { scrollIntoView: false }).mergeOrSplit().run())"
      >
        <BetweenHorizontalEndIcon class="size-3.5" />
        <span class="hidden lg:inline">{{ t("editor.mergeOrSplitShort") }}</span>
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="h-7 cursor-pointer gap-1 px-2 text-xs"
        :title="t('editor.toggleHeaderRow')"
        :aria-label="t('editor.toggleHeaderRow')"
        @mousedown.prevent
        @click="run(() => editor.chain().focus(undefined, { scrollIntoView: false }).toggleHeaderRow().run())"
      >
        <PanelTopIcon class="size-3.5" />
        <span class="hidden lg:inline">{{ t("editor.headerShort") }}</span>
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="h-7 cursor-pointer gap-1 px-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
        :title="t('editor.deleteTable')"
        :aria-label="t('editor.deleteTable')"
        @mousedown.prevent
        @click="run(() => editor.chain().focus(undefined, { scrollIntoView: false }).deleteTable().run())"
      >
        <Trash2Icon class="size-3.5" />
        <span class="hidden sm:inline">{{ t("editor.deleteTable") }}</span>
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
const { t } = useI18n()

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
