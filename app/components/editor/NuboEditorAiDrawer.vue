<template>
  <Sheet :open="open" @update:open="emit('update:open', $event)">
    <SheetContent
      side="right"
      class="flex w-full flex-col gap-0 p-0 sm:max-w-lg"
    >
      <SheetHeader class="border-b border-border/75 px-5 py-4 text-left">
        <div class="flex items-center gap-2">
          <SparklesIcon class="size-4 text-primary" />
          <SheetTitle class="text-sm font-semibold tracking-[-0.015em]">
            {{ t("editor.aiDrawerTitle") }}
          </SheetTitle>
        </div>
        <SheetDescription class="text-xs leading-relaxed text-muted-foreground">
          {{ t("editor.aiDrawerDesc") }}
        </SheetDescription>

        <div
          v-if="status"
          class="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/70 bg-surface/75 px-3 py-2 text-xs"
        >
          <div class="flex items-center gap-2 tabular-nums">
            <CoinsIcon class="size-3.5 text-muted-foreground" />
            <span class="text-muted-foreground">{{ t("editor.aiStatusPoint") }}</span>
            <span class="font-semibold text-foreground">{{ status.userPoint.toLocaleString() }}pt</span>
          </div>
          <span class="text-[11px] text-muted-foreground tabular-nums">
            {{
              status.dailyLimit > 0
                ? t("editor.aiStatusDailyLeft", { count: status.dailyRemaining })
                : t("editor.aiStatusDailyUnlimited")
            }}
          </span>
        </div>
      </SheetHeader>

      <div class="flex-1 overflow-y-auto px-5 py-4">
        <div v-if="isLoadingStatus" class="flex items-center gap-2 py-8 text-xs text-muted-foreground">
          <Spinner />
          <span>{{ t("common.loading") }}</span>
        </div>

        <template v-else-if="status && !status.available">
          <div class="rounded-xl border border-border/80 bg-surface/70 p-4 text-sm">
            <p class="font-semibold text-foreground">
              {{
                status.unavailableReason === "budget_exhausted"
                  ? t("editor.aiBudgetExhaustedTitle")
                  : status.unavailableReason === "daily_limit"
                    ? t("editor.aiDailyLimitTitle")
                    : t("editor.aiDisabledTitle")
              }}
            </p>
            <p class="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {{
                status.unavailableReason === "budget_exhausted"
                  ? t("editor.aiBudgetExhaustedDesc")
                  : status.unavailableReason === "daily_limit"
                    ? t("editor.aiDailyLimitDesc")
                    : t("editor.aiDisabledDesc")
              }}
            </p>
          </div>
        </template>

        <template v-else-if="status">
          <div
            class="mb-4 grid grid-cols-3 gap-1 rounded-lg border border-border/70 bg-surface/70 p-1"
            role="tablist"
          >
            <button
              v-for="tab in tabs"
              :key="tab.value"
              type="button"
              role="tab"
              :aria-selected="activeTab === tab.value"
              class="flex cursor-pointer flex-col items-center justify-center rounded-md px-2 py-2 text-xs font-medium transition-colors"
              :class="
                activeTab === tab.value
                  ? 'bg-background text-foreground shadow-2xs ring-1 ring-border/70'
                  : 'text-muted-foreground hover:text-foreground'
              "
              @click="activeTab = tab.value"
            >
              <span>{{ tab.label }}</span>
              <span class="mt-0.5 text-[10px] font-normal text-muted-foreground tabular-nums">
                {{ tab.cost > 0 ? t("editor.aiStatusCost", { cost: tab.cost }) : t("editor.aiStatusFree") }}
              </span>
            </button>
          </div>

          <div
            v-if="hasInsufficientPoints"
            class="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 text-xs"
          >
            <p class="font-semibold text-foreground">
              {{
                t("editor.aiLowPointTitle", {
                  need: activePointCost,
                  have: status.userPoint,
                })
              }}
            </p>
            <p class="mt-1 leading-relaxed text-muted-foreground">
              {{
                t("editor.aiLowPointDesc", {
                  reward: status.reactionRewardPoint > 0 ? status.reactionRewardPoint : 2,
                })
              }}
            </p>
          </div>

          <!-- Tab 1: Outline (Blank-page helper) -->
          <div v-if="activeTab === 'outline'" class="space-y-4">
            <div class="space-y-1.5">
              <label class="text-xs font-medium text-foreground">
                {{ t("editor.aiOutlineTopicLabel") }}
              </label>
              <Input
                v-model="outlineTopic"
                :placeholder="t('editor.aiOutlineTopicPlaceholder')"
                class="h-9 text-sm"
              />
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-medium text-foreground">
                {{ t("editor.aiOutlineMemoLabel") }}
              </label>
              <Textarea
                v-model="outlineMemo"
                rows="4"
                :placeholder="t('editor.aiOutlineMemoPlaceholder')"
                class="resize-none text-sm leading-relaxed"
              />
            </div>

            <Button
              type="button"
              class="w-full cursor-pointer gap-2"
              :disabled="isRunning || hasInsufficientPoints || (!outlineTopic.trim() && !outlineMemo.trim())"
              @click="runOutline"
            >
              <Spinner v-if="isRunning" />
              <SparklesIcon v-else class="size-4" />
              <span>{{ isRunning ? t("editor.aiRunning") : t("editor.aiOutlineRun") }}</span>
            </Button>

            <div v-if="outlineResult" class="space-y-4 pt-2">
              <div v-if="outlineResult.titles.length > 0" class="space-y-2">
                <p class="nubo-kicker">{{ t("editor.aiOutlineTitles") }}</p>
                <div class="space-y-1.5">
                  <div
                    v-for="(titleIdea, idx) in outlineResult.titles"
                    :key="idx"
                    class="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-surface/55 px-3 py-2 text-xs"
                  >
                    <span class="min-w-0 flex-1 text-foreground">{{ titleIdea }}</span>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      class="h-7 shrink-0 cursor-pointer px-2 text-[11px]"
                      @click="applyTitle(titleIdea)"
                    >
                      {{ t("editor.aiApplyTitle") }}
                    </Button>
                  </div>
                </div>
              </div>

              <div v-if="outlineResult.outline.length > 0" class="space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <p class="nubo-kicker">{{ t("editor.aiOutlineSections") }}</p>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    class="h-7 cursor-pointer px-2.5 text-[11px]"
                    @click="insertOutline(outlineResult.outline)"
                  >
                    {{ t("editor.aiInsertOutline") }}
                  </Button>
                </div>
                <div class="space-y-2">
                  <div
                    v-for="(sec, idx) in outlineResult.outline"
                    :key="idx"
                    class="rounded-lg border border-border/70 bg-card px-3 py-2.5"
                  >
                    <p class="text-xs font-semibold text-foreground">{{ idx + 1 }}. {{ sec.heading }}</p>
                    <p v-if="sec.hint" class="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {{ sec.hint }}
                    </p>
                  </div>
                </div>
              </div>

              <div v-if="outlineResult.openingIdeas.length > 0" class="space-y-2">
                <p class="nubo-kicker">{{ t("editor.aiOutlineOpenings") }}</p>
                <div class="space-y-2">
                  <div
                    v-for="(idea, idx) in outlineResult.openingIdeas"
                    :key="idx"
                    class="space-y-2 rounded-lg border border-border/70 bg-surface/55 p-3 text-xs"
                  >
                    <p class="leading-relaxed text-foreground">{{ idea }}</p>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      class="h-7 cursor-pointer px-2 text-[11px]"
                      @click="insertOpening(idea)"
                    >
                      {{ t("editor.aiInsertOpening") }}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Tab 2: Draft Review -->
          <div v-else-if="activeTab === 'review'" class="space-y-4">
            <p class="text-xs leading-relaxed text-muted-foreground">
              {{ t("editor.aiReviewIntro") }}
            </p>

            <Button
              type="button"
              class="w-full cursor-pointer gap-2"
              :disabled="isRunning || hasInsufficientPoints"
              @click="runReview"
            >
              <Spinner v-if="isRunning" />
              <SparklesIcon v-else class="size-4" />
              <span>{{ isRunning ? t("editor.aiRunning") : t("editor.aiReviewRun") }}</span>
            </Button>

            <div v-if="reviewResult" class="space-y-4 pt-2">
              <div
                v-if="reviewResult.encouragement"
                class="rounded-xl border border-border/80 bg-surface/80 p-3.5 text-xs"
              >
                <p class="font-semibold text-foreground">{{ t("editor.aiReviewEncouragement") }}</p>
                <p class="mt-1 leading-relaxed text-muted-foreground">{{ reviewResult.encouragement }}</p>
              </div>

              <div v-if="reviewResult.summary" class="space-y-1">
                <p class="nubo-kicker">{{ t("editor.aiReviewSummary") }}</p>
                <p class="text-xs leading-relaxed text-foreground">{{ reviewResult.summary }}</p>
              </div>

              <div class="space-y-2">
                <p class="nubo-kicker">{{ t("editor.aiReviewSpelling") }}</p>
                <p
                  v-if="reviewResult.spellingFixes.length === 0"
                  class="rounded-lg border border-border/60 bg-surface/40 px-3 py-2.5 text-xs text-muted-foreground"
                >
                  {{ t("editor.aiReviewNoSpelling") }}
                </p>
                <div v-else class="space-y-2">
                  <div
                    v-for="(fix, idx) in reviewResult.spellingFixes"
                    :key="idx"
                    class="space-y-2 rounded-lg border border-border/70 bg-card p-3 text-xs"
                  >
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="rounded bg-destructive/10 px-1.5 py-0.5 text-destructive line-through">
                        {{ fix.original }}
                      </span>
                      <ArrowRightIcon class="size-3 text-muted-foreground" />
                      <span class="rounded bg-emerald-500/10 px-1.5 py-0.5 font-medium text-emerald-700 dark:text-emerald-400">
                        {{ fix.suggestion }}
                      </span>
                    </div>
                    <p v-if="fix.reason" class="text-[11px] leading-relaxed text-muted-foreground">
                      {{ fix.reason }}
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      :variant="appliedFixIndexes.has(idx) ? 'secondary' : 'outline'"
                      class="h-7 cursor-pointer px-2.5 text-[11px]"
                      :disabled="appliedFixIndexes.has(idx)"
                      @click="applySpellingFix(idx, fix)"
                    >
                      <CheckIcon v-if="appliedFixIndexes.has(idx)" class="mr-1 size-3" />
                      {{
                        appliedFixIndexes.has(idx)
                          ? t("editor.aiReviewApplied")
                          : t("editor.aiReviewApplyFix")
                      }}
                    </Button>
                  </div>
                </div>
              </div>

              <div v-if="reviewResult.structureTips.length > 0" class="space-y-2">
                <p class="nubo-kicker">{{ t("editor.aiReviewStructure") }}</p>
                <ul class="space-y-1.5 text-xs leading-relaxed text-foreground">
                  <li
                    v-for="(tip, idx) in reviewResult.structureTips"
                    :key="idx"
                    class="rounded-lg border border-border/60 bg-surface/50 px-3 py-2"
                  >
                    {{ tip }}
                  </li>
                </ul>
              </div>

              <div v-if="reviewResult.titleSuggestions.length > 0" class="space-y-2">
                <p class="nubo-kicker">{{ t("editor.aiReviewTitles") }}</p>
                <div class="space-y-1.5">
                  <div
                    v-for="(candidate, idx) in reviewResult.titleSuggestions"
                    :key="idx"
                    class="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-surface/55 px-3 py-2 text-xs"
                  >
                    <span class="min-w-0 flex-1 text-foreground">{{ candidate }}</span>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      class="h-7 shrink-0 cursor-pointer px-2 text-[11px]"
                      @click="applyTitle(candidate)"
                    >
                      {{ t("editor.aiApplyTitle") }}
                    </Button>
                  </div>
                </div>
              </div>

              <div v-if="reviewResult.tagSuggestions.length > 0" class="space-y-2">
                <p class="nubo-kicker">{{ t("editor.aiReviewTags") }}</p>
                <div class="flex flex-wrap gap-1.5">
                  <button
                    v-for="(tagName, idx) in reviewResult.tagSuggestions"
                    :key="idx"
                    type="button"
                    class="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border/80 bg-surface px-2.5 py-1 text-xs text-foreground transition-colors hover:bg-accent"
                    @click="addSuggestedTag(tagName)"
                  >
                    <span>#{{ tagName.replace(/^#+/, "") }}</span>
                    <PlusIcon class="size-3 text-muted-foreground" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Tab 3: Polish Selection -->
          <div v-else class="space-y-4">
            <div class="space-y-1.5">
              <label class="text-xs font-medium text-foreground">
                {{ t("editor.aiPolishSelectionLabel") }}
              </label>
              <Textarea
                v-model="polishInput"
                rows="4"
                :placeholder="t('editor.aiPolishSelectionPlaceholder')"
                class="resize-none text-sm leading-relaxed"
              />
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-medium text-foreground">
                {{ t("editor.aiPolishToneLabel") }}
              </label>
              <div class="grid grid-cols-2 gap-1.5">
                <Button
                  v-for="tone in toneOptions"
                  :key="tone.value"
                  type="button"
                  size="sm"
                  :variant="polishTone === tone.value ? 'secondary' : 'outline'"
                  class="h-8 cursor-pointer text-xs"
                  @click="polishTone = tone.value"
                >
                  {{ tone.label }}
                </Button>
              </div>
            </div>

            <Button
              type="button"
              class="w-full cursor-pointer gap-2"
              :disabled="isRunning || hasInsufficientPoints || !polishInput.trim()"
              @click="runPolish"
            >
              <Spinner v-if="isRunning" />
              <SparklesIcon v-else class="size-4" />
              <span>{{ isRunning ? t("editor.aiRunning") : t("editor.aiPolishRun") }}</span>
            </Button>

            <div v-if="polishResult" class="space-y-2.5 pt-2">
              <p class="nubo-kicker">{{ t("editor.aiPolishResultLabel") }}</p>
              <div class="rounded-xl border border-border/80 bg-card p-3.5 text-sm leading-relaxed text-foreground">
                {{ polishResult.polished }}
              </div>
              <p v-if="polishResult.note" class="text-xs text-muted-foreground">
                {{ polishResult.note }}
              </p>
              <div class="flex flex-wrap gap-2 pt-1">
                <Button
                  v-if="savedSelectionRange"
                  type="button"
                  size="sm"
                  class="cursor-pointer text-xs"
                  @click="replaceSelectionWithPolish"
                >
                  {{ t("editor.aiPolishReplace") }}
                </Button>
                <Button
                  v-else
                  type="button"
                  size="sm"
                  class="cursor-pointer text-xs"
                  @click="insertPolishedText"
                >
                  {{ t("editor.aiPolishInsert") }}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  class="cursor-pointer text-xs"
                  @click="copyPolished"
                >
                  <CopyIcon class="mr-1.5 size-3.5" />
                  {{ t("editor.aiPolishCopy") }}
                </Button>
              </div>
            </div>
          </div>
        </template>
      </div>
    </SheetContent>
  </Sheet>
