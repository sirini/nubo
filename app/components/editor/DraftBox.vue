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
        <div class="min-h-0 flex-1 overflow-y-auto px-4"><DraftList @open="open" /></div>
      </SheetContent>
    </Sheet>
    <span class="nubo-meta" aria-live="polite">{{ status }}</span>
    <p v-if="edit.draftPublishAt" class="flex w-full flex-wrap items-center gap-x-2 text-xs leading-5">
      {{ t("publish.editing", { time: dateMinute(edit.draftPublishAt) }) }}
      <button type="button" class="cursor-pointer underline" @click="edit.cancelSchedule()">{{ t("publish.cancel") }}</button>
    </p>
  </div>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import DraftList from "~/components/editor/DraftList.vue"
import type { SavedDraft } from "~/types/feed"

// 쓰다 만 글을 저장하고 다시 연다. 서버에 두므로 다른 기기에서도 보인다.
const { t } = useI18n()
const edit = useEditorStore()
const isOpen = ref(false)
const status = computed(() => {
  if (edit.draftState === "saving") return t("draft.saving")
  if (edit.draftState === "failed") return t("draft.onlyHere")
  return edit.draftState === "saved" ? t("draft.savedAt", { time: dateFull(edit.draftSavedAt) }) : ""
})

const open = async (draft: SavedDraft) => {
  if (draft.uid === edit.draftUid) return void (isOpen.value = false)
  // 지금 쓰던 글을 먼저 저장해 잃지 않게 한다.
  if (!(await edit.leaveDraft())) return void toast.error(t("draft.keepFirst"))
  isOpen.value = false
  if (draft.boardId === edit.config.id) return void (await edit.openDraft(draft.uid))
  await navigateTo(`/board/${draft.boardId}/write?draft=${draft.uid}`)
}
</script>
