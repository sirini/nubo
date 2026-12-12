<template>
  <div
    class="flex flex-wrap items-center gap-1 border-t border-border/60 bg-surface/80 px-2.5 py-1.5 text-xs"
    role="toolbar"
    :aria-label="t('editor.imageBarAria')"
  >
    <span class="mr-1 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
      <ImageIcon class="size-3.5" /> {{ t("editor.imageEdit") }}
    </span>

    <div class="flex items-center gap-0.5" role="group" :aria-label="t('editor.imageSizeAria')">
      <Button
        v-for="preset in widthPresets"
        :key="preset.label"
        type="button"
        size="sm"
        :variant="currentWidth === preset.value ? 'secondary' : 'ghost'"
        class="h-7 cursor-pointer px-2 text-xs tabular-nums"
        :title="t('editor.imageWidthAria', { size: preset.label })"
        :aria-label="t('editor.imageWidthAria', { size: preset.label })"
        @mousedown.prevent
        @click="setWidth(preset.value)"
      >
        {{ preset.label }}
      </Button>
    </div>

    <div class="mx-1 h-4 w-px bg-border/80"></div>

    <div class="flex items-center gap-0.5" role="group" :aria-label="t('editor.imageAlignAria')">
      <Button
        v-for="item in alignPresets"
        :key="item.value"
        type="button"
        size="sm"
        :variant="currentAlign === item.value ? 'secondary' : 'ghost'"
        class="h-7 w-7 cursor-pointer p-0"
        :title="item.label"
        :aria-label="item.label"
        @mousedown.prevent
        @click="setAlign(item.value)"
      >
        <component :is="item.icon" class="size-3.5" />
      </Button>
    </div>

    <div class="mx-1 h-4 w-px bg-border/80"></div>

    <Popover v-model:open="altOpen">
      <PopoverTrigger as-child>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          class="h-7 cursor-pointer gap-1 px-2 text-xs"
          :title="t('editor.altEditTitle')"
          :aria-label="t('editor.altEditAria')"
          @mousedown.prevent
          @click="openAltEditor"
        >
          <TypeIcon class="size-3.5" />
          <span class="hidden sm:inline">{{ t("editor.altShort") }}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" class="w-64 p-3">
        <form class="space-y-2.5" @submit.prevent="saveAlt">
          <Label for="nubo-img-alt" class="text-xs">{{ t("editor.altLabel") }}</Label>
          <Input
            id="nubo-img-alt"
            v-model="altDraft"
            :placeholder="t('editor.altPlaceholder')"
            class="h-8 text-xs"
          />
          <div class="flex justify-end gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              class="h-7 cursor-pointer text-xs"
              @click="altOpen = false"
            >
              {{ t("common.cancel") }}
            </Button>
            <Button type="submit" size="sm" class="h-7 cursor-pointer text-xs">{{ t("editor.apply") }}</Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>

    <Button
      type="button"
      size="sm"
      variant="ghost"
      class="ml-auto h-7 cursor-pointer gap-1 px-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
      :title="t('editor.deleteImage')"
      :aria-label="t('editor.deleteImage')"
      @mousedown.prevent
      @click="removeImage"
    >
      <Trash2Icon class="size-3.5" />
      <span class="hidden sm:inline">{{ t("common.delete") }}</span>
    </Button>
  </div>
</template>

<script setup lang="ts">
import type { Editor } from "@tiptap/vue-3"
import {
  AlignCenter as AlignCenterIcon,
  AlignLeft as AlignLeftIcon,
  AlignRight as AlignRightIcon,
  Image as ImageIcon,
  Trash2 as Trash2Icon,
  Type as TypeIcon,
} from "lucide-vue-next"

const props = defineProps<{
  editor: Editor
  width: string | null
  align: string | null
  alt: string
}>()
const { t } = useI18n()

const widthPresets = computed(() => [
  { label: "25%", value: "25%" },
  { label: "50%", value: "50%" },
  { label: "75%", value: "75%" },
  { label: "100%", value: "100%" },
  { label: t("editor.imageOriginal"), value: null },
])

const alignPresets = computed(() => [
  { label: t("editor.imageAlignLeft"), value: "left" as const, icon: AlignLeftIcon },
  { label: t("editor.imageAlignCenter"), value: "center" as const, icon: AlignCenterIcon },
  { label: t("editor.imageAlignRight"), value: "right" as const, icon: AlignRightIcon },
])

const currentWidth = computed(() => props.width)
const currentAlign = computed(() => props.align || "left")

const altOpen = ref(false)
const altDraft = ref("")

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

const setWidth = (width: string | null) =>
  runPreservingScroll(() => {
    props.editor
      .chain()
      .focus(undefined, { scrollIntoView: false })
      .updateAttributes("image", { width })
      .run()
  })

const setAlign = (align: "left" | "center" | "right") =>
  runPreservingScroll(() => {
    props.editor
      .chain()
      .focus(undefined, { scrollIntoView: false })
      .updateAttributes("image", { align })
      .run()
  })

const openAltEditor = () => {
  altDraft.value = props.alt || ""
}

const saveAlt = () => {
  runPreservingScroll(() => {
    props.editor
      .chain()
      .focus(undefined, { scrollIntoView: false })
      .updateAttributes("image", { alt: altDraft.value.trim() })
      .run()
  })
  altOpen.value = false
}

const removeImage = () =>
  runPreservingScroll(() => {
    props.editor.chain().focus(undefined, { scrollIntoView: false }).deleteSelection().run()
  })
</script>
