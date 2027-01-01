<template>
  <!-- 게시판 관리자에게만 나온다. 어떤 목록 스킨을 써도 목록 아래에 붙는다. -->
  <div class="mx-auto flex max-w-5xl justify-end px-4 pb-8 sm:px-6">
    <Sheet v-model:open="isOpen">
      <SheetTrigger as-child>
        <Button variant="outline" size="sm" class="h-8 gap-1.5 text-xs"><ListChecksIcon class="size-3.5" /> {{ t("manage.open") }}</Button>
      </SheetTrigger>
      <SheetContent class="flex w-full flex-col gap-0 sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{{ t("manage.title") }}</SheetTitle>
          <SheetDescription>{{ t("manage.desc") }}</SheetDescription>
        </SheetHeader>

        <Tabs :model-value="tab" class="min-h-0 flex-1 px-4" @update:model-value="(value) => show(value === 'trash' ? 'trash' : 'posts')">
          <TabsList class="w-full">
            <TabsTrigger value="posts">{{ t("manage.posts") }}</TabsTrigger>
            <TabsTrigger value="trash">{{ t("manage.trash") }}</TabsTrigger>
          </TabsList>
          <div class="mt-3 flex items-center justify-between text-xs text-muted-foreground">
            <label class="inline-flex cursor-pointer items-center gap-2"><input type="checkbox" class="size-4 accent-primary" :checked="rows.length > 0 && picked.length === rows.length" @change="pickAll" /> {{ t("manage.selectAll") }}</label>
            <span class="tabular-nums">{{ t("manage.selected", { count: picked.length }) }}</span>
          </div>
          <ul v-if="rows.length" class="mt-2 min-h-0 flex-1 divide-y divide-border/70 overflow-y-auto">
            <li v-for="row in rows" :key="row.uid">
              <label class="flex min-h-12 cursor-pointer items-start gap-3 py-2.5 text-sm">
                <input v-model="picked" type="checkbox" class="mt-0.5 size-4 shrink-0 accent-primary" :value="row.uid" />
                <span class="min-w-0">
                  <span class="block break-words font-medium">{{ row.title }}</span>
                  <span v-for="line in row.lines" :key="line" class="nubo-meta block break-words">{{ line }}</span>
                </span>
              </label>
            </li>
          </ul>
          <p v-else class="py-10 text-center text-sm text-muted-foreground">{{ tab === "trash" ? t("manage.trashEmpty") : t("manage.noPosts") }}</p>
          <div v-if="tab === 'trash' && (trashPage > 1 || trash?.hasNext)" class="flex justify-center gap-2 py-2">
            <Button variant="outline" size="sm" class="h-8 text-xs" :disabled="trashPage <= 1" @click="readTrash(trashPage - 1)">{{ t("manage.prev") }}</Button>
            <Button variant="outline" size="sm" class="h-8 text-xs" :disabled="!trash?.hasNext" @click="readTrash(trashPage + 1)">{{ t("manage.next") }}</Button>
          </div>
        </Tabs>

        <SheetFooter class="border-t border-border/70">
          <template v-if="tab === 'posts'">
            <div v-if="targets.length" class="flex gap-2">
              <select v-model="targetUid" :aria-label="t('manage.target')" class="h-9 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-sm">
                <option :value="0">{{ t("manage.target") }}</option>
                <option v-for="target in targets" :key="target.uid" :value="target.uid">{{ recoverChars(target.name) }}</option>
              </select>
              <Button variant="outline" :disabled="!canRun || !targetUid" @click="run('move')">{{ t("manage.move") }}</Button>
              <Button variant="outline" :disabled="!canRun || !targetUid" @click="run('copy')">{{ t("manage.copy") }}</Button>
            </div>
            <div v-if="categories.length > 1" class="flex gap-2">
              <select v-model="categoryUid" :aria-label="t('manage.category')" class="h-9 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-sm">
                <option :value="0">{{ t("manage.category") }}</option>
                <option v-for="category in categories" :key="category.uid" :value="category.uid">{{ recoverChars(category.name) }}</option>
              </select>
              <Button variant="outline" :disabled="!canRun || !categoryUid" @click="run('category')">{{ t("manage.sort") }}</Button>
            </div>
            <div class="flex gap-2">
              <Input v-model="reason" :aria-label="t('manage.reason')" :placeholder="t('manage.reason')" maxlength="50" class="h-9 min-w-0 flex-1" />
              <Button variant="destructive" :disabled="!canRun" @click="run('trash')">{{ t("manage.remove") }}</Button>
            </div>
          </template>
          <div v-else class="flex justify-end gap-2">
            <Button variant="ghost" class="text-destructive hover:text-destructive" :disabled="!canRun" @click="isPurging = true">{{ t("manage.purge") }}</Button>
            <Button :disabled="!canRun" @click="run('restore')">{{ t("manage.restore") }}</Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
    <CommonVConfirmDialog
      v-model="isPurging"
      :title="t('manage.purgeTitle')"
      :desc="t('manage.purgeDesc')"
      :cancel-text="t('board.keepFile')"
      :confirm-text="t('manage.purge')"
      variant="destructive"
      @confirm="run('purge')"
    />
  </div>
