<template>
  <ClientOnly>
    <div
      v-if="ed"
      ref="editorShellRef"
      class="relative rounded-xl border border-border/80 bg-card transition-colors focus-within:border-foreground/30"
    >
      <div
        v-if="isUploading && profile === 'post'"
        class="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-lg border border-border bg-background/95 px-3.5 py-2 text-xs font-medium shadow-lg backdrop-blur-md"
      >
        <Spinner />
        이미지 업로드 중
      </div>

      <div
        class="z-20 rounded-t-xl border-b border-border/75 bg-background/95 backdrop-blur-md"
        :class="profile === 'post' ? 'sticky top-14' : ''"
      >
        <div
          class="flex flex-wrap items-center gap-0.5 px-2 py-1.5"
          role="toolbar"
          aria-label="에디터 서식 도구"
        >
          <div class="flex items-center gap-0.5">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              class="h-8 w-8 cursor-pointer p-0"
              title="실행 취소 (Ctrl+Z)"
              aria-label="실행 취소"
              :disabled="!canUndo"
              @mousedown.prevent
              @click="runUndo"
            >
              <UndoIcon class="size-4" />
            </Button>

            <Button
              type="button"
              size="sm"
              variant="ghost"
              class="h-8 w-8 cursor-pointer p-0"
              title="다시 실행 (Ctrl+Y)"
              aria-label="다시 실행"
              :disabled="!canRedo"
              @mousedown.prevent
              @click="runRedo"
            >
              <RedoIcon class="size-4" />
            </Button>
          </div>

          <div class="mx-1 h-5 w-px bg-border/80" ></div>

          <Select
            v-if="profile === 'post'"
            :model-value="headingStyle"
            @update:model-value="changeHeading"
          >
            <SelectTrigger
              class="h-8 w-24 cursor-pointer border-border/70 bg-transparent px-2.5 text-xs shadow-none"
              aria-label="문단 스타일"
            >
              <SelectValue placeholder="스타일" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="0" :selected="!ed.isActive('heading')">본문</SelectItem>
                <SelectItem
                  v-for="(_, index) in 4"
                  :key="index"
                  :value="String(index + 1)"
                  :selected="ed.isActive('heading', { level: index + 1 })"
                >
                  H{{ index + 1 }}
                </SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>

          <div v-if="profile === 'post'" class="mx-1 h-5 w-px bg-border/80" ></div>

          <div class="flex items-center gap-0.5">
            <Button
              type="button"
              size="sm"
              :variant="isBold ? 'secondary' : 'ghost'"
              class="h-8 w-8 cursor-pointer p-0"
              title="굵게 (Ctrl+B)"
              aria-label="굵게"
              @mousedown.prevent
              @click="runNoScroll(toggleBold)"
            >
              <BoldIcon class="size-4" />
            </Button>

            <Button
              type="button"
              size="sm"
              :variant="isItalic ? 'secondary' : 'ghost'"
              class="h-8 w-8 cursor-pointer p-0"
              title="기울임 (Ctrl+I)"
              aria-label="기울임"
              @mousedown.prevent
              @click="runNoScroll(toggleItalic)"
            >
              <ItalicIcon class="size-4" />
            </Button>

            <Button
              type="button"
              size="sm"
              :variant="isStrike ? 'secondary' : 'ghost'"
              class="h-8 w-8 cursor-pointer p-0"
              title="취소선"
              aria-label="취소선"
              @mousedown.prevent
              @click="runNoScroll(() => toggleStrike())"
            >
              <StrikethroughIcon class="size-4" />
            </Button>

            <Button
              v-if="profile === 'post'"
              type="button"
              size="sm"
              :variant="isHighlight ? 'secondary' : 'ghost'"
              class="h-8 w-8 cursor-pointer p-0"
              title="형광펜"
              aria-label="형광펜"
              @mousedown.prevent
              @click="toggleHighlight"
            >
              <HighlighterIcon class="size-4" />
            </Button>

            <Popover v-if="profile === 'post'">
              <PopoverTrigger as-child>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  class="relative h-8 w-8 cursor-pointer p-0"
                  title="글자 색상"
                  aria-label="글자 색상"
                  @mousedown.prevent
                >
                  <PaletteIcon class="size-4" />
                  <span
                    class="absolute bottom-1 left-1.5 right-1.5 h-0.5 rounded-full"
                    :style="{ backgroundColor: activeTextColor || 'currentColor' }"
                  ></span>
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start" class="w-48 p-2.5">
                <p class="mb-2 text-[11px] font-medium text-muted-foreground">글자 색상</p>
                <div class="grid grid-cols-6 gap-1.5">
                  <button
                    v-for="swatch in textColorSwatches"
                    :key="swatch.value"
                    type="button"
                    class="size-6 cursor-pointer rounded-md border border-border/80 transition-transform hover:scale-110"
                    :style="{ backgroundColor: swatch.value }"
                    :title="swatch.label"
                    :aria-label="swatch.label"
                    @mousedown.prevent
                    @click="applyTextColor(swatch.value)"
                  ></button>
                </div>
                <div class="mt-2.5 flex items-center justify-between gap-2 border-t border-border/60 pt-2">
                  <label class="inline-flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
                    <span>직접 선택</span>
                    <input
                      type="color"
                      class="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                      :value="activeTextColor || '#000000'"
                      aria-label="글자 색상 선택"
                      @input="selectTextColor"
                    />
                  </label>
                  <button
                    type="button"
                    class="cursor-pointer text-xs text-muted-foreground hover:text-foreground"
                    @mousedown.prevent
                    @click="clearTextColor"
                  >
                    기본색
                  </button>
                </div>
              </PopoverContent>
            </Popover>

            <Button
              v-if="profile === 'post'"
              type="button"
              size="sm"
              variant="ghost"
              class="h-8 w-8 cursor-pointer p-0 text-muted-foreground hover:text-foreground"
              title="서식 지우기"
              aria-label="서식 지우기"
              @mousedown.prevent
              @click="clearFormatting"
            >
              <RemoveFormattingIcon class="size-4" />
            </Button>
          </div>

          <div class="mx-1 h-5 w-px bg-border/80" ></div>

          <div class="flex items-center gap-0.5" role="group" aria-label="문단 정렬">
            <Button
              v-for="option in alignmentOptions"
              :key="option.value"
              type="button"
              size="sm"
              :variant="activeAlignment === option.value ? 'secondary' : 'ghost'"
              class="h-8 w-8 cursor-pointer p-0"
              :title="option.label"
              :aria-label="option.label"
              :aria-pressed="activeAlignment === option.value"
              :disabled="!canAlign"
              @mousedown.prevent
              @click="setAlignment(option.value)"
            >
              <component :is="option.icon" class="size-4" />
            </Button>
          </div>

          <div class="mx-1 h-5 w-px bg-border/80" ></div>

          <div class="flex items-center gap-0.5">
            <Button
              type="button"
              size="sm"
              :variant="isBulletList ? 'secondary' : 'ghost'"
              class="h-8 w-8 cursor-pointer p-0"
              title="글머리 기호 목록"
              aria-label="글머리 기호 목록"
              @mousedown.prevent
              @click="toggleBulletList"
            >
              <ListIcon class="size-4" />
            </Button>

            <Button
              type="button"
              size="sm"
              :variant="isOrderedList ? 'secondary' : 'ghost'"
              class="h-8 w-8 cursor-pointer p-0"
              title="번호 매기기 목록"
              aria-label="번호 매기기 목록"
              @mousedown.prevent
              @click="toggleOrderedList"
            >
              <ListOrderedIcon class="size-4" />
            </Button>

            <Button
              type="button"
              size="sm"
              :variant="isBlockquote ? 'secondary' : 'ghost'"
              class="h-8 w-8 cursor-pointer p-0"
              title="인용구"
              aria-label="인용구"
              @mousedown.prevent
              @click="runNoScroll(toggleBlockquote)"
            >
              <QuoteIcon class="size-4" />
            </Button>

            <Button
              v-if="profile === 'post'"
              type="button"
              size="sm"
              variant="ghost"
              class="h-8 w-8 cursor-pointer p-0"
              title="구분선 삽입"
              aria-label="구분선 삽입"
              @mousedown.prevent
              @click="insertHorizontalRule"
            >
              <MinusIcon class="size-4" />
            </Button>
          </div>

          <div class="mx-1 h-5 w-px bg-border/80" ></div>

          <div class="flex items-center gap-0.5">
            <Button
              type="button"
              size="sm"
              :variant="isLink ? 'secondary' : 'ghost'"
              class="h-8 w-8 cursor-pointer p-0"
              title="링크 추가"
              aria-label="링크 추가"
              @mousedown.prevent
              @click="isAddLinkDialog = true"
            >
              <LinkIcon class="size-4" />
            </Button>

            <Button
              v-if="profile === 'post'"
              type="button"
              size="sm"
              variant="ghost"
              class="h-8 w-8 cursor-pointer p-0"
              title="이미지 삽입"
              aria-label="이미지 삽입"
              @mousedown.prevent
              @click="isImageUploadDialog = true"
            >
              <ImageIcon class="size-4" />
            </Button>

            <Button
              v-if="profile === 'post'"
              type="button"
              size="sm"
              variant="ghost"
              class="h-8 w-8 cursor-pointer p-0"
              title="YouTube 동영상 삽입"
              aria-label="YouTube 동영상 삽입"
              @mousedown.prevent
              @click="isYoutubeDialog = true"
            >
              <YoutubeIcon class="size-4" />
            </Button>

            <Button
              type="button"
              size="sm"
              :variant="isCode ? 'secondary' : 'ghost'"
              class="h-8 w-8 cursor-pointer p-0"
              title="인라인 코드"
              aria-label="인라인 코드"
              @mousedown.prevent
              @click="runNoScroll(toggleCode)"
            >
              <CodeIcon class="size-4" />
            </Button>

            <Button
              v-if="profile === 'post'"
              type="button"
              size="sm"
              :variant="isCodeBlock ? 'secondary' : 'ghost'"
              class="h-8 w-8 cursor-pointer p-0"
              title="코드 블록"
              aria-label="코드 블록"
              @mousedown.prevent
              @click="runNoScroll(toggleCodeBlock)"
            >
              <SquareCodeIcon class="size-4" />
            </Button>

            <NuboEditorTableMenu
              v-if="profile === 'post'"
              :editor="ed"
              :active="isTable"
            />
          </div>
        </div>

        <NuboEditorTableBar v-if="profile === 'post' && isTable" :editor="ed" />
        <NuboEditorImageBar
          v-else-if="profile === 'post' && isImage"
          :editor="ed"
          :width="activeImageWidth"
          :align="activeImageAlign"
          :alt="activeImageAlt"
        />
        <NuboEditorCodeBar
          v-else-if="profile === 'post' && isCodeBlockActive"
          :editor="ed"
          :language="activeCodeLanguage"
          :code-text="activeCodeText"
        />
      </div>

      <NuboEditorBubbleBar
        :editor="ed"
        :container="editorShellRef"
        :profile="profile"
        @open-link="isAddLinkDialog = true"
      />

      <EditorContent
        :editor="ed as unknown as Editor"
        class="tiptap px-4 py-4 focus:outline-none sm:px-5 sm:py-5"
        :class="profile === 'post' ? 'min-h-72' : 'min-h-28'"
      />

      <div
        v-if="profile === 'post'"
        class="flex flex-wrap items-center justify-between gap-2 rounded-b-xl border-t border-border/60 bg-surface/50 px-3.5 py-2 text-[11px] text-muted-foreground"
      >
        <div class="flex items-center gap-3 tabular-nums">
          <span>{{ charCount.toLocaleString() }}자</span>
          <span>·</span>
          <span>{{ wordCount.toLocaleString() }}단어</span>
          <span>·</span>
          <span>약 {{ readingMinutes }}분 읽기</span>
        </div>
        <div class="flex items-center gap-2">
          <span v-if="isTable" class="font-medium text-foreground">표 편집 모드</span>
          <span v-else-if="isImage" class="font-medium text-foreground">이미지 편집 모드</span>
          <span v-else-if="isCodeBlockActive" class="font-medium text-foreground">
            코드 스니펫 ({{ getCodeLanguageLabel(activeCodeLanguage) }})
          </span>
          <span class="hidden sm:inline">마크다운 붙여넣기 · 이미지 드래그&amp;드롭 지원</span>
        </div>
      </div>

      <NuboEditorLinkDialog />
      <NuboEditorImageDialog v-if="profile === 'post'" />
      <NuboEditorYoutubeDialog v-if="profile === 'post'" v-model:open="isYoutubeDialog" :editor="ed" />
    </div>
    <Toaster />
  </ClientOnly>