</template>

<script setup lang="ts">
import type { Editor } from "@tiptap/vue-3"
import {
  ArrowRightIcon,
  CheckIcon,
  CoinsIcon,
  CopyIcon,
  PlusIcon,
  SparklesIcon,
} from "lucide-vue-next"
import { toast } from "vue-sonner"
import type {
  AiAssistAction,
  AiEditorStatus,
  AiOutlineResult,
  AiOutlineSection,
  AiPolishResult,
  AiPolishTone,
  AiReviewResult,
  AiSpellingFix,
} from "~/types/ai"
import { BOARD_PREFIX } from "~/types/board"
import { CODE } from "~/types/common"
import {
  buildOutlineHtml,
  escapeAiHtml,
  mergeSuggestedTag,
  replaceFirstPhraseInHtml,
} from "~/utils/aiAssist"

const props = defineProps<{
  open: boolean
  editor: Editor | null
  initialTab?: AiAssistAction
  initialSelection?: string
  selectionRange?: { from: number; to: number } | null
}>()

const emit = defineEmits<{
  (e: "update:open", value: boolean): void
}>()

const { t, locale } = useI18n()
const edit = useEditorStore()
const auth = useAuthStore()
const { getEditorAiStatus, requestAiAssist } = useAiAssist()

const activeTab = ref<AiAssistAction>(props.initialTab || "review")
const isLoadingStatus = ref(false)
const isRunning = ref(false)
const status = ref<AiEditorStatus | null>(null)

