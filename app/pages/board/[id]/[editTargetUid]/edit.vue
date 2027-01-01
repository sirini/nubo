<template>
  <ClientOnly>
    <div v-if="ready" class="contents">
      <EditorRuleNote />
      <KeptEditNotice />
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
import EditorRuleNote from "~/components/editor/EditorRuleNote.vue"
import KeptEditNotice from "~/components/editor/KeptEditNotice.vue"
import { nuboEditorKey } from "~/providers/contexts/editor"
import { nuboWriteKey } from "~/providers/contexts/write"
import { useEditorProvider } from "~/providers/editor"
import { useWriteProvider } from "~/providers/write"
import { BOARD, BOARD_PREFIX } from "~/types/board"

definePageMeta({
  middleware: "auth" as never,
  validate: (route) => /^\d+$/.test(String(route.params.editTargetUid || "")),
})

const route = useRoute()
const edit = useEditorStore()
const trade = useTradeStore()
const auth = useAuthStore()
const boardId = computed(() => String(route.params.id || ""))
const targetPostUid = computed(() => parseInt(String(route.params.editTargetUid || "0"), 10))
const ready = ref(false)
let alive = true
const flushHidden = () => {
  if (document.visibilityState === "hidden") edit.flushDraft()
}

const selectedSkin = computed(() => {
  const skinName = edit.config.skinKey || "nubo-minimal-board"
  const boardType = BOARD_PREFIX[edit.config.type]
  return resolveSkinComponent(skinName, `${boardType}Modify`, "DefaultModify")
})

onMounted(async () => {
  edit.resetForm()
  trade.resetForm()
  edit.postUid = targetPostUid.value

  await edit.loadBoardConfig(boardId.value)

  if (auth.isLoggedIn) {
    await edit.loadPost()
    if (edit.config.type === BOARD.TRADE) {
      const response = await trade.loadPost(edit.config.uid, edit.postUid)
      if (response.success && response.result) {
        const { brand, location } = response.result.trade
        Object.assign(trade.form, response.result.trade, {
          brand: recoverChars(brand),
          location: recoverChars(location),
        })
      }
    }
  }

  if (!alive) return
  edit.startEditSession()
  ready.value = true
  window.addEventListener("pagehide", edit.flushDraft)
  document.addEventListener("visibilitychange", flushHidden)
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
    () => edit.summary,
    () => edit.cover,
  ],
  () => {
    if (ready.value) edit.saveEdit()
  },
  { deep: true },
)
onBeforeUnmount(() => {
  alive = false
  if (!import.meta.client) return
  window.removeEventListener("pagehide", edit.flushDraft)
  document.removeEventListener("visibilitychange", flushHidden)
  edit.endEditSession()
  edit.resetForm()
})

provide(nuboWriteKey, useWriteProvider())
provide(nuboEditorKey, useEditorProvider())
</script>