</template>

<script setup lang="ts">
import "@/assets/css/editor.scss"
import { EditorContent } from "@tiptap/vue-3"
import type { Editor } from "@tiptap/vue-3"
import { toast } from "vue-sonner"
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold as BoldIcon,
  Code as CodeIcon,
  Highlighter as HighlighterIcon,
  Image as ImageIcon,
  Italic as ItalicIcon,
  Link as LinkIcon,
  List as ListIcon,
  ListOrdered as ListOrderedIcon,
  Minus as MinusIcon,
  Palette as PaletteIcon,
  Quote as QuoteIcon,
  Redo as RedoIcon,
  RemoveFormatting as RemoveFormattingIcon,
  SquareCode as SquareCodeIcon,
  Strikethrough as StrikethroughIcon,
  Undo as UndoIcon,
  Youtube as YoutubeIcon,
} from "lucide-vue-next"
import type { BoardConfig } from "~/types/board"
import type { EditorProfile } from "~/types/editor"
import { getCodeLanguageLabel } from "~/composables/useShiki"
import { useNuboEditorContext } from "~/providers/contexts/editor"
import type { AcceptableValue } from "reka-ui"
import NuboEditorBubbleBar from "./NuboEditorBubbleBar.vue"
import NuboEditorCodeBar from "./NuboEditorCodeBar.vue"
import NuboEditorImageBar from "./NuboEditorImageBar.vue"
import NuboEditorImageDialog from "./NuboEditorImageDialog.vue"
import NuboEditorLinkDialog from "./NuboEditorLinkDialog.vue"
import NuboEditorTableBar from "./NuboEditorTableBar.vue"
import NuboEditorTableMenu from "./NuboEditorTableMenu.vue"
import NuboEditorYoutubeDialog from "./NuboEditorYoutubeDialog.vue"