const outlineTopic = ref("")
const outlineMemo = ref("")
const outlineResult = ref<AiOutlineResult | null>(null)

const reviewResult = ref<AiReviewResult | null>(null)
const appliedFixIndexes = ref<Set<number>>(new Set())

const polishInput = ref("")
const polishTone = ref<AiPolishTone>("warm")
const polishResult = ref<AiPolishResult | null>(null)
const savedSelectionRange = ref<{ from: number; to: number } | null>(null)

const tabs = computed(() => [
  {
    value: "outline" as const,
    label: t("editor.aiTabOutline"),
    cost: status.value?.pointCosts.outline ?? 0,
  },
  {
    value: "review" as const,
    label: t("editor.aiTabReview"),
    cost: status.value?.pointCosts.review ?? 0,
  },
  {
    value: "polish" as const,
    label: t("editor.aiTabPolish"),
    cost: status.value?.pointCosts.polish ?? 0,
  },
])

const toneOptions = computed(() => [
  { value: "warm" as const, label: t("editor.aiToneWarm") },
  { value: "essay" as const, label: t("editor.aiToneEssay") },
  { value: "informative" as const, label: t("editor.aiToneInformative") },
  { value: "concise" as const, label: t("editor.aiToneConcise") },
])

const activePointCost = computed(() => {
  if (!status.value) return 0
  return status.value.pointCosts[activeTab.value] ?? 0
})

