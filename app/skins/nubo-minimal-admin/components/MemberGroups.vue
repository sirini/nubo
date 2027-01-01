<template>
  <section v-if="open" class="space-y-6 p-4 sm:p-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="min-w-0">
        <h3 class="break-words font-semibold">{{ recoverChars(open.name) }}</h3>
        <p class="text-sm text-muted-foreground">회원 {{ open.members }}명</p>
      </div>
      <Button type="button" variant="ghost" @click="open = null">그룹 목록으로</Button>
    </div>

    <form class="space-y-2" @submit.prevent="find">
      <label for="memberGroupFind" class="block text-sm font-medium">회원 넣기</label>
      <div class="flex max-w-md gap-2">
        <Input id="memberGroupFind" v-model.trim="wanted" maxlength="50" placeholder="회원 이름이나 메일 주소" />
        <Button type="submit" variant="outline" :disabled="isBusy || !wanted">찾기</Button>
      </div>
      <p v-if="found && !found.length" class="text-sm text-muted-foreground">찾는 회원이 없습니다.</p>
      <ul v-else-if="found" class="max-w-xl divide-y rounded-md border">
        <li v-for="user in found" :key="user.uid" class="flex items-center gap-3 px-4 py-2 text-sm">
          <p class="min-w-0 flex-1 truncate">{{ recoverChars(user.name) }} <span class="text-muted-foreground">{{ user.id }}</span></p>
          <Button type="button" size="sm" variant="outline" :disabled="isBusy" @click="put(user.uid, true)">넣기</Button>
        </li>
      </ul>
    </form>

    <div class="space-y-3">
      <form class="flex max-w-md gap-2" @submit.prevent="loadUsers(1)">
        <Input v-model.trim="keyword" maxlength="50" aria-label="이 그룹에서 찾기" placeholder="이 그룹에서 찾기" />
        <Button type="submit" variant="outline" :disabled="isBusy">찾기</Button>
      </form>
      <ul v-if="users.items.length" class="divide-y rounded-md border">
        <li v-for="user in users.items" :key="user.uid" class="flex items-center gap-3 px-4 py-2 text-sm">
          <p class="min-w-0 flex-1 truncate">{{ recoverChars(user.name) }} <span class="text-muted-foreground">{{ user.id }}, {{ date(user.added) }}에 들어옴</span></p>
          <Button type="button" size="sm" variant="ghost" :disabled="isBusy" @click="put(user.uid, false)">빼기</Button>
        </li>
      </ul>
      <p v-else class="text-sm text-muted-foreground">{{ keyword ? "그 이름이 들어간 회원이 이 그룹에 없습니다." : "아직 이 그룹에 든 회원이 없습니다." }}</p>
      <div v-if="users.total > MEMBER_GROUP_PAGE" class="flex items-center gap-3 text-sm">
        <Button type="button" variant="outline" size="sm" :disabled="isBusy || page <= 1" @click="loadUsers(page - 1)">이전</Button>
        <span class="tabular-nums">{{ page }} / {{ Math.ceil(users.total / MEMBER_GROUP_PAGE) }}</span>
        <Button type="button" variant="outline" size="sm" :disabled="isBusy || page * MEMBER_GROUP_PAGE >= users.total" @click="loadUsers(page + 1)">다음</Button>
      </div>
    </div>
  </section>

  <section v-else class="space-y-4 p-4 sm:p-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <p class="max-w-2xl text-sm leading-6 text-muted-foreground">회원을 묶어 두고, 게시판 수정 화면의 '회원 그룹에게만 열기'에서 그 그룹만 들어오거나 쓰게 할 수 있습니다. 어떤 그룹에 들었는지는 회원에게 보이지 않습니다.</p>
      <Button type="button" size="sm" @click="editing = { uid: 0, name: '', memo: '' }"><PlusIcon class="size-4" />새 그룹</Button>
    </div>
    <form v-if="editing" class="space-y-3 rounded-md border p-4" @submit.prevent="save">
      <label class="block text-sm font-medium">그룹 이름<Input v-model="editing.name" maxlength="30" placeholder="예: 정회원" class="mt-1.5 h-9" /></label>
      <label class="block text-sm font-medium">메모<Input v-model="editing.memo" maxlength="200" placeholder="관리자만 봅니다" class="mt-1.5 h-9" /></label>
      <div class="flex justify-end gap-2">
        <Button type="button" variant="ghost" @click="editing = null">취소</Button>
        <Button type="submit" :disabled="isBusy || !editing.name.trim()">저장</Button>
      </div>
    </form>
    <ul v-if="groups.length" class="divide-y rounded-md border">
      <li v-for="group in groups" :key="group.uid" class="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 text-sm">
        <div class="min-w-0 flex-1 basis-60">
          <p class="break-words font-medium">{{ recoverChars(group.name) }} <span class="font-normal text-muted-foreground">{{ group.members }}명</span></p>
          <p v-if="group.memo" class="break-words text-muted-foreground">{{ recoverChars(group.memo) }}</p>
          <p class="break-words text-muted-foreground">{{ group.boards.length ? `쓰는 게시판: ${group.boards.map(recoverChars).join(", ")}` : "아직 이 그룹을 쓰는 게시판이 없습니다" }}</p>
        </div>
        <div class="flex gap-2">
          <Button type="button" size="sm" variant="outline" :disabled="isBusy" @click="show(group)">회원</Button>
          <Button type="button" size="sm" variant="outline" @click="editing = { uid: group.uid, name: recoverChars(group.name), memo: recoverChars(group.memo) }">고치기</Button>
          <Button type="button" size="sm" variant="ghost" class="text-destructive" :disabled="isBusy" @click="askRemove(group)">지우기</Button>
        </div>
      </li>
    </ul>
    <p v-else-if="isLoaded" class="rounded-md border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">아직 만든 그룹이 없습니다.</p>
    <CommonVConfirmDialog
      v-model="isAsking"
      title="회원 그룹 지우기"
      :desc="`'${recoverChars(removing?.name ?? '')}' 그룹을 지웁니다. 회원의 계정과 글은 그대로 남습니다.`"
      cancel-text="취소"
      confirm-text="지우기"
      @confirm="remove"
    />
  </section>
