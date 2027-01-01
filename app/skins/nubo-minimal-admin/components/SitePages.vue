<template>
  <div v-if="editing" class="space-y-4">
    <div class="grid gap-4 sm:grid-cols-2">
      <label class="block text-sm font-medium">제목<Input v-model="editing.title" maxlength="100" placeholder="예: 모임 소개" class="mt-1.5 h-9" /></label>
      <label class="block text-sm font-medium">주소
        <span class="mt-1.5 flex items-center gap-1.5 font-normal"><span class="text-muted-foreground">/page/</span><Input v-model.trim="editing.slug" maxlength="50" placeholder="about" autocapitalize="off" spellcheck="false" class="h-9" /></span>
      </label>
    </div>
    <p v-if="editing.slug && !SLUG.test(editing.slug)" class="text-sm text-destructive">주소는 영어 소문자, 숫자, 붙임표(-)로만 적을 수 있습니다.</p>
    <NuboTiptapEditor v-model="editing.content" :config="BOARD_CONFIG" />
    <label class="flex cursor-pointer items-start gap-3 text-sm">
      <Checkbox v-model="editing.folded" class="mt-0.5" />
      <span><span class="block font-medium">접었다 펴기</span><span class="block text-muted-foreground">자주 묻는 질문에 어울립니다. 본문의 제목 2와 제목 3이 질문이 되고, 누르면 그 아래 내용이 펼쳐집니다.</span></span>
    </label>
    <label class="flex cursor-pointer items-start gap-3 text-sm">
      <Checkbox v-model="editing.hidden" class="mt-0.5" />
      <span><span class="block font-medium">아직 공개하지 않기</span><span class="block text-muted-foreground">관리자만 주소로 열어 볼 수 있습니다.</span></span>
    </label>
    <div class="flex flex-wrap justify-between gap-2 border-t pt-4">
      <Button type="button" variant="ghost" @click="editing = null">목록으로</Button>
      <div class="flex gap-2">
        <Button v-if="editing.uid" type="button" variant="outline" class="text-destructive" :disabled="isBusy" @click="isAsking = true">지우기</Button>
        <Button type="button" :disabled="isBusy || !editing.title.trim() || !SLUG.test(editing.slug)" @click="save">저장</Button>
      </div>
    </div>
    <CommonVConfirmDialog
      v-model="isAsking"
      title="고정 화면 지우기"
      :desc="`'${editing.title}' 화면을 지웁니다. 지운 화면은 되돌릴 수 없습니다. 메뉴에 넣은 링크는 메뉴에서 따로 지워 주세요.`"
      cancel-text="취소"
      confirm-text="지우기"
      @confirm="remove"
    />
  </div>

  <div v-else class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <p class="text-sm leading-6 text-muted-foreground">소개, 자주 묻는 질문, 모임 안내처럼 늘 같은 자리에 있는 화면입니다. 만든 뒤 메뉴에 넣으면 방문자가 찾을 수 있습니다.</p>
      <Button type="button" size="sm" @click="editing = { ...EMPTY }"><PlusIcon class="size-4" />새 화면</Button>
    </div>
    <ul v-if="pages.length" class="divide-y rounded-md border">
      <li v-for="page in pages" :key="page.uid" class="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 text-sm">
        <div class="min-w-0 flex-1">
          <p class="truncate font-medium">{{ recoverChars(page.title) }} <Badge v-if="page.hidden" variant="outline" class="ml-1">공개 전</Badge></p>
          <p class="truncate text-muted-foreground">/page/{{ page.slug }}, {{ date(page.modified) }}에 고침</p>
        </div>
        <Button size="sm" variant="ghost" as-child><NuxtLink :to="`/page/${page.slug}`" target="_blank">보기</NuxtLink></Button>
        <Button type="button" size="sm" variant="outline" :disabled="isBusy" @click="open(page.uid)">고치기</Button>
      </li>
    </ul>
    <p v-else-if="isLoaded" class="rounded-md border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">아직 만든 화면이 없습니다.</p>
  </div>
</template>

<script setup lang="ts">
import { PlusIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import NuboTiptapEditor from "~/components/editor/NuboTiptapEditor.vue"
import { BOARD_CONFIG } from "~/types/board"
import type { Resp } from "~/types/common"
import type { SitePage } from "~/types/site"

const SLUG = /^[a-z0-9][a-z0-9-]{0,49}$/
const EMPTY: SitePage = { uid: 0, slug: "", title: "", content: "", folded: false, hidden: false, created: 0, modified: 0 }

const { t } = useI18n()
const { loadPage, loadPages, removePage, savePage } = useSiteAdmin()
const pages = ref<SitePage[]>([])
const editing = ref<SitePage | null>(null)
const isLoaded = ref(false)
const isBusy = ref(false)
const isAsking = ref(false)

const run = async <T,>(action: Promise<Resp<T>>) => {
  isBusy.value = true
  try {
    const response = await action
    if (response.success) return { result: response.result }
    toast.error(apiErrorText(response.error, t))
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    isBusy.value = false
  }
}
const load = async () => {
  const done = await run(loadPages())
  if (done) pages.value = done.result
  isLoaded.value = !!done
}
const open = async (uid: number) => {
  const done = await run(loadPage(uid))
  if (done) editing.value = { ...done.result, title: recoverChars(done.result.title) }
}
const save = async () => {
  if (!editing.value || !(await run(savePage(editing.value)))) return
  toast.success("저장했습니다")
  editing.value = null
  await load()
}
const remove = async () => {
  if (!editing.value || !(await run(removePage(editing.value.uid)))) return
  toast.success("지웠습니다")
  editing.value = null
  await load()
}
onMounted(load)
</script>