const hasInsufficientPoints = computed(() => {
  if (!status.value) return false
  return activePointCost.value > 0 && status.value.userPoint < activePointCost.value
})

const loadStatus = async () => {
  isLoadingStatus.value = true
  try {
    const resp = await getEditorAiStatus()
    if (resp.success) {
      status.value = resp.result
      if (auth.user.uid > 0) {
        auth.user.point = resp.result.userPoint
      }
    }
  } finally {
    isLoadingStatus.value = false
  }
}

watch(
  () => props.open,
  async (isOpen) => {
    if (!isOpen) return
    if (props.initialTab) activeTab.value = props.initialTab
    if (!outlineTopic.value && edit.title.trim()) {
      outlineTopic.value = edit.title.trim()
    }
    if (props.initialSelection && props.initialSelection.trim()) {
      polishInput.value = props.initialSelection.trim()
      savedSelectionRange.value = props.selectionRange ?? null
    } else if (props.editor && !props.editor.state.selection.empty) {
      const { from, to } = props.editor.state.selection
      const selected = props.editor.state.doc.textBetween(from, to, "\n").trim()
      if (selected) {
        polishInput.value = selected
        savedSelectionRange.value = { from, to }
      }
    }
    await loadStatus()
  },
)

const boardTypeName = computed(() => BOARD_PREFIX[edit.config.type] || "Board")