const props = withDefaults(
  defineProps<{ modelValue: string; config: BoardConfig; profile?: EditorProfile }>(),
  { profile: "post" },
)
const emit = defineEmits<{ (e: "update:modelValue", value: string): void }>()

const ed = shallowRef<Editor | null>(null)
const editorShellRef = ref<HTMLElement | null>(null)

const alignmentOptions = [
  { value: "left", label: "왼쪽 정렬", icon: AlignLeft },
  { value: "center", label: "가운데 정렬", icon: AlignCenter },
  { value: "right", label: "오른쪽 정렬", icon: AlignRight },
  { value: "justify", label: "양쪽 정렬", icon: AlignJustify },
] as const
type TextAlignment = (typeof alignmentOptions)[number]["value"]

const textColorSwatches = [
  { label: "검정", value: "#18181b" },
  { label: "회색", value: "#71717a" },
  { label: "빨강", value: "#dc2626" },
  { label: "주황", value: "#ea580c" },
  { label: "초록", value: "#16a34a" },
  { label: "파랑", value: "#2563eb" },
] as const

const activeAlignment = ref<TextAlignment | null>(null)
const canAlign = ref(false)
const isHighlight = ref(false)
const isBulletList = ref(false)
const isOrderedList = ref(false)
const isLink = ref(false)
const isTable = ref(false)
const isImage = ref(false)
const isCodeBlockActive = ref(false)
const isYoutubeDialog = ref(false)
const activeImageWidth = ref<string | null>(null)
const activeImageAlign = ref<string | null>(null)
const activeImageAlt = ref("")
const activeCodeLanguage = ref("typescript")
const activeCodeText = ref("")
const canUndo = ref(false)
const canRedo = ref(false)
const activeTextColor = ref("")
const charCount = ref(0)
const wordCount = ref(0)
const readingMinutes = computed(() => Math.max(1, Math.ceil(charCount.value / 450)))

