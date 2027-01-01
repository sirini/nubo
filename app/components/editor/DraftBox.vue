<template>
  <div class="flex flex-wrap items-center gap-2">
    <Button v-if="edit.isLoadDraft" type="button" variant="outline" size="sm" @click="edit.loadDraft()">{{ t("board.restoreDraft") }}</Button>
    <!-- 익명 게시판의 글은 서버에 보관하지 않는다. -->
    <Button v-if="!edit.config.anonymous" type="button" variant="outline" size="sm" :disabled="edit.draftState === 'saving'" @click="edit.keepDraft()">{{ t("draft.save") }}</Button>
    <Sheet v-if="!edit.config.anonymous" v-model:open="isOpen">
      <SheetTrigger as-child>
        <Button type="button" variant="ghost" size="sm">{{ t("draft.list") }}</Button>
      </SheetTrigger>
      <SheetContent class="flex w-full flex-col gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{{ t("draft.list") }}</SheetTitle>
          <SheetDescription>{{ t("draft.desc") }}</SheetDescription>
        </SheetHeader>
        <ul v-if="drafts?.length" class="min-h-0 flex-1 divide-y divide-border/70 overflow-y-auto px-4">
          <li v-for="draft in drafts" :key="draft.uid" class="flex items-center gap-2 py-1">
            <button type="button" class="min-h-12 min-w-0 flex-1 cursor-pointer py-2 text-left text-sm hover:underline" @click="open(draft)">
              <span class="block truncate font-medium">{{ recoverChars(draft.title) || t("draft.untitled") }}</span>
              <span class="nubo-meta block truncate">{{ recoverChars(draft.boardName) }} · {{ dateFull(draft.modified) }}{{ draft.uid === edit.draftUid ? ` · ${t("draft.current")}` : "" }}</span>
            </button>
            <Button type="button" variant="ghost" size="icon" class="size-9 shrink-0 text-muted-foreground" :aria-label="t('draft.removeAria', { title: recoverChars(draft.title) || t('draft.untitled') })" @click="remove(draft)">
              <Trash2Icon class="size-4" />
            </Button>
          </li>
        </ul>
        <p v-else class="px-4 py-10 text-center text-sm text-muted-foreground">{{ failure || t(drafts ? "draft.empty" : "common.loading") }}</p>
      </SheetContent>
    </Sheet>
    <span class="nubo-meta" aria-live="polite">{{ status }}</span>
  </div>
</template>

<script setup lang="ts">
import { Trash2Icon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import type { SavedDraft } from "~/types/feed"

// 쓰다 만 글을 저장하고 다시 연다. 서버에 두므로 다른 기기에서도 보인다.
const { t } = useI18n()
const edit = useEditorStore()
const { loadDrafts, removeDraft } = usePostTools()
const isOpen = ref(false)
const drafts = ref<SavedDraft[] | null>(null)
const failure = ref("")
const status = computed(() => {
  if (edit.draftState === "saving") return t("draft.saving")
  if (edit.draftState === "failed") return t("draft.onlyHere")
  return edit.draftState === "saved" ? t("draft.savedAt", { time: dateFull(edit.draftSavedAt) }) : ""
})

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
watch(isOpen, (open) => open && void load())

const open = async (draft: SavedDraft) => {
  if (draft.uid === edit.draftUid) return void (isOpen.value = false)
  // 지금 쓰던 글을 먼저 저장해 잃지 않게 한다.
  if (!(await edit.leaveDraft())) return void toast.error(t("draft.keepFirst"))
  isOpen.value = false
  if (draft.boardId === edit.config.id) return void (await edit.openDraft(draft.uid))
  await navigateTo(`/board/${draft.boardId}/write?draft=${draft.uid}`)
}
const remove = async (draft: SavedDraft) => {
  try {
    const response = await removeDraft(draft.uid)
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    if (draft.uid === edit.draftUid) edit.forgetDraft()
    await load()
  } catch (e) {
    toast.error(apiErrorText(e, t))
  }
}
</script>