const syncUsageAfterSuccess = (remainingPoint: number, dailyRemaining: number) => {
  if (status.value) {
    status.value.userPoint = remainingPoint
    if (status.value.dailyLimit > 0 && dailyRemaining >= 0) {
      status.value.dailyRemaining = dailyRemaining
      status.value.dailyUsed = Math.max(0, status.value.dailyLimit - dailyRemaining)
      if (dailyRemaining === 0) {
        status.value.available = false
        status.value.unavailableReason = "daily_limit"
      }
    }
  }
  if (auth.user.uid > 0) {
    auth.user.point = remainingPoint
  }
}

const handleAiError = async (code: number, errorMessage: string) => {
  if (code === CODE.AI_BUDGET_EXHAUSTED || code === CODE.AI_DISABLED || code === CODE.RATE_LIMITED || code === CODE.INSUFFICIENT_POINT) {
    await loadStatus()
    return
  }
  toast.error(t("editor.aiFailed", { error: errorMessage }))
}

const runOutline = async () => {
  isRunning.value = true
  try {
    const resp = await requestAiAssist({
      boardUid: edit.config.uid,
      action: "outline",
      locale: locale.value,
      boardType: boardTypeName.value,
      topic: outlineTopic.value.trim(),
      memo: outlineMemo.value.trim(),
    })
    if (!resp.success) {
      await handleAiError(resp.code, resp.error)
      return
    }
    outlineResult.value = resp.result.outline ?? null
    syncUsageAfterSuccess(resp.result.remainingPoint, resp.result.dailyRemaining)
  } finally {
    isRunning.value = false
  }
}

