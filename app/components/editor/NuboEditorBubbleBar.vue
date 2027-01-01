<template>
  <Transition
    enter-active-class="transition duration-150 ease-out"
    enter-from-class="opacity-0 translate-y-1"
    enter-to-class="opacity-100 translate-y-0"
    leave-active-class="transition duration-100 ease-in"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="visible"
      ref="barRef"
      class="pointer-events-auto absolute z-30 flex items-center gap-0.5 rounded-lg border border-border/90 bg-popover/95 p-1 text-popover-foreground shadow-lg backdrop-blur-md"
      :style="{ left: `${position.left}px`, top: `${position.top}px` }"
      role="toolbar"
      :aria-label="t('editor.bubbleAria')"
      @mousedown.prevent
    >
      <Button
        type="button"
        size="sm"
        :variant="editor.isActive('bold') ? 'secondary' : 'ghost'"
        class="h-7 w-7 cursor-pointer p-0"
        :title="t('editor.boldTitle')"
        :aria-label="t('editor.quickBold')"
        @click="editor.chain().focus(undefined, { scrollIntoView: false }).toggleBold().run()"
      >
        <BoldIcon class="size-3.5" />
      </Button>

      <Button
        type="button"
        size="sm"
        :variant="editor.isActive('italic') ? 'secondary' : 'ghost'"
        class="h-7 w-7 cursor-pointer p-0"
        :title="t('editor.italicTitle')"
        :aria-label="t('editor.quickItalic')"
        @click="editor.chain().focus(undefined, { scrollIntoView: false }).toggleItalic().run()"
      >
        <ItalicIcon class="size-3.5" />
      </Button>

      <Button
        type="button"
        size="sm"
        :variant="editor.isActive('strike') ? 'secondary' : 'ghost'"
        class="h-7 w-7 cursor-pointer p-0"
        :title="t('editor.strike')"
        :aria-label="t('editor.quickStrike')"
        @click="editor.chain().focus(undefined, { scrollIntoView: false }).toggleStrike().run()"
      >
        <StrikethroughIcon class="size-3.5" />
      </Button>

      <Button
        v-if="profile === 'post'"
        type="button"
        size="sm"
        :variant="editor.isActive('highlight') ? 'secondary' : 'ghost'"
        class="h-7 w-7 cursor-pointer p-0"
        :title="t('editor.highlight')"
        :aria-label="t('editor.quickHighlight')"
        @click="editor.chain().focus(undefined, { scrollIntoView: false }).toggleHighlight().run()"
      >
        <HighlighterIcon class="size-3.5" />
      </Button>

      <Button
        type="button"
        size="sm"
        :variant="editor.isActive('code') ? 'secondary' : 'ghost'"
        class="h-7 w-7 cursor-pointer p-0"
        :title="t('editor.inlineCode')"
        :aria-label="t('editor.quickInlineCode')"
        @click="editor.chain().focus(undefined, { scrollIntoView: false }).toggleCode().run()"
      >
        <CodeIcon class="size-3.5" />
      </Button>

      <div class="mx-0.5 h-4 w-px bg-border/80" ></div>

      <Button
        type="button"
        size="sm"
        :variant="editor.isActive('link') ? 'secondary' : 'ghost'"
        class="h-7 w-7 cursor-pointer p-0"
        :title="t('editor.addLink')"
        :aria-label="t('editor.quickLink')"
        @click="emit('open-link')"
      >
        <LinkIcon class="size-3.5" />
      </Button>

      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="h-7 w-7 cursor-pointer p-0 text-muted-foreground hover:text-foreground"
        :title="t('editor.clearFormat')"
        :aria-label="t('editor.quickClearFormat')"
        @click="editor.chain().focus(undefined, { scrollIntoView: false }).unsetAllMarks().run()"
      >
        <RemoveFormattingIcon class="size-3.5" />
      </Button>

      <template v-if="hasAi">
        <div class="mx-0.5 h-4 w-px bg-border/80" ></div>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          class="h-7 cursor-pointer gap-1 px-2 text-xs font-medium text-primary hover:bg-accent hover:text-primary"
          :title="t('editor.aiPolishQuick')"
          :aria-label="t('editor.aiPolishQuick')"
          @click="emit('open-ai-polish')"
        >
          <SparklesIcon class="size-3.5" />
          <span>{{ t("editor.aiTabPolish") }}</span>
        </Button>
      </template>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import type { Editor } from "@tiptap/vue-3"
import {
  BoldIcon,
  CodeIcon,
  HighlighterIcon,
  ItalicIcon,
  LinkIcon,
  RemoveFormattingIcon,
  SparklesIcon,
  StrikethroughIcon,
} from "lucide-vue-next"
import type { EditorProfile } from "~/types/editor"

const props = defineProps<{
  editor: Editor
  container: HTMLElement | null
  profile: EditorProfile
  hasAi: boolean
}>()

const emit = defineEmits<{
  (e: "open-link" | "open-ai-polish"): void
}>()
const { t } = useI18n()

const barRef = ref<HTMLElement | null>(null)
const visible = ref(false)
const position = reactive({ left: 0, top: 0 })

const updatePosition = () => {
  const ed = props.editor
  const container = props.container
  if (!ed || !container || ed.isDestroyed) {
    visible.value = false
    return
  }

  const { selection } = ed.state
  const isTextSelected =
    !selection.empty &&
    selection.from !== selection.to &&
    !ed.isActive("image") &&
    !ed.isActive("codeBlock")

  if (!isTextSelected || !ed.isFocused) {
    visible.value = false
    return
  }

  try {
    const start = ed.view.coordsAtPos(selection.from)
    const end = ed.view.coordsAtPos(selection.to)
    const containerRect = container.getBoundingClientRect()
    const barWidth = barRef.value?.offsetWidth || 240
    const centerX = (start.left + end.right) / 2 - containerRect.left
    const clampedLeft = Math.max(8, Math.min(centerX - barWidth / 2, containerRect.width - barWidth - 8))
    const rawTop = Math.min(start.top, end.top) - containerRect.top - 46

    position.left = clampedLeft
    position.top = Math.max(8, rawTop)
    visible.value = true
  } catch {
    visible.value = false
  }
}

const hide = () => {
  visible.value = false
}

onMounted(() => {
  props.editor.on("selectionUpdate", updatePosition)
  props.editor.on("transaction", updatePosition)
  props.editor.on("blur", hide)
})

onBeforeUnmount(() => {
  props.editor.off("selectionUpdate", updatePosition)
  props.editor.off("transaction", updatePosition)
  props.editor.off("blur", hide)
})
</script>