const runNoScroll = (fn: () => void) => {
  const scrollX = typeof window !== "undefined" ? window.scrollX : 0
  const scrollY = typeof window !== "undefined" ? window.scrollY : 0
  fn()
  if (typeof window !== "undefined") {
    requestAnimationFrame(() => {
      window.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" as ScrollBehavior })
    })
  }
}

// 화면이 준비되면 Tiptap 에디터 꺼내와서 준비
onMounted(() => {
  const editor = useTiptapEditor(toRef(props, "modelValue"), {
    profile: props.profile,
    onUpdate: (html) => emit("update:modelValue", html),
    onUploadImages: props.profile === "post" ? uploadEditorImages : undefined,
  })
  ed.value = editor

  bindEditor(editor, props.config)
  syncEditorState()
  editor.on("selectionUpdate", syncEditorState)
  editor.on("transaction", syncEditorState)
})

const uploadEditorImages = async (files: File[]) => {
  const sources = await uploadContentImages(files)
  if (sources.length > 0) toast(`✅ 본문에 이미지를 삽입하였습니다`)
  return sources
}

const syncEditorState = () => {
  if (!ed.value) return
  const editor = ed.value

  const block = editor.isActive("heading") ? "heading" : "paragraph"
  canAlign.value = editor.isActive(block)
  const alignment = editor.getAttributes(block).textAlign
  activeAlignment.value = canAlign.value
    ? (alignmentOptions.find((option) => option.value === alignment)?.value ?? "left")
    : null

  isBulletList.value = editor.isActive("bulletList")
  isOrderedList.value = editor.isActive("orderedList")
  isLink.value = editor.isActive("link")
  canUndo.value = editor.can().undo()
  canRedo.value = editor.can().redo()

  if (props.profile !== "post") return

  isHighlight.value = editor.isActive("highlight")
  isTable.value = editor.isActive("table")
  isImage.value = editor.isActive("image")
  isCodeBlockActive.value = editor.isActive("codeBlock")
  activeTextColor.value = String(getAttr("textStyle")?.color || "")

  if (isImage.value) {
    const imgAttrs = editor.getAttributes("image")
    activeImageWidth.value = typeof imgAttrs.width === "string" ? imgAttrs.width : null
    activeImageAlign.value = typeof imgAttrs.align === "string" ? imgAttrs.align : null
    activeImageAlt.value = typeof imgAttrs.alt === "string" ? imgAttrs.alt : ""
  }

  if (isCodeBlockActive.value) {
    const codeAttrs = editor.getAttributes("codeBlock")
    activeCodeLanguage.value =
      typeof codeAttrs.language === "string" && codeAttrs.language
        ? codeAttrs.language
        : "typescript"
    activeCodeText.value = editor.state.selection.$from.parent.textContent || ""
  }

  const activeLevel = ([1, 2, 3, 4] as const).find((level) =>
    editor.isActive("heading", { level }),
  )
  headingStyle.value = activeLevel ? String(activeLevel) : "0"

  const text = editor.getText().trim()
  charCount.value = text.length
  wordCount.value = text ? text.split(/\s+/).length : 0
}

