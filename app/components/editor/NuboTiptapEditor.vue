<template>
  <ClientOnly>
    <RestrictionNotice :scopes="restrictionScopes" />
    <div
      v-if="ed"
      ref="editorShellRef"
      class="relative"
      :class="blocks ? '' : 'rounded-xl border border-border/80 bg-card transition-colors focus-within:border-foreground/30'"
    >
      <div
        v-if="isUploading && profile === 'post'"
        class="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-lg border border-border bg-background/95 px-3.5 py-2 text-xs font-medium shadow-lg backdrop-blur-md"
      >
        <Spinner />
        {{ t("editor.uploadingImage") }}
      </div>

      <div
        class="z-20 border-b border-border/75 bg-background/95 backdrop-blur-md"
        :class="[profile === 'post' ? 'sticky top-14' : '', blocks ? '' : 'rounded-t-xl']"
      >
        <div
          class="flex items-center gap-0.5 py-1.5"
          :class="blocks ? 'overflow-x-auto [scrollbar-width:none] *:shrink-0' : 'flex-wrap px-2'"
          role="toolbar"
          :aria-label="t('editor.toolbarAria')"
        >
          <div class="flex items-center gap-0.5">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              class="h-8 w-8 cursor-pointer p-0"
              :title="t('editor.undoTitle')"
              :aria-label="t('editor.undo')"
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
              :title="t('editor.redoTitle')"
              :aria-label="t('editor.redo')"
              :disabled="!canRedo"
              @mousedown.prevent
              @click="runRedo"
            >
              <RedoIcon class="size-4" />
            </Button>
          </div>

          <div class="mx-1 h-5 w-px bg-border/80" ></div>

          <template v-if="blocks">
            <Button type="button" size="sm" variant="ghost" class="h-8 w-8 cursor-pointer p-0" :title="t('block.insert')" :aria-label="t('block.insert')" @mousedown.prevent @click="blockLayer?.startHere()">
              <PlusIcon class="size-4" />
            </Button>
            <Button type="button" size="sm" variant="ghost" class="h-8 w-8 cursor-pointer p-0" :title="t('block.handle')" :aria-label="t('block.handle')" @mousedown.prevent @click="blockLayer?.menuHere($event.currentTarget as HTMLElement)">
              <LayoutListIcon class="size-4" />
            </Button>
          </template>

          <Select
            v-if="profile === 'post'"
            :model-value="headingStyle"
            @update:model-value="changeHeading"
          >
            <SelectTrigger
              class="h-8 w-24 cursor-pointer border-border/70 bg-transparent px-2.5 text-xs shadow-none"
              :aria-label="t('editor.paragraphStyle')"
            >
              <SelectValue :placeholder="t('editor.stylePlaceholder')" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="0" :selected="!ed.isActive('heading')">{{ t("editor.bodyText") }}</SelectItem>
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
              :title="t('editor.boldTitle')"
              :aria-label="t('editor.bold')"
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
              :title="t('editor.italicTitle')"
              :aria-label="t('editor.italic')"
              @mousedown.prevent
              @click="runNoScroll(toggleItalic)"
            >
              <ItalicIcon class="size-4" />
            </Button>

            <Button
              v-if="!blocks"
              type="button"
              size="sm"
              :variant="isStrike ? 'secondary' : 'ghost'"
              class="h-8 w-8 cursor-pointer p-0"
              :title="t('editor.strike')"
              :aria-label="t('editor.strike')"
              @mousedown.prevent
              @click="runNoScroll(() => toggleStrike())"
            >
              <StrikethroughIcon class="size-4" />
            </Button>

            <Button
              v-if="profile === 'post' && !blocks"
              type="button"
              size="sm"
              :variant="isHighlight ? 'secondary' : 'ghost'"
              class="h-8 w-8 cursor-pointer p-0"
              :title="t('editor.highlight')"
              :aria-label="t('editor.highlight')"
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
                  :title="t('editor.textColor')"
                  :aria-label="t('editor.textColor')"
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
                <p class="mb-2 text-[11px] font-medium text-muted-foreground">{{ t("editor.textColor") }}</p>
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
                    <span>{{ t("editor.customColor") }}</span>
                    <input
                      type="color"
                      class="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                      :value="activeTextColor || '#000000'"
                      :aria-label="t('editor.selectTextColor')"
                      @input="selectTextColor"
                    />
                  </label>
                  <button
                    type="button"
                    class="cursor-pointer text-xs text-muted-foreground hover:text-foreground"
                    @mousedown.prevent
                    @click="clearTextColor"
                  >
                    {{ t("editor.defaultColor") }}
                  </button>
                </div>
              </PopoverContent>
            </Popover>

            <Button
              v-if="profile === 'post' && !blocks"
              type="button"
              size="sm"
              variant="ghost"
              class="h-8 w-8 cursor-pointer p-0 text-muted-foreground hover:text-foreground"
              :title="t('editor.clearFormat')"
              :aria-label="t('editor.clearFormat')"
              @mousedown.prevent
              @click="clearFormatting"
            >
              <RemoveFormattingIcon class="size-4" />
            </Button>
          </div>

          <div class="mx-1 h-5 w-px bg-border/80" ></div>

          <div class="flex items-center gap-0.5" role="group" :aria-label="t('editor.textAlign')">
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
              :title="t('editor.bulletList')"
              :aria-label="t('editor.bulletList')"
              @mousedown.prevent
              @click="toggleBulletList"
            >
              <ListIcon class="size-4" />
            </Button>

            <Button
              v-if="!blocks"
              type="button"
              size="sm"
              :variant="isOrderedList ? 'secondary' : 'ghost'"
              class="h-8 w-8 cursor-pointer p-0"
              :title="t('editor.orderedList')"
              :aria-label="t('editor.orderedList')"
              @mousedown.prevent
              @click="toggleOrderedList"
            >
              <ListOrderedIcon class="size-4" />
            </Button>

            <Button
              v-if="!blocks"
              type="button"
              size="sm"
              :variant="isBlockquote ? 'secondary' : 'ghost'"
              class="h-8 w-8 cursor-pointer p-0"
              :title="t('editor.blockquote')"
              :aria-label="t('editor.blockquote')"
              @mousedown.prevent
              @click="runNoScroll(toggleBlockquote)"
            >
              <QuoteIcon class="size-4" />
            </Button>

            <Button
              v-if="profile === 'post' && !blocks"
              type="button"
              size="sm"
              variant="ghost"
              class="h-8 w-8 cursor-pointer p-0"
              :title="t('editor.horizontalRule')"
              :aria-label="t('editor.horizontalRule')"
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
              :title="t('editor.addLink')"
              :aria-label="t('editor.addLink')"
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
              :title="t('editor.insertImage')"
              :aria-label="t('editor.insertImage')"
              @mousedown.prevent
              @click="isImageUploadDialog = true"
            >
              <ImageIcon class="size-4" />
            </Button>

            <Button
              v-if="profile === 'post' && !blocks"
              type="button"
              size="sm"
              variant="ghost"
              class="h-8 w-8 cursor-pointer p-0"
              :title="t('editor.insertYoutube')"
              :aria-label="t('editor.insertYoutube')"
              @mousedown.prevent
              @click="isYoutubeDialog = true"
            >
              <YoutubeIcon class="size-4" />
            </Button>

            <Button
              v-if="!blocks"
              type="button"
              size="sm"
              :variant="isCode ? 'secondary' : 'ghost'"
              class="h-8 w-8 cursor-pointer p-0"
              :title="t('editor.inlineCode')"
              :aria-label="t('editor.inlineCode')"
              @mousedown.prevent
              @click="runNoScroll(toggleCode)"
            >
              <CodeIcon class="size-4" />
            </Button>

            <Button
              v-if="profile === 'post' && !blocks"
              type="button"
              size="sm"
              :variant="isCodeBlock ? 'secondary' : 'ghost'"
              class="h-8 w-8 cursor-pointer p-0"
              :title="t('editor.codeBlock')"
              :aria-label="t('editor.codeBlock')"
              @mousedown.prevent
              @click="runNoScroll(toggleCodeBlock)"
            >
              <SquareCodeIcon class="size-4" />
            </Button>

            <NuboEditorTableMenu
              v-if="profile === 'post' && !blocks"
              :editor="ed"
              :active="isTable"
            />
          </div>

          <template v-if="hasAi">
            <div class="mx-1 h-5 w-px bg-border/80" ></div>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              class="h-8 cursor-pointer gap-1.5 px-2.5 text-xs font-medium text-primary hover:bg-accent hover:text-primary"
              :title="t('editor.aiDrawerTitle')"
              :aria-label="t('editor.aiButton')"
              @mousedown.prevent
              @click="openAiDrawer('outline')"
            >
              <SparklesIcon class="size-3.5" />
              <span class="hidden sm:inline">{{ t("editor.aiButton") }}</span>
            </Button>
          </template>
        </div>

        <NuboEditorTableBar v-if="profile === 'post' && isTable" :editor="ed" />
        <NuboEditorImageBar
          v-else-if="profile === 'post' && isImage"
          :editor="ed"
          :width="activeImageWidth"
          :align="activeImageAlign"
          :alt="activeImageAlt"
          :src="activeImageSrc"
          :captioned="imagePlace.captioned"
          :in-row="imagePlace.inRow"
          :joinable="imagePlace.joinable"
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
        :has-ai="hasAi"
        @open-link="isAddLinkDialog = true"
        @open-ai-polish="openAiPolishFromSelection"
      />

      <EditorContent
        :editor="ed as unknown as Editor"
        class="tiptap focus:outline-none"
        :class="[blocks ? 'nubo-blocks py-5' : 'px-4 py-4 sm:px-5 sm:py-5', profile === 'post' ? 'min-h-72' : 'min-h-28']"
        :style="blocks ? { '--placeholder': JSON.stringify(t('block.placeholder')) } : undefined"
      />

      <BlockLayer
        v-if="blocks"
        ref="blockLayer"
        :editor="ed as unknown as Editor"
        :container="editorShellRef"
        @photo="isImageUploadDialog = true"
        @video="isYoutubeDialog = true"
      />

      <div
        v-if="profile === 'post'"
        class="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 py-2 text-[11px] text-muted-foreground"
        :class="blocks ? '' : 'rounded-b-xl bg-surface/50 px-3.5'"
      >
        <div class="flex items-center gap-3 tabular-nums">
          <span>{{ t("editor.charCount", { count: charCount.toLocaleString() }) }}</span>
          <span>·</span>
          <span>{{ t("editor.wordCount", { count: wordCount.toLocaleString() }) }}</span>
          <span>·</span>
          <span>{{ t("editor.readingMinutes", { min: readingMinutes }) }}</span>
        </div>
        <div class="flex items-center gap-2">
          <span v-if="isTable" class="font-medium text-foreground">{{ t("editor.tableEditMode") }}</span>
          <span v-else-if="isImage" class="font-medium text-foreground">{{ t("editor.imageEditMode") }}</span>
          <span v-else-if="isCodeBlockActive" class="font-medium text-foreground">
            {{ t("editor.codeSnippetMode", { lang: getCodeLanguageLabel(activeCodeLanguage) }) }}
          </span>
          <span class="hidden sm:inline">{{ t("editor.supportHint") }}</span>
          <Button
            v-if="hasAi"
            type="button"
            size="sm"
            variant="outline"
            class="h-6 cursor-pointer gap-1 px-2 text-[11px] font-medium text-foreground"
            @click="openAiDrawer('review')"
          >
            <SparklesIcon class="size-3 text-primary" />
            <span>{{ t("editor.aiReviewButton") }}</span>
          </Button>
        </div>
      </div>

      <NuboEditorLinkDialog />
      <NuboEditorImageDialog v-if="profile === 'post'" />
      <NuboEditorYoutubeDialog v-if="profile === 'post'" v-model:open="isYoutubeDialog" :editor="ed" />
      <NuboEditorAiDrawer
        v-if="hasAi"
        v-model:open="isAiDrawerOpen"
        :editor="ed"
        :initial-tab="aiInitialTab"
        :initial-selection="aiInitialSelection"
        :selection-range="aiSelectionRange"
      />
    </div>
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
  LayoutList as LayoutListIcon,
  Link as LinkIcon,
  List as ListIcon,
  ListOrdered as ListOrderedIcon,
  Minus as MinusIcon,
  Palette as PaletteIcon,
  Plus as PlusIcon,
  Quote as QuoteIcon,
  Redo as RedoIcon,
  RemoveFormatting as RemoveFormattingIcon,
  Sparkles as SparklesIcon,
  SquareCode as SquareCodeIcon,
  Strikethrough as StrikethroughIcon,
  Undo as UndoIcon,
  Youtube as YoutubeIcon,
} from "lucide-vue-next"
import type { AiAssistAction } from "~/types/ai"
import RestrictionNotice from "~/components/moderation/RestrictionNotice.vue"
import { BOARD, type BoardConfig } from "~/types/board"
import { SANCTION, type SanctionScope } from "~/types/moderation"
import type { EditorProfile } from "~/types/editor"
import { getCodeLanguageLabel } from "~/composables/useShiki"
import { useNuboEditorContext } from "~/providers/contexts/editor"
import { canJoinPhotos, isInPhotoRow } from "~/utils/editorBlocks"
import type { AcceptableValue } from "reka-ui"
import BlockLayer from "./BlockLayer.vue"
import NuboEditorAiDrawer from "./NuboEditorAiDrawer.vue"
import NuboEditorBubbleBar from "./NuboEditorBubbleBar.vue"
import NuboEditorCodeBar from "./NuboEditorCodeBar.vue"
import NuboEditorImageBar from "./NuboEditorImageBar.vue"
import NuboEditorImageDialog from "./NuboEditorImageDialog.vue"
import NuboEditorLinkDialog from "./NuboEditorLinkDialog.vue"
import NuboEditorTableBar from "./NuboEditorTableBar.vue"
import NuboEditorTableMenu from "./NuboEditorTableMenu.vue"
import NuboEditorYoutubeDialog from "./NuboEditorYoutubeDialog.vue"