const runReview = async () => {
  const plainText = props.editor?.getText().trim() || ""
  if (!plainText) {
    toast.warning(t("editor.aiReviewEmptyDraft"))
    return
  }
  isRunning.value = true
  appliedFixIndexes.value = new Set()
  try {
    const resp = await requestAiAssist({
      boardUid: edit.config.uid,
      action: "review",
      locale: locale.value,
      boardType: boardTypeName.value,
      title: edit.title,
      content: edit.content,
      tags: [...edit.tags],
    })
    if (!resp.success) {
      await handleAiError(resp.code, resp.error)
      return
    }
    reviewResult.value = resp.result.review ?? null
    syncUsageAfterSuccess(resp.result.remainingPoint, resp.result.dailyRemaining)
  } finally {
    isRunning.value = false
  }
}

const runPolish = async () => {
  if (!polishInput.value.trim()) return
  isRunning.value = true
  try {
    const resp = await requestAiAssist({
      boardUid: edit.config.uid,
      action: "polish",
      locale: locale.value,
      boardType: boardTypeName.value,
      selectedText: polishInput.value.trim(),
      tone: polishTone.value,
    })
    if (!resp.success) {
      await handleAiError(resp.code, resp.error)
      return
    }
    polishResult.value = resp.result.polish ?? null
    syncUsageAfterSuccess(resp.result.remainingPoint, resp.result.dailyRemaining)
  } finally {
    isRunning.value = false
  }
}

const applyTitle = (titleText: string) => {
  edit.title = titleText
  toast.success(t("editor.aiTitleAppliedToast"))
}

const addSuggestedTag = (tagName: string) => {
  edit.tags = mergeSuggestedTag(edit.tags, tagName)
  toast.success(t("editor.aiTagAddedToast"))
}

const insertOutline = (sections: AiOutlineSection[]) => {
  if (!props.editor) return
  const html = buildOutlineHtml(sections)
  if (!html) return
  props.editor.chain().focus().insertContent(html).run()
  toast.success(t("editor.aiOutlineInsertedToast"))
}

const insertOpening = (sentence: string) => {
  if (!props.editor) return
  props.editor.chain().focus().insertContent(`<p>${escapeAiHtml(sentence)}</p>`).run()
  toast.success(t("editor.aiOpeningInsertedToast"))
}

const applySpellingFix = (index: number, fix: AiSpellingFix) => {
  if (!props.editor) return
  const currentHtml = props.editor.getHTML()
  const { html, replaced } = replaceFirstPhraseInHtml(currentHtml, fix.original, fix.suggestion)
  if (!replaced) {
    toast.warning(t("editor.aiReviewFixNotFound"))
    return
  }
  props.editor.commands.setContent(html, { emitUpdate: true })
  const next = new Set(appliedFixIndexes.value)
  next.add(index)
  appliedFixIndexes.value = next
  toast.success(t("editor.aiFixAppliedToast"))
}

const replaceSelectionWithPolish = () => {
  if (!props.editor || !polishResult.value || !savedSelectionRange.value) return
  props.editor
    .chain()
    .focus()
    .insertContentAt(savedSelectionRange.value, polishResult.value.polished)
    .run()
  savedSelectionRange.value = null
  toast.success(t("editor.aiReplacedToast"))
}

const insertPolishedText = () => {
  if (!props.editor || !polishResult.value) return
  props.editor
    .chain()
    .focus()
    .insertContent(`<p>${escapeAiHtml(polishResult.value.polished)}</p>`)
    .run()
  toast.success(t("editor.aiReplacedToast"))
}

const copyPolished = async () => {
  if (!polishResult.value || typeof navigator === "undefined" || !navigator.clipboard) return
  await navigator.clipboard.writeText(polishResult.value.polished)
  toast.success(t("editor.aiCopiedToast"))
}
</script>
