<template>
  <ul v-if="drafts?.length" class="divide-y divide-border/70">
    <li v-for="draft in drafts" :key="draft.uid" class="flex items-center gap-2 py-1">
      <button type="button" class="min-h-12 min-w-0 flex-1 cursor-pointer py-2 text-left text-sm hover:underline" @click="emit('open', draft)">
        <span class="block truncate font-medium">{{ recoverChars(draft.title) || t("draft.untitled") }}</span>
        <span class="nubo-meta block truncate">{{ recoverChars(draft.boardName) }} · {{ dateFull(draft.modified) }}{{ draft.uid === edit.draftUid ? ` · ${t("draft.current")}` : "" }}</span>
        <span v-if="draft.publishAt" class="mt-0.5 flex items-center gap-1.5 text-xs text-foreground"><CalendarClockIcon class="size-3.5" />{{ t("publish.willPublish", { time: dateMinute(draft.publishAt) }) }}</span>
        <span v-else-if="draft.publishError" class="mt-0.5 block text-xs leading-5 text-destructive">{{ t("publish.failed", { reason: apiErrorText(draft.publishError, t) }) }}</span>
      </button>
      <Button v-if="draft.publishAt" type="button" variant="ghost" size="sm" class="shrink-0 text-xs" @click="cancelPublish(draft)">{{ t("publish.cancel") }}</Button>
      <Button type="button" variant="ghost" size="icon" class="size-9 shrink-0 text-muted-foreground" :aria-label="t('draft.removeAria', { title: recoverChars(draft.title) || t('draft.untitled') })" @click="remove(draft)">
        <Trash2Icon class="size-4" />
      </Button>
    </li>
  </ul>
  <p v-else class="py-10 text-center text-sm text-muted-foreground">{{ failure || t(drafts ? "draft.empty" : "common.loading") }}</p>
</template>

<script setup lang="ts">
import { CalendarClockIcon, Trash2Icon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import type { SavedDraft } from "~/types/feed"

// 임시 저장한 글과 예약한 글
const drafts = defineModel<SavedDraft[] | null>({ default: null })
const emit = defineEmits<{ open: [draft: SavedDraft] }>()

const { t } = useI18n()
const edit = useEditorStore()
const { loadDrafts, publishDraft, removeDraft } = usePostTools()
const failure = ref("")

const load = async () => {
  failure.value = ""
  try {
    const response = await loadDrafts()
    if (response.success) drafts.value = response.result
    else failure.value = apiErrorText(response.error, t)
  } catch (e) {
    failure.value = apiErrorText(e, t)
  }
}
onMounted(load)

const change = async (job: Promise<{ success: boolean; error: string }>, done: () => void) => {
  try {
    const response = await job
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    done()
    await load()
  } catch (e) {
    toast.error(apiErrorText(e, t))
  }
}
const remove = (draft: SavedDraft) => change(removeDraft(draft.uid), () => draft.uid === edit.draftUid && edit.forgetDraft())
const cancelPublish = (draft: SavedDraft) =>
  change(publishDraft(draft.uid, 0), () => {
    if (draft.uid === edit.draftUid) edit.draftPublishAt = 0
    toast.success(t("publish.cancelled"))
  })
</script>
