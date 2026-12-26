<template>
  <Dialog v-model:open="open">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>{{ t(titleKey) }}</DialogTitle>
        <DialogDescription>{{ t("report.desc") }}</DialogDescription>
      </DialogHeader>
      <form class="grid gap-4" @submit.prevent="submit">
        <fieldset class="grid gap-1.5 sm:grid-cols-2">
          <legend class="mb-2 text-sm font-medium">{{ t("report.reasonLabel") }}</legend>
          <label
            v-for="option in reasons"
            :key="option.value"
            class="flex cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-sm transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring"
            :class="reason === option.value ? 'border-foreground/40 bg-accent' : 'border-border/80'"
          >
            <input v-model="reason" type="radio" name="report-reason" class="accent-foreground" :value="option.value" />
            {{ t(option.label) }}
          </label>
        </fieldset>
        <div class="space-y-1.5">
          <Label for="report-content">
            {{ reason === REPORT_REASON.OTHER ? t("report.detailRequired") : t("report.detailOptional") }}
          </Label>
          <Textarea
            id="report-content"
            v-model="content"
            maxlength="1000"
            class="min-h-24 resize-none"
            :placeholder="t('report.detailPlaceholder')"
          />
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" @click="open = false">{{ t("common.cancel") }}</Button>
          <Button type="submit" :disabled="!canSubmit || sending">
            <Spinner v-if="sending" />{{ t("report.submit") }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import { useReport } from "~/composables/useReport.client"
import type { MessageKey } from "~/locales"
import { REPORT_REASON, REPORT_TARGET, type ReportReason, type ReportTarget } from "~/types/moderation"

const props = defineProps<{ targetType: ReportTarget; targetUid: number }>()
const open = defineModel<boolean>("open", { default: false })
const { t } = useI18n()

const reasons: { value: ReportReason; label: MessageKey }[] = [
  { value: REPORT_REASON.SPAM, label: "report.reason1" },
  { value: REPORT_REASON.FRAUD, label: "report.reason2" },
  { value: REPORT_REASON.ABUSE, label: "report.reason3" },
  { value: REPORT_REASON.SEXUAL, label: "report.reason4" },
  { value: REPORT_REASON.PRIVACY, label: "report.reason5" },
  { value: REPORT_REASON.ILLEGAL, label: "report.reason6" },
  { value: REPORT_REASON.FALSE_INFO, label: "report.reason7" },
  { value: REPORT_REASON.OTHER, label: "report.reason0" },
]
const titleKey = computed<MessageKey>(() => {
  if (props.targetType === REPORT_TARGET.USER) return "report.titleUser"
  if (props.targetType === REPORT_TARGET.COMMENT) return "report.titleComment"
  if (props.targetType === REPORT_TARGET.CHAT) return "report.titleChat"
  if (props.targetType === REPORT_TARGET.STICKER) return "report.titleSticker"
  if (props.targetType === REPORT_TARGET.ITEM_REVIEW) return "report.titleItemReview"
  return "report.titlePost"
})
const reason = ref<ReportReason | null>(null)
const content = ref("")
const sending = ref(false)
const canSubmit = computed(
  () =>
    reason.value !== null &&
    (reason.value !== REPORT_REASON.OTHER || content.value.trim().length >= 2),
)

watch(open, (opened) => {
  if (!opened) return
  reason.value = null
  content.value = ""
})

const submit = async () => {
  if (!canSubmit.value || reason.value === null || sending.value) return
  sending.value = true
  try {
    const response = await useReport().reportContent({
      targetType: props.targetType,
      targetUid: props.targetUid,
      reason: reason.value,
      content: content.value.trim(),
    })
    if (!response.success) {
      toast.error(apiErrorText(response.error, t))
      return
    }
    toast.success(t("report.sent"))
    open.value = false
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    sending.value = false
  }
}
</script>
