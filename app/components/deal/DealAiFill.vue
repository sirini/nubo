<template>
  <section v-if="cost !== undefined" class="space-y-3 rounded-lg border border-border/70 bg-surface/60 p-3 sm:p-4" aria-labelledby="deal-ai-title">
    <div>
      <h3 id="deal-ai-title" class="flex items-center gap-1.5 text-sm font-medium">
        <SparklesIcon class="size-4 text-primary" /> {{ t("deal.aiTitle") }}
      </h3>
      <p class="mt-1 text-xs leading-5 text-muted-foreground">{{ t("deal.aiHint") }}</p>
    </div>

    <Textarea
      v-model="note"
      maxlength="4000"
      class="min-h-16 resize-y text-sm"
      :aria-label="t('deal.aiNote')"
      :placeholder="t('deal.aiNote')"
      @paste="pasteImage"
    />

    <div v-if="image" class="flex items-center gap-3">
      <img :src="image" :alt="t('deal.aiShot')" class="h-16 max-w-32 rounded-md border border-border/70 bg-background object-contain" />
      <Button type="button" variant="ghost" size="sm" @click="image = ''">{{ t("deal.aiShotRemove") }}</Button>
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <Button type="button" size="sm" :disabled="!canRun" @click="run">
        <Spinner v-if="running" /><SparklesIcon v-else class="size-4" />
        {{ running ? t("deal.aiRunning") : t("deal.aiRun") }}
        <span class="opacity-80">{{ cost > 0 ? t("editor.aiStatusCost", { cost }) : t("editor.aiStatusFree") }}</span>
      </Button>
      <Button type="button" variant="outline" size="sm" :disabled="running" @click="picker?.click()">
        <ImagePlusIcon class="size-4" /> {{ t("deal.aiShotAdd") }}
      </Button>
      <input ref="picker" type="file" accept="image/*" class="hidden" @change="pickImage" />
      <span class="text-xs text-muted-foreground">{{ t("deal.aiPoint", { point: status?.userPoint ?? 0 }) }}</span>
    </div>
    <p v-if="blocked" class="text-xs leading-5 text-muted-foreground" role="status">{{ blocked }}</p>

    <div v-if="result" class="space-y-2 border-t border-border/70 pt-3 text-xs leading-5" role="status">
      <p>{{ filledText ? t("deal.aiFilled", { fields: filledText }) : t("deal.aiNothing") }}</p>
      <p v-if="!(editor.deal.price > 0)" class="text-muted-foreground">{{ t("deal.aiNoPrice") }}</p>
      <div v-if="result.warnings.length" class="rounded-md border border-destructive/40 bg-destructive/5 p-2.5">
        <p class="font-medium">{{ t("deal.aiWarnings") }}</p>
        <ul class="mt-1 list-disc space-y-0.5 pl-4">
          <li v-for="(warning, index) in result.warnings" :key="index">{{ warning }}</li>
        </ul>
      </div>
      <p class="text-muted-foreground">{{ t("deal.aiCheck") }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ImagePlusIcon, SparklesIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import type { MessageKey } from "~/locales"
import type { AiDealResult, AiEditorStatus } from "~/types/ai"
import { toLocalInput } from "~/utils/deal"
import {
  applyCleanLinks,
  describeDeal,
  fillFromAi,
  highlightsHtml,
  shrinkScreenshot,
  type DealFilled,
} from "~/utils/dealFill"

const { t, locale } = useI18n()
const editor = useEditorStore()
const auth = useAuthStore()
const status = ref<AiEditorStatus | null>(null)
const note = ref("")
const image = ref("")
const running = ref(false)
const result = ref<AiDealResult | null>(null)
const filled = ref<DealFilled[]>([])
const picker = useTemplateRef<HTMLInputElement>("picker")
let left = false

const labels: Record<DealFilled, MessageKey> = {
  title: "board.titleLabel",
  shop: "deal.shop",
  price: "deal.price",
  originalPrice: "deal.originalPrice",
  coupon: "deal.coupon",
  ends: "deal.ends",
  previewTitle: "deal.previewTitle",
  previewDescription: "deal.previewDescription",
  previewImage: "deal.aiImage",
  affiliate: "deal.affiliateShort",
  content: "board.contentLabel",
  tags: "board.tags",
}
// 입력란 이름 뒤의 "(선택)"은 빼고 보여 준다.
const filledText = computed(() =>
  filled.value.map((field) => t(labels[field]).replace(/\s*\([^)]*\)$/, "")).join(", "),
)