const props = withDefaults(
  // blocks: 블로그의 글쓰기. 테두리 없이 쓰고 블록 메뉴와 왼쪽 단추를 켠다.
  defineProps<{ modelValue: string; config: BoardConfig; profile?: EditorProfile; blocks?: boolean }>(),
  { profile: "post" },
)
const emit = defineEmits<{ (e: "update:modelValue", value: string): void }>()

const { t } = useI18n()
const restrictionScopes = computed<SanctionScope[]>(() => {
  if (props.profile === "comment") return [SANCTION.COMMENT]
  return props.config.type === BOARD.TRADE ? [SANCTION.POST, SANCTION.TRADE] : [SANCTION.POST]
})
// 글쓰기 AI는 게시판에 쓰는 글에만 쓴다.
const hasAi = computed(() => props.profile === "post" && props.config.uid > 0 && !props.config.anonymous)
const ed = shallowRef<Editor | null>(null)
const editorShellRef = ref<HTMLElement | null>(null)

type TextAlignment = "left" | "center" | "right" | "justify"
const alignmentOptions = computed(() => [
  { value: "left" as const, label: t("editor.alignLeft"), icon: AlignLeft },
  { value: "center" as const, label: t("editor.alignCenter"), icon: AlignCenter },
  { value: "right" as const, label: t("editor.alignRight"), icon: AlignRight },
  { value: "justify" as const, label: t("editor.alignJustify"), icon: AlignJustify },
])

