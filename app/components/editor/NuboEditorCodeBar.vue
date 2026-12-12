<template>
  <div class="border-t border-border/60 bg-surface/80">
    <div
      class="flex flex-wrap items-center gap-1.5 px-2.5 py-1.5 text-xs"
      role="toolbar"
      :aria-label="t('editor.codeBarAria')"
    >
      <span class="mr-1 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
        <SquareCodeIcon class="size-3.5" /> {{ t("editor.codeSnippetTitle") }}
      </span>

      <Select :model-value="normalizedLanguage" @update:model-value="changeLanguage">
        <SelectTrigger
          class="h-7 w-36 cursor-pointer border-border/70 bg-background px-2 text-xs shadow-none"
          :aria-label="t('editor.codeLangAria')"
        >
          <SelectValue :placeholder="t('editor.codeLangPlaceholder')" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem
              v-for="lang in CODE_LANGUAGE_OPTIONS"
              :key="lang.value"
              :value="lang.value"
            >
              {{ lang.label }}
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>

      <Button
        type="button"
        size="sm"
        :variant="showPreview ? 'secondary' : 'ghost'"
        class="h-7 cursor-pointer gap-1 px-2 text-xs"
        :title="t('editor.shikiPreviewTitle')"
        :aria-label="t('editor.shikiPreviewTitle')"
        @mousedown.prevent
        @click="togglePreview"
      >
        <SparklesIcon class="size-3.5" />
        <span>{{ showPreview ? t("editor.shikiPreviewClose") : t("editor.shikiPreviewOpen") }}</span>
      </Button>

      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="h-7 cursor-pointer gap-1 px-2 text-xs"
        :title="t('editor.copyCode')"
        :aria-label="t('editor.copyCode')"
        @mousedown.prevent
        @click="copyCode"
      >
        <CheckIcon v-if="copied" class="size-3.5 text-foreground" />
        <CopyIcon v-else class="size-3.5" />
        <span class="hidden sm:inline">{{ copied ? t("common.copied") : t("common.copy") }}</span>
      </Button>

      <Button
        type="button"
        size="sm"
        variant="ghost"
        class="ml-auto h-7 cursor-pointer gap-1 px-2 text-xs text-muted-foreground hover:text-destructive"
        :title="t('editor.unwrapCodeBlock')"
        :aria-label="t('editor.unwrapCodeBlock')"
        @mousedown.prevent
        @click="exitCodeBlock"
      >
        <XIcon class="size-3.5" />
        <span class="hidden sm:inline">{{ t("editor.unwrapCodeBlockShort") }}</span>
      </Button>
    </div>

    <div
      v-if="showPreview"
      class="border-t border-border/60 bg-background/95 px-3.5 py-3"
      :aria-label="t('editor.shikiPreviewAreaAria')"
    >
      <div class="mb-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
        <span>{{ t("editor.shikiPreviewLabel", { lang: getCodeLanguageLabel(normalizedLanguage) }) }}</span>
        <span v-if="previewLoading">{{ t("editor.rendering") }}</span>
      </div>
      <!-- eslint-disable-next-line vue/no-v-html -->
      <div class="nubo overflow-x-auto rounded-lg" v-html="highlightedHtml"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Editor } from "@tiptap/vue-3"
import type { AcceptableValue } from "reka-ui"
import {
  Check as CheckIcon,
  Copy as CopyIcon,
  Sparkles as SparklesIcon,
  SquareCode as SquareCodeIcon,
  X as XIcon,
} from "lucide-vue-next"
import {
  CODE_LANGUAGE_OPTIONS,
  getCodeLanguageLabel,
  highlightCode,
  normalizeCodeLanguage,
} from "~/composables/useShiki"

const props = defineProps<{
  editor: Editor
  language: string
  codeText: string
}>()
const { t } = useI18n()

const normalizedLanguage = computed(() => normalizeCodeLanguage(props.language || "typescript"))
const showPreview = ref(false)
const previewLoading = ref(false)
const highlightedHtml = ref("")
const copied = ref(false)

const renderPreview = async () => {
  if (!showPreview.value) return
  previewLoading.value = true
  try {
    highlightedHtml.value = await highlightCode(props.codeText || "", normalizedLanguage.value)
  } finally {
    previewLoading.value = false
  }
}

watch([showPreview, () => props.codeText, normalizedLanguage], () => {
  if (showPreview.value) void renderPreview()
})

const togglePreview = () => {
  showPreview.value = !showPreview.value
}

const changeLanguage = (value: AcceptableValue) => {
  if (typeof value !== "string") return
  const scrollX = typeof window !== "undefined" ? window.scrollX : 0
  const scrollY = typeof window !== "undefined" ? window.scrollY : 0
  props.editor
    .chain()
    .focus(undefined, { scrollIntoView: false })
    .updateAttributes("codeBlock", { language: value })
    .run()
  if (typeof window !== "undefined") {
    requestAnimationFrame(() => {
      window.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" as ScrollBehavior })
    })
  }
}

const copyCode = async () => {
  if (!props.codeText || typeof navigator === "undefined" || !navigator.clipboard) return
  try {
    await navigator.clipboard.writeText(props.codeText)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1500)
  } catch {
    copied.value = false
  }
}

const exitCodeBlock = () => {
  const scrollX = typeof window !== "undefined" ? window.scrollX : 0
  const scrollY = typeof window !== "undefined" ? window.scrollY : 0
  props.editor.chain().focus(undefined, { scrollIntoView: false }).toggleCodeBlock().run()
  if (typeof window !== "undefined") {
    requestAnimationFrame(() => {
      window.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" as ScrollBehavior })
    })
  }
}
</script>