</template>

<script setup lang="ts">
import { PlusIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import type { AdminUserItem } from "~/types/admin"
import { SEARCH, type Search } from "~/types/board"
import type { Resp } from "~/types/common"
import { MEMBER_GROUP_PAGE, type MemberGroup, type MemberGroupUserList } from "~/types/memberGroup"

const { t } = useI18n()
const { loadGroups, loadGroupUsers, removeGroup, saveGroup, setGroupUsers } = useMemberGroups()
const { loadUserList } = useAdmin()
const groups = ref<MemberGroup[]>([])
const editing = ref<Pick<MemberGroup, "uid" | "name" | "memo"> | null>(null)
const removing = ref<MemberGroup | null>(null)
const isAsking = ref(false)
const open = ref<MemberGroup | null>(null)
const users = ref<MemberGroupUserList>({ items: [], total: 0 })
const found = ref<AdminUserItem[] | null>(null)
const wanted = ref("")
const keyword = ref("")
const page = ref(1)
const isLoaded = ref(false)
const isBusy = ref(false)

/** 요청을 보내고 잘 되었으면 결과를, 아니면 까닭을 알리고 undefined를 준다. */
const ask = async <T,>(request: Promise<Resp<T>>) => {
  isBusy.value = true
  try {
    const response = await request
    if (response.success) return response
    toast.error(apiErrorText(response.error, t))
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    isBusy.value = false
  }
}
const load = async () => {
  const response = await ask(loadGroups())
  if (!response) return
  groups.value = response.result
  isLoaded.value = true
}
const save = async () => {
  const response = editing.value && (await ask(saveGroup(editing.value)))
  if (!response) return
  groups.value = response.result
  editing.value = null
}
const askRemove = (group: MemberGroup) => {
  removing.value = group
  isAsking.value = true
}
const remove = async () => {
  isAsking.value = false
  const response = removing.value && (await ask(removeGroup(removing.value.uid)))
  if (response) groups.value = response.result
}
const loadUsers = async (next: number) => {
  const response = open.value && (await ask(loadGroupUsers(open.value.uid, keyword.value, next)))
  if (!response) return
  users.value = response.result
  page.value = next
}
const show = async (group: MemberGroup) => {
  open.value = group
  users.value = { items: [], total: 0 }
  found.value = null
  wanted.value = keyword.value = ""
  await loadUsers(1)
}
const find = async () => {
  const response = await ask(loadUserList({ page: 1, limit: 20, option: (wanted.value.includes("@") ? SEARCH.USER.ID : SEARCH.USER.NAME) as Search, keyword: wanted.value, isBlocked: false }))
  if (response) found.value = response.result.item
}
const put = async (userUid: number, on: boolean) => {
  const group = open.value
  if (!group || !(await ask(setGroupUsers(group.uid, [userUid], on)))) return
  if (on) found.value = found.value?.filter((user) => user.uid !== userUid) ?? null
  await loadUsers(on || users.value.items.length > 1 ? page.value : Math.max(1, page.value - 1))
  await load()
  open.value = groups.value.find((item) => item.uid === group.uid) ?? null
}
onMounted(load)
</script>
