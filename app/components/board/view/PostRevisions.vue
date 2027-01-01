<template>
  <!-- 고치기 전의 내용은 글쓴이와 게시판 관리자만 볼 수 있다. -->
  <Sheet v-if="canSee" v-model:open="isOpen">
    <SheetTrigger as-child>
      <Button type="button" variant="ghost" size="sm" class="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground">
        <HistoryIcon class="size-3.5" /> {{ t("revisions.action") }}
      </Button>
    </SheetTrigger>
    <SheetContent class="flex w-full flex-col gap-0 sm:max-w-xl">
      <SheetHeader>
        <SheetTitle>{{ t("revisions.title") }}</SheetTitle>
        <SheetDescription>{{ t("revisions.desc") }}</SheetDescription>
      </SheetHeader>
      <p v-if="message" class="px-4 py-10 text-center text-sm text-muted-foreground">{{ message }}</p>

      <div v-else-if="opened" class="flex min-h-0 flex-1 flex-col">
        <div class="min-h-0 flex-1 overflow-y-auto border-t border-border/70 px-4 py-5">
          <button type="button" class="nubo-meta inline-flex min-h-8 items-center gap-1 hover:text-foreground hover:underline" @click="opened = null"><ArrowLeftIcon class="size-3.5" /> {{ t("revisions.back") }}</button>
          <p class="nubo-meta mt-2">{{ summary(opened) }}</p>
          <h3 class="mt-2 break-words text-lg font-semibold">{{ recoverChars(opened.title) }}</h3>
          <!-- eslint-disable-next-line vue/no-v-html -- 지금 글과 똑같이 useSanitize()로 정제한다. -->
          <div class="nubo mt-4 break-words text-sm leading-7" v-html="sanitize(opened.content)"></div>
        </div>
        <div class="flex flex-wrap justify-end gap-2 border-t border-border/70 p-4">
          <Button type="button" variant="ghost" class="text-destructive hover:text-destructive" :disabled="isWorking" @click="ask('remove')">{{ t("revisions.remove") }}</Button>
          <Button type="button" :disabled="isWorking" @click="ask('restore')">{{ t("revisions.restore") }}</Button>
        </div>
      </div>

      <ul v-else class="min-h-0 flex-1 divide-y divide-border/70 overflow-y-auto border-t border-border/70 px-4">
        <li v-for="item in items" :key="item.uid">
          <button type="button" class="block w-full py-3 text-left hover:underline" @click="show(item.uid)">
            <span class="block truncate text-sm font-medium">{{ recoverChars(item.title) }}</span>
            <span class="nubo-meta mt-0.5 block">{{ summary(item) }}</span>
          </button>
        </li>
      </ul>
    </SheetContent>
  </Sheet>

  <CommonVConfirmDialog
    v-model="isAsking"
    :variant="asking === 'remove' ? 'destructive' : 'default'"
    :title="asking === 'remove' ? t('revisions.remove') : t('revisions.restore')"
    :desc="asking === 'remove' ? t('revisions.removeDesc') : t('revisions.restoreDesc')"
    :cancel-text="t('common.cancel')"
    :confirm-text="asking === 'remove' ? t('revisions.remove') : t('revisions.restore')"
    @confirm="confirm"
  />
</template>

<script setup lang="ts">
import "~/assets/css/editor.scss"
import { ArrowLeftIcon, HistoryIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import { useNuboViewContext } from "~/providers/contexts/view"
import type { Resp } from "~/types/common"
import type { PostRevision } from "~/types/revision"

const { t } = useI18n()
const { sanitize } = useSanitize()
const { config, isAdmin, isWriter, view } = useNuboViewContext()
const { loadRevision, loadRevisions, removeRevision, restoreRevision } = usePostTools()
const isOpen = ref(false)
const items = ref<PostRevision[] | null>(null)
const opened = ref<PostRevision | null>(null)
const failure = ref("")
const isWorking = ref(false)
// 확인 창은 닫힌 다음에 confirm을 보낸다. 닫힐 때 asking을 비우면 무엇을 고른 것인지 알 수 없다.
const isAsking = ref(false)
const asking = ref<"remove" | "restore">("restore")
const ask = (action: typeof asking.value) => {
  asking.value = action
  isAsking.value = true
}
const canSee = computed(() => (isWriter.value || isAdmin.value) && view.value.post.modified > 0)
const message = computed(() => failure.value || (!items.value ? t("common.loading") : items.value.length ? "" : t("revisions.empty")))
const summary = (item: PostRevision) => t("revisions.edited", { date: dateFull(item.created), name: recoverChars(item.editor.name) || t("revisions.unknown") })

/** 오류를 알리고, 성공했으면 결과를 돌려준다. */
async function request<T>(action: Promise<Resp<T>>) {
  isWorking.value = true
  try {
    const response = await action
    if (response.success) return response
    toast.error(apiErrorText(response.error, t))
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    isWorking.value = false
  }
}
const load = async () => {
  items.value = null
  opened.value = null
  failure.value = ""
  try {
    const response = await loadRevisions(config.value.uid, view.value.post.uid)
    if (response.success) items.value = response.result
    else failure.value = apiErrorText(response.error, t)
  } catch (e) {
    failure.value = apiErrorText(e, t)
  }
}
watch(isOpen, (open) => open && load())
const show = async (uid: number) => {
  const response = await request(loadRevision(config.value.uid, view.value.post.uid, uid))
  if (response) opened.value = response.result
}
const confirm = async () => {
  const uid = opened.value?.uid
  if (!uid) return
  if (asking.value === "remove") {
    if (!(await request(removeRevision(config.value.uid, view.value.post.uid, uid)))) return
    toast.success(t("revisions.removed"))
    await load()
  } else if (await request(restoreRevision(config.value.uid, view.value.post.uid, uid))) {
    // 제목, 본문, 목차, 사진이 모두 달라지므로 화면을 새로 연다.
    window.location.reload()
  }
}
</script>
