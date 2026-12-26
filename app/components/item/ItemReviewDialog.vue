<template>
  <Dialog :open="Boolean(target)" @update:open="(open) => !open && !saving && (target = null)">
    <DialogContent class="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
      <form class="grid gap-5" @submit.prevent="save">
        <DialogHeader>
          <DialogTitle>{{ t("itemReview.dialogTitle", { name: target ? itemTitle(target) : "" }) }}</DialogTitle>
          <DialogDescription>{{ t("itemReview.dialogDesc") }}</DialogDescription>
        </DialogHeader>
        <p v-if="!ready" class="flex justify-center py-10"><Spinner /></p>
        <template v-else>
          <fieldset v-for="choice in choices" :key="choice.label">
            <legend class="text-sm font-medium">{{ choice.label }}</legend>
            <div class="mt-2 flex flex-wrap gap-1.5">
              <Button
                v-for="option in choice.options"
                :key="option.label"
                type="button"
                size="sm"
                :variant="option.on ? 'default' : 'outline'"
                :aria-pressed="option.on"
                @click="option.pick"
              >{{ option.label }}</Button>
            </div>
          </fieldset>
          <fieldset>
            <legend class="text-sm font-medium">{{ t("itemReview.boughtLabel") }}</legend>
            <div class="mt-2 grid grid-cols-2 gap-2">
              <CommonVSelect v-model="year" class="w-full" :options="years" :aria-label="t('itemReview.boughtYear')" />
              <CommonVSelect v-if="year" v-model="month" class="w-full" :options="months" :aria-label="t('itemReview.boughtMonth')" />
            </div>
          </fieldset>
          <div class="space-y-1.5">
            <Label for="item-review-detail">{{ t("itemReview.detail") }}</Label>
            <Input id="item-review-detail" v-model="form.detail" :maxlength="ITEM_REVIEW_DETAIL" :placeholder="t('itemReview.detailHint')" />
          </div>
          <div v-for="field in fields" :key="field.key" class="space-y-1.5">
            <Label :for="`item-review-${field.key}`">{{ field.label }}</Label>
            <Textarea :id="`item-review-${field.key}`" v-model="form[field.key]" rows="3" :maxlength="ITEM_REVIEW_TEXT" :placeholder="field.hint" />
          </div>
        </template>
        <DialogFooter>
          <Button type="button" variant="outline" :disabled="saving" @click="target = null">{{ t("common.cancel") }}</Button>
          <Button type="submit" :disabled="!ready || saving"><Spinner v-if="saving" />{{ t("common.save") }}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import { ITEM_REVIEW_DETAIL, ITEM_REVIEW_STATUS, ITEM_REVIEW_TEXT, type ItemReviewInput, type ItemReviewTarget } from "~/types/item"
import { itemTitle, satisfactionKeys } from "~/utils/item"

const target = defineModel<ItemReviewTarget | null>("target", { required: true })
const emit = defineEmits<{ saved: [] }>()
const { t, locale } = useI18n()
const { kinds, loadKinds } = useItemKinds()
const { loadOwnReview, saveReview } = useItem()
const ready = ref(false)
const saving = ref(false)
const empty = (): ItemReviewInput => ({ status: ITEM_REVIEW_STATUS.USING, satisfaction: 0, bought: "", detail: "", reason: "", good: "", bad: "", answers: [] })
const form = reactive(empty())
const year = ref(0)
const month = ref(0)
// 고른 답. 질문과 답을 이어 하나의 열쇠로 쓴다.
const picked = ref(new Set<string>())
const keyOf = (question: string, option: string) => `${question}\n${option}`

const questions = computed(() => kinds.value.find((kind) => kind.uid === target.value?.kind.uid)?.questions ?? [])
const choices = computed(() => [
  {
    label: t("itemReview.statusLabel"),
    options: ([["itemReview.using", ITEM_REVIEW_STATUS.USING], ["itemReview.past", ITEM_REVIEW_STATUS.PAST]] as const).map(([label, value]) => ({
      label: t(label), on: form.status === value, pick: () => { form.status = value },
    })),
  },
  {
    label: t("itemReview.satisfactionLabel"),
    options: satisfactionKeys.map((label, index) => ({
      label: t(label), on: form.satisfaction === index + 1, pick: () => { form.satisfaction = form.satisfaction === index + 1 ? 0 : index + 1 },
    })),
  },
  ...questions.value.map((question) => ({
    label: recoverChars(question.name),
    options: question.options.map((option) => {
      const key = keyOf(question.name, option)
      return { label: recoverChars(option), on: picked.value.has(key), pick: () => { if (!picked.value.delete(key)) picked.value.add(key) } }
    }),
  })),
])
const fields = computed(() => [
  { key: "reason" as const, label: t("itemReview.reason"), hint: t("itemReview.reasonHint") },
  { key: "good" as const, label: t("itemReview.good"), hint: "" },
  { key: "bad" as const, label: t("itemReview.bad"), hint: "" },
])
const thisYear = new Date().getFullYear()
const years = computed(() => [
  { label: t("itemReview.unknown"), value: 0 },
  ...Array.from({ length: thisYear - 1989 }, (_, index) => ({ label: String(thisYear - index), value: thisYear - index })),
])
const months = computed(() => [
  { label: t("itemReview.unknown"), value: 0 },
  ...Array.from({ length: year.value === thisYear ? new Date().getMonth() + 1 : 12 }, (_, index) => ({
    label: new Intl.DateTimeFormat(locale.value, { month: "long", timeZone: "UTC" }).format(Date.UTC(2000, index, 1)), value: index + 1,
  })),
])
watch(months, (list) => { if (month.value >= list.length) month.value = 0 })

watch(
  target,
  async (item) => {
    if (!item) return
    ready.value = false
    Object.assign(form, empty())
    picked.value = new Set()
    year.value = month.value = 0
    try {
      const [response] = await Promise.all([loadOwnReview(item.uid), loadKinds()])
      if (target.value?.uid !== item.uid) return
      if (!response.success) throw new Error(response.error)
      const saved = response.result
      if (saved) {
        const { status, satisfaction } = saved
        Object.assign(form, { status, satisfaction, detail: recoverChars(saved.detail), reason: recoverChars(saved.reason), good: recoverChars(saved.good), bad: recoverChars(saved.bad) })
        const [boughtYear = 0, boughtMonth = 0] = saved.bought.split("-").map(Number)
        year.value = boughtYear
        month.value = boughtMonth
        picked.value = new Set(saved.answers.flatMap((answer) => answer.options.map((option) => keyOf(answer.name, option))))
      }
      ready.value = true
    } catch (e) {
      // 이미 쓴 후기를 불러오지 못한 채 저장하면 내용을 덮으므로 창을 닫는다.
      if (target.value?.uid !== item.uid) return
      toast.error(apiErrorText(e, t))
      target.value = null
    }
  },
  { immediate: true },
)

const save = async () => {
  if (!target.value || !ready.value || saving.value) return
  saving.value = true
  try {
    const response = await saveReview(target.value.uid, {
      ...form,
      bought: year.value ? `${year.value}${month.value ? `-${String(month.value).padStart(2, "0")}` : ""}` : "",
      answers: questions.value.flatMap(({ name, options }) => {
        const chosen = options.filter((option) => picked.value.has(keyOf(name, option)))
        return chosen.length ? [{ name: recoverChars(name), options: chosen.map(recoverChars) }] : []
      }),
    })
    if (!response.success) throw new Error(response.error)
    toast.success(t("itemReview.saved"))
    target.value = null
    emit("saved")
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    saving.value = false
  }
}
</script>