const textColorSwatches = computed(() => [
  { label: t("editor.colorBlack"), value: "#18181b" },
  { label: t("editor.colorGray"), value: "#71717a" },
  { label: t("editor.colorRed"), value: "#dc2626" },
  { label: t("editor.colorOrange"), value: "#ea580c" },
  { label: t("editor.colorGreen"), value: "#16a34a" },
  { label: t("editor.colorBlue"), value: "#2563eb" },
])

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
const blockLayer = ref<InstanceType<typeof BlockLayer> | null>(null)
const isAiDrawerOpen = ref(false)
const aiInitialTab = ref<AiAssistAction>("review")
const aiInitialSelection = ref("")
const aiSelectionRange = ref<{ from: number; to: number } | null>(null)

const openAiDrawer = (tab: AiAssistAction) => {
  aiInitialTab.value = tab
  aiInitialSelection.value = ""
  aiSelectionRange.value = null
  isAiDrawerOpen.value = true
}

const openAiPolishFromSelection = () => {
  if (!ed.value) return
  const { from, to, empty } = ed.value.state.selection
  aiInitialTab.value = "polish"
  if (!empty && from !== to) {
    aiInitialSelection.value = ed.value.state.doc.textBetween(from, to, "\n").trim()
    aiSelectionRange.value = { from, to }
  } else {
    aiInitialSelection.value = ""
    aiSelectionRange.value = null
  }
  isAiDrawerOpen.value = true
}
const activeImageWidth = ref<string | null>(null)
const activeImageAlign = ref<string | null>(null)
const activeImageAlt = ref("")
const activeImageSrc = ref("")
const imagePlace = reactive({ captioned: false, inRow: false, joinable: false })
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
  if (sources.length > 0) toast(`✅ ${t("editor.imageInsertedToast")}`)
  return sources
}

const syncEditorState = () => {
  if (!ed.value) return
  const editor = ed.value

  const block = editor.isActive("heading") ? "heading" : "paragraph"
  canAlign.value = editor.isActive(block)
  const alignment = editor.getAttributes(block).textAlign
  activeAlignment.value = canAlign.value
    ? (alignmentOptions.value.find((option) => option.value === alignment)?.value ?? "left")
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
    activeImageSrc.value = typeof imgAttrs.src === "string" ? imgAttrs.src : ""
    imagePlace.captioned = editor.state.selection.$from.parent.type.name === "figure"
    imagePlace.inRow = isInPhotoRow(editor.state)
    imagePlace.joinable = canJoinPhotos(editor.state)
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