</template>

<script setup lang="ts">
import { ListChecksIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import type { BoardItem } from "~/types/board"
import type { ManageAction, TrashList } from "~/types/manage"

const { t } = useI18n()
const route = useRoute()
const board = useBoardStore()
const { loadMoveTargets, loadTrash, managePosts } = usePostTools()
const isOpen = ref(false)
const isPurging = ref(false)
const isRunning = ref(false)
const tab = ref<"posts" | "trash">("posts")
const picked = ref<number[]>([])
const targets = ref<BoardItem[]>([])
const targetUid = ref(0)
const categoryUid = ref(0)
const reason = ref("")
const trash = ref<TrashList | null>(null)
const trashPage = ref(1)
const boardUid = computed(() => board.list.config.uid)
const categories = computed(() => (board.list.config.useCategory ? board.list.config.category : []))
const canRun = computed(() => picked.value.length > 0 && !isRunning.value)

const rows = computed(() => {
  if (tab.value === "trash") {
    return (trash.value?.items ?? []).map((item) => ({
      uid: item.postUid,
      title: recoverChars(item.title),
      lines: [
        t("manage.trashMeta", { writer: recoverChars(item.writer), remover: recoverChars(item.remover), date: dateFull(item.removed) }),
        ...(item.reason ? [recoverChars(item.reason)] : []),
        t("manage.expires", { date: dateFull(item.expires) }),
      ],
    }))
  }
  return [...board.list.notices, ...board.list.posts].map((post) => ({
    uid: post.uid,
    title: recoverChars(post.title),
    lines: [`${recoverChars(post.writer.name)} · ${dateFull(post.submitted)}`],
  }))
})

const pickAll = () => {
  picked.value = picked.value.length === rows.value.length ? [] : rows.value.map((row) => row.uid)
}
const readTrash = async (page: number) => {
  picked.value = []
  try {
    const response = await loadTrash(boardUid.value, page)
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    trash.value = response.result
    trashPage.value = page
  } catch {
    toast.error(t("manage.loadFailed"))
  }
}
const show = async (next: "posts" | "trash") => {
  tab.value = next
  picked.value = []
  if (next === "trash") await readTrash(1)
}
watch(isOpen, async (open) => {
  if (!open) return
  await show("posts")
  if (targets.value.length) return
  try {
    const response = await loadMoveTargets(boardUid.value)
    // 거래와 구매 정보 글은 다른 게시판으로 옮길 수 없다.
    if (response.success) targets.value = response.result ?? []
  } catch {
    // 옮길 곳이 없으면 지우기만 보여 준다.
  }
})

const run = async (action: ManageAction) => {
  isPurging.value = false
  isRunning.value = true
  try {
    const response = await managePosts({ boardUid: boardUid.value, postUids: picked.value, action, targetBoardUid: targetUid.value, categoryUid: categoryUid.value, reason: reason.value })
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    const { done, failed } = response.result
    toast(failed ? t("manage.partly", { count: done.length, failed }) : t("manage.done", { count: done.length }))
    reason.value = ""
    picked.value = []
    await board.getInitList(String(route.params.id), route.query)
    if (tab.value === "trash") await readTrash(1)
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    isRunning.value = false
  }
}
</script>