const setAlignment = (alignment: TextAlignment) => {
  if (!canAlign.value) return
  runNoScroll(() => {
    ed.value?.chain().focus(undefined, { scrollIntoView: false }).setTextAlign(alignment).run()
  })
}

const changeHeading = (value: AcceptableValue) => {
  if (typeof value === "string") setHeadingStyle(value)
}

const toggleHighlight = () =>
  runNoScroll(() => {
    ed.value?.chain().focus(undefined, { scrollIntoView: false }).toggleHighlight().run()
  })

const toggleBulletList = () =>
  runNoScroll(() => {
    ed.value?.chain().focus(undefined, { scrollIntoView: false }).toggleBulletList().run()
  })

const toggleOrderedList = () =>
  runNoScroll(() => {
    ed.value?.chain().focus(undefined, { scrollIntoView: false }).toggleOrderedList().run()
  })

const insertHorizontalRule = () =>
  runNoScroll(() => {
    ed.value?.chain().focus(undefined, { scrollIntoView: false }).setHorizontalRule().run()
  })

const applyTextColor = (color: string) =>
  runNoScroll(() => {
    ed.value?.chain().focus(undefined, { scrollIntoView: false }).setColor(color).run()
  })

const clearTextColor = () =>
  runNoScroll(() => {
    ed.value?.chain().focus(undefined, { scrollIntoView: false }).unsetColor().run()
  })

const clearFormatting = () =>
  runNoScroll(() => {
    ed.value?.chain().focus(undefined, { scrollIntoView: false }).unsetAllMarks().clearNodes().run()
  })

const runUndo = () => runNoScroll(undo)
const runRedo = () => runNoScroll(redo)

// 에디터에 연결된 변수값이 업데이트 되면 에디터에서도 맞춰서 변경해주기
watch(
  () => props.modelValue,
  (value) => {
    if (ed.value && value !== ed.value.getHTML()) {
      ed.value.commands.setContent(value, { emitUpdate: false })
    }
  },
)

// 화면을 나가기 전에 에디터가 사용한 리소스 다시 회수하기
onBeforeUnmount(() => {
  ed.value?.off("selectionUpdate", syncEditorState)
  ed.value?.off("transaction", syncEditorState)
  ed.value?.destroy()
  bindEditor(null)
})

const {
  isBold,
  isItalic,
  isStrike,
  isBlockquote,
  isCode,
  isCodeBlock,
  isUploading,
  isAddLinkDialog,
  isImageUploadDialog,
  headingStyle,
  bindEditor,
  setHeadingStyle,
  uploadContentImages,
  toggleBold,
  toggleItalic,
  toggleStrike,
  toggleBlockquote,
  toggleCode,
  toggleCodeBlock,
  undo,
  redo,
  getAttr,
  selectTextColor,
} = useNuboEditorContext()
</script>
