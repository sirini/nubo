<template>
  <div class="space-y-8">
    <section>
      <h2 class="font-semibold">게시판</h2>
      <p class="mt-1 text-sm leading-6 text-muted-foreground">순서와 그룹 이름을 정하고, 메뉴에 보이지 않을 게시판을 고릅니다. 숨긴 게시판도 주소를 아는 사람은 열 수 있습니다. 막으려면 게시판 설정에서 읽기 레벨을 정해 주세요.</p>
      <ul class="mt-4 space-y-3">
        <li v-for="(group, groupIndex) in groups" :key="group.id" class="rounded-md border">
          <div class="flex flex-wrap items-center gap-2 border-b bg-muted/30 px-3 py-2">
            <Input v-model="group.label" maxlength="30" :placeholder="recoverChars(group.id)" :aria-label="`${recoverChars(group.id)} 그룹 이름`" class="h-8 min-w-0 flex-1 basis-40" />
            <MoveButtons :name="recoverChars(group.id)" :index="groupIndex" :count="groups.length" @move="(step) => (groups = moved(groups, groupIndex, step))" />
          </div>
          <ul class="divide-y">
            <li v-for="(board, index) in group.boards" :key="board.id" class="flex items-center gap-3 px-3 py-1.5 text-sm">
              <label class="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                <Checkbox :model-value="!board.hidden" @update:model-value="(value) => (board.hidden = value !== true)" />
                <span class="truncate" :class="board.hidden ? 'text-muted-foreground line-through' : ''">{{ recoverChars(board.name) }}</span>
              </label>
              <MoveButtons :name="recoverChars(board.name)" :index="index" :count="group.boards.length" @move="(step) => (group.boards = moved(group.boards, index, step))" />
            </li>
          </ul>
        </li>
      </ul>
    </section>

    <section>
      <h2 class="font-semibold">그 밖의 메뉴</h2>
      <p class="mt-1 text-sm leading-6 text-muted-foreground">게시판 뒤에 이어서 보입니다. 사이트 안의 주소는 /page/about처럼, 다른 사이트는 https://로 시작하게 적어 주세요.</p>
      <ul v-if="links.length" class="mt-4 divide-y rounded-md border">
        <li v-for="(link, index) in links" :key="link.key" class="flex flex-wrap items-center gap-2 px-3 py-2 text-sm">
          <Checkbox :model-value="!link.hidden" :aria-label="`${link.label || link.name || '새 메뉴'} 보이기`" @update:model-value="(value) => (link.hidden = value !== true)" />
          <Input v-model="link.label" maxlength="30" :placeholder="link.name || '이름'" aria-label="메뉴 이름" class="h-8 min-w-0 flex-1 basis-32" />
          <Input v-if="isAdded(link)" v-model.trim="link.url" maxlength="500" placeholder="/page/about" aria-label="메뉴 주소" autocapitalize="off" spellcheck="false" class="h-8 min-w-0 flex-[2] basis-48" />
          <span v-else class="min-w-0 flex-[2] basis-48 truncate text-muted-foreground">{{ link.url }}</span>
          <MoveButtons :name="link.label || link.name" :index="index" :count="links.length" @move="(step) => (links = moved(links, index, step))" />
          <Button v-if="isAdded(link)" type="button" size="icon" variant="ghost" class="size-8 text-destructive" :aria-label="`${link.label || '새 메뉴'} 지우기`" @click="links = links.filter((item) => item !== link)"><XIcon class="size-4" /></Button>
        </li>
      </ul>
      <div class="mt-3 flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" @click="add('', '')"><PlusIcon class="size-4" />메뉴 더하기</Button>
        <Button v-for="page in missingPages" :key="page.uid" type="button" size="sm" variant="ghost" @click="add(recoverChars(page.title), `/page/${page.slug}`)"><PlusIcon class="size-4" />{{ recoverChars(page.title) }}</Button>
      </div>
    </section>

    <div class="flex flex-wrap items-center justify-end gap-3 border-t pt-4">
      <p v-if="wrong" role="alert" class="text-sm text-destructive">더한 메뉴에는 이름과 올바른 주소가 필요합니다.</p>
      <Button type="button" :disabled="isBusy || wrong" @click="save">메뉴 저장</Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { PlusIcon, XIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import type { SiteMenu, SitePage } from "~/types/site"
import { ADDED_LINK, isMenuUrl, keepUnseen, moved, orderGroups, orderLinks } from "~/utils/siteMenu"
import MoveButtons from "./MoveButtons.vue"

const { t } = useI18n()
const auth = useAuthStore()
const home = useHomeStore()
const { menu, builtInLinks } = useSiteMenu()
const { values } = useSiteNotices()
const { loadPages, saveMenu } = useSiteAdmin()
const pages = ref<SitePage[]>([])
const isBusy = ref(false)
const groups = ref(orderGroups(home.menus, menu.value).map((group) => ({ ...group, label: recoverChars(group.label) })))
const links = ref(orderLinks(builtInLinks.value, menu.value).map((link) => ({ ...link, label: recoverChars(link.label) })))

const isAdded = (link: { key: string }) => link.key.startsWith(ADDED_LINK)
const wrong = computed(() => links.value.some((link) => isAdded(link) && (!link.label.trim() || !isMenuUrl(link.url))))
// 만들어 두고 아직 메뉴에 넣지 않은 고정 화면
const missingPages = computed(() => pages.value.filter((page) => !page.hidden && !links.value.some((link) => link.url === `/page/${page.slug}`)))

const add = (label: string, url: string) => {
  links.value = [...links.value, { key: `${ADDED_LINK}${Date.now()}`, label, url, hidden: false, name: "" }]
}
const save = async () => {
  const shown: SiteMenu = {
    groups: groups.value.map(({ id, label, boards }) => ({ id, label: label.trim(), boards: boards.map(({ id, hidden }) => ({ id, hidden })) })),
    links: links.value.map(({ key, label, url, hidden }) => ({ key, label: label.trim(), url, hidden })),
  }
  // 운영자에게 보이지 않는 게시판의 설정을 지우지 않는다. 최고 관리자에게 없는 것은 정말 없어진 것이다.
  const next = auth.isAdmin ? shown : keepUnseen(shown, menu.value)
  isBusy.value = true
  try {
    const response = await saveMenu(next)
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    values.value = { ...values.value, siteMenu: JSON.stringify(next) }
    toast.success("메뉴를 저장했습니다")
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    isBusy.value = false
  }
}
onMounted(async () => {
  const response = await loadPages().catch(() => null)
  if (response?.success) pages.value = response.result
})
</script>