// AI가 꺼져 있거나 이 기능을 모르는 서버라면 undefined가 되어 화면에 나타나지 않는다.
const cost = computed(() =>
  status.value?.enabled && status.value.providerConfigured ? status.value.pointCosts.deal : undefined,
)
const blocked = computed(() => {
  const now = status.value
  if (!now || cost.value === undefined) return ""
  if (now.unavailableReason === "budget_exhausted") return t("deal.aiBudget")
  if (now.unavailableReason === "daily_limit") return t("deal.aiDaily")
  return now.userPoint < cost.value
    ? t("editor.aiLowPointTitle", { need: cost.value, have: now.userPoint })
    : ""
})
const canRun = computed(
  () =>
    !running.value && !blocked.value && Boolean(status.value?.available) &&
    Boolean(editor.deal.url || editor.deal.officialUrl || note.value.trim() || image.value),
)

const loadStatus = async () => {
  try {
    const response = await useAiAssist().getEditorAiStatus()
    if (response.success) status.value = response.result
  } catch {
    // 상태를 모르면 기능을 보여 주지 않는다. 직접 입력하는 데는 지장이 없다.
  }
}
onMounted(loadStatus)
onBeforeUnmount(() => (left = true))

const setImage = async (file?: File | null) => {
  if (!file) return
  try {
    image.value = await shrinkScreenshot(file)
  } catch {
    toast.error(t("deal.aiShotFailed"))
  }
}
const pickImage = async (event: Event) => {
  const input = event.target as HTMLInputElement
  await setImage(input.files?.[0])
  input.value = ""
}
const pasteImage = (event: ClipboardEvent) => {
  const file = [...(event.clipboardData?.files ?? [])].find((item) => item.type.startsWith("image/"))
  if (!file) return
  event.preventDefault()
  void setImage(file)
}

const apply = (found: AiDealResult, sent: { url: string; officialUrl: string }) => {
  const fields: DealFilled[] = []
  if (!editor.title.trim() && found.title) {
    editor.title = found.title.slice(0, 200)
    fields.push("title")
  }
  applyCleanLinks(editor.deal, sent, found)
  fields.push(...fillFromAi(editor.deal, found))
  const body = highlightsHtml(found.highlights)
  if (body && !editor.hasMeaningfulContent(editor.content)) {
    editor.content = body
    fields.push("content")
  }
  if (!editor.tags.length && !editor.tag.trim() && found.tags.length) {
    editor.tag = found.tags.map((tag) => tag.replace(/[\s,]+/g, "")).join(" ")
    editor.addTag()
    if (editor.tags.length) fields.push("tags")
  }
  // 아이템을 새로 등록할 때 정확한 이름을 다시 찾아 적지 않게 한다.
  if (found.model) editor.itemHint = { brand: found.brand, name: found.model }
  filled.value = fields
  result.value = found
}

const run = async () => {
  const { url, officialUrl } = editor.deal
  running.value = true
  try {
    const response = await useAiAssist().requestAiAssist({
      boardUid: editor.config.uid,
      action: "deal",
      locale: locale.value,
      title: editor.title,
      content: editor.content,
      deal: {
        url,
        officialUrl,
        note: note.value.trim(),
        image: image.value,
        current: describeDeal(editor.deal, editor.linkedItems),
        now: toLocalInput(Date.now()),
      },
    })
    if (response.success && status.value) {
      const { remainingPoint } = response.result
      status.value.userPoint = remainingPoint
      if (auth.user.uid > 0) auth.user.point = remainingPoint
    }
    // 기다리는 동안 글쓰기를 떠났다면 다음에 쓸 글에 섞이지 않게 버린다.
    if (left) return
    if (!response.success || !response.result.deal) {
      toast.error(apiErrorText(response.error, t))
    } else {
      apply(response.result.deal, { url, officialUrl })
    }
    await loadStatus()
  } catch (e) {
    if (!left) toast.error(apiErrorText(e, t))
  } finally {
    running.value = false
  }
}
</script>
