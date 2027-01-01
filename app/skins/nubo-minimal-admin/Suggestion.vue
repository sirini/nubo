<template>
  <div class="space-y-6 p-5 sm:p-6">
    <div class="space-y-1">
      <h2 class="text-base font-semibold tracking-[-0.02em]">{{ t("adminSuggestion.title") }}</h2>
      <p class="max-w-3xl text-xs leading-relaxed text-muted-foreground">{{ t("adminSuggestion.desc") }}</p>
    </div>

    <section v-if="enabled !== null" class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl border border-border/80 bg-card p-5">
      <div class="min-w-0 flex-1 basis-72 space-y-1">
        <Label for="suggestion-enabled" class="text-sm font-semibold">{{ t("adminSuggestion.enabled") }}</Label>
        <p class="max-w-3xl text-xs leading-5 text-muted-foreground">{{ enabled ? t("adminSuggestion.enabledOn") : t("adminSuggestion.enabledOff") }}</p>
      </div>
      <Switch id="suggestion-enabled" :model-value="enabled" :disabled="busy" @update:model-value="setEnabled" />
    </section>

    <div class="flex flex-wrap gap-1.5">
      <Button v-for="option in filters" :key="option" size="sm" :variant="status === option ? 'default' : 'outline'" :aria-pressed="status === option" @click="show(option)">{{ t(SUGGESTION_STATUS_LABEL[option]) }}</Button>
    </div>

    <ul v-if="items.length" class="space-y-3">
      <li v-for="item in items" :key="item.uid" class="rounded-xl border border-border/80 bg-card p-5">
        <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <NuxtLink :to="item.target" target="_blank" class="font-semibold underline-offset-4 hover:underline">{{ recoverChars(item.title) }}</NuxtLink>
          <span class="text-xs text-muted-foreground">{{ t(SUGGESTION_KIND_LABEL[item.kind]) }}, <NuxtLink :to="`/user/${item.user.uid}`" class="underline underline-offset-2">{{ recoverChars(item.user.name) }}</NuxtLink>, {{ dateFull(item.created) }}</span>
        </div>
        <p class="mt-3 whitespace-pre-line break-words text-sm leading-6">{{ recoverChars(item.content) }}</p>
        <a v-if="item.source" class="mt-2 block break-all text-xs text-muted-foreground underline underline-offset-2" :href="recoverChars(item.source)" target="_blank" rel="noopener noreferrer nofollow">{{ recoverChars(item.source) }}</a>
        <p v-if="item.answer" class="mt-2 break-words text-xs leading-5 text-muted-foreground">{{ t("suggestion.answer", { answer: recoverChars(item.answer) }) }}</p>
        <div class="mt-4 flex flex-wrap justify-end gap-1.5">
          <Button v-for="choice in choices.filter((value) => value.status !== item.status)" :key="choice.status" size="sm" :variant="choice.variant" :disabled="busy" @click="ask(item, choice.status)">{{ t(choice.label) }}</Button>
        </div>
      </li>
    </ul>
    <p v-else-if="ready" class="py-12 text-center text-sm text-muted-foreground">{{ t("adminSuggestion.empty") }}</p>
    <div v-if="pageCount > 1" class="flex items-center justify-center gap-3">
      <Button size="sm" variant="outline" :disabled="page <= 1" @click="load(page - 1)">{{ t("board.prevPage") }}</Button>
      <span class="nubo-meta">{{ page }} / {{ pageCount }}</span>
      <Button size="sm" variant="outline" :disabled="page >= pageCount" @click="load(page + 1)">{{ t("board.nextPage") }}</Button>
    </div>

    <Dialog v-model:open="asking">
      <DialogContent class="sm:max-w-md">
        <form class="grid gap-4" @submit.prevent="submit">
          <DialogHeader>
            <DialogTitle>{{ isDecline ? t("adminSuggestion.declineTitle") : chosen ? t(chosen.label) : "" }}</DialogTitle>
            <DialogDescription>{{ isDecline ? t("adminSuggestion.declineDesc") : t("adminSuggestion.answerHint") }}</DialogDescription>
          </DialogHeader>
          <div class="space-y-1.5">
            <Label for="suggestion-answer">{{ t("adminSuggestion.answer") }}</Label>
            <Textarea id="suggestion-answer" v-model="answer" rows="3" maxlength="300" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" @click="asking = false">{{ t("common.cancel") }}</Button>
            <Button type="submit" :disabled="busy || (isDecline && answer.trim().length < 2)">{{ chosen ? t(chosen.label) : "" }}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import type { Resp } from "~/types/common"
import { SUGGESTION_STATUS, type Suggestion, type SuggestionStatus } from "~/types/suggestion"

defineOptions({ name: "NuboMinimalAdminSuggestion" })

const LIMIT = 20
const { t } = useI18n()
const { loadList, loadSetting, review, saveSetting } = useSuggestion()
const filters = Object.values(SUGGESTION_STATUS)
const choices = [
  { status: SUGGESTION_STATUS.DECLINED, label: "adminSuggestion.decline", variant: "outline" },
  { status: SUGGESTION_STATUS.APPLIED, label: "adminSuggestion.apply", variant: "outline" },
  { status: SUGGESTION_STATUS.ACCEPTED, label: "adminSuggestion.accept", variant: "default" },
] as const
const enabled = ref<boolean | null>(null)
const status = ref<SuggestionStatus>(SUGGESTION_STATUS.PENDING)
const items = ref<Suggestion[]>([])
const page = ref(1)
const total = ref(0)
const pageCount = computed(() => Math.max(1, Math.ceil(total.value / LIMIT)))
const ready = ref(false)
const busy = ref(false)
const asking = ref(false)
const target = ref<{ uid: number; status: SuggestionStatus } | null>(null)
const answer = ref("")
const chosen = computed(() => choices.find((choice) => choice.status === target.value?.status))
const isDecline = computed(() => target.value?.status === SUGGESTION_STATUS.DECLINED)

const run = async <T,>(work: () => Promise<Resp<T>>) => {
  busy.value = true
  try {
    const response = await work()
    if (response.success) return response
    toast.error(apiErrorText(response.error, t))
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    busy.value = false
  }
}
const load = async (next = 1) => {
  const response = await run(() => loadList(status.value, next))
  if (response) {
    items.value = response.result.items
    total.value = response.result.total
    page.value = next
  }
  ready.value = true
}
const show = (next: SuggestionStatus) => {
  status.value = next
  ready.value = false
  items.value = []
  return load()
}
const ask = (item: Suggestion, next: SuggestionStatus) => {
  target.value = { uid: item.uid, status: next }
  answer.value = recoverChars(item.answer)
  asking.value = true
}
const submit = async () => {
  const chosenTarget = target.value
  if (!chosenTarget || !(await run(() => review(chosenTarget.uid, chosenTarget.status, answer.value.trim())))) return
  asking.value = false
  toast.success(t("adminSuggestion.done"))
  await load()
}
const setEnabled = async (value: boolean) => {
  const response = await run(() => saveSetting(value))
  if (response) enabled.value = response.result.enabled
}
onMounted(async () => {
  const response = await run(loadSetting)
  if (response) enabled.value = response.result.enabled
  await load()
})
</script>
