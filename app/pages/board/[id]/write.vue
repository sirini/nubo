<template>
  <ClientOnly>
    <BoardRefused v-if="edit.writeDenied" :message="edit.writeDenied" :list-url="`/board/${boardId}`" />
    <div v-else-if="ready" class="contents">
      <EditorRuleNote />
      <component :is="selectedSkin" />
    </div>
    <div v-else class="mx-auto max-w-4xl space-y-4 px-4 py-10 sm:px-6">
      <div class="h-8 w-48 animate-pulse rounded-md bg-muted"></div>
      <div class="h-11 w-full animate-pulse rounded-md bg-muted"></div>
      <div class="h-72 w-full animate-pulse rounded-xl bg-muted"></div>
    </div>
    <template #fallback>
      <div class="mx-auto max-w-4xl space-y-4 px-4 py-10 sm:px-6">
        <div class="h-8 w-48 animate-pulse rounded-md bg-muted"></div>
        <div class="h-11 w-full animate-pulse rounded-md bg-muted"></div>
        <div class="h-72 w-full animate-pulse rounded-xl bg-muted"></div>
      </div>
    </template>
  </ClientOnly>
</template>

<script setup lang="ts">
import BoardRefused from "~/components/board/BoardRefused.vue"
import EditorRuleNote from "~/components/editor/EditorRuleNote.vue"
import { nuboEditorKey } from "~/providers/contexts/editor"
import { nuboWriteKey } from "~/providers/contexts/write"
import { useEditorProvider } from "~/providers/editor"
import { useWriteProvider } from "~/providers/write"
import { BOARD, BOARD_PREFIX } from "~/types/board"

definePageMeta({ middleware: "auth" as never })

const route = useRoute()
const edit = useEditorStore()
const trade = useTradeStore()
const auth = useAuthStore()
const boardId = computed(() => String(route.params.id || ""))
const ready = ref(false)

const selectedSkin = computed(() => {
  const skinName = edit.config.skinKey || "nubo-minimal-board"
  const boardType = BOARD_PREFIX[edit.config.type]
  return resolveSkinComponent(skinName, `${boardType}Write`, "DefaultWrite")
})

const flushHiddenDraft = () => {
  if (document.visibilityState === "hidden") edit.flushDraft()
}

onMounted(async () => {
  edit.cancelDraftSave()
  edit.resetForm()
  trade.resetForm()

  await edit.loadBoardConfig(boardId.value)
  if (edit.writeDenied) return
  edit.startDraftSession()
  // 임시 저장함에서 다른 게시판의 글을 골라 왔을 때
  const draftUid = Number(route.query.draft)
  if (Number.isInteger(draftUid) && draftUid > 0 && !edit.config.anonymous) await edit.openDraft(draftUid)

  if (auth.isLoggedIn) {
    await edit.loadInsertedImages()
  }

  ready.value = true
  window.addEventListener("pagehide", edit.flushDraft)
  document.addEventListener("visibilitychange", flushHiddenDraft)
})

watch(() => edit.tag, edit.searchTags)
watch(() => edit.title, edit.searchTitles)
watch(
  [
    () => edit.title,
    () => edit.content,
    () => edit.tags,
    () => edit.isSecret,
    () => edit.commentsClosed,
    () => edit.isNotice,
    () => edit.categoryUid,
    () => (edit.config.type === BOARD.TRADE ? { ...trade.form } : null),
    () => (edit.config.type === BOARD.DEAL ? { ...edit.deal } : null),
    () => edit.linkedItems,
    () => edit.fieldValues,
    () => edit.poll,
  ],
  () => {
    if (ready.value) edit.saveDraft()
  },
  { deep: true },
)

onBeforeUnmount(() => {
  if (import.meta.client) edit.preserveDraftAndReset()
})
onUnmounted(() => {
  if (import.meta.client) {
    window.removeEventListener("pagehide", edit.flushDraft)
    document.removeEventListener("visibilitychange", flushHiddenDraft)
  }
})

provide(nuboWriteKey, useWriteProvider())
provide(nuboEditorKey, useEditorProvider())
</script>
