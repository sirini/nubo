<template>
  <div class="flex w-full bg-background h-full">
    <main class="flex-1 flex flex-col min-w-0">
      <header class="flex min-h-16 items-center justify-end border-b bg-card p-4 md:justify-between">
        <div class="hidden items-center gap-3 md:flex">
          <ComponentIcon class="w-5 h-5" />
          <h2 class="text-xl font-bold">사용자 관리</h2>
        </div>
        <div class="flex flex-wrap justify-end gap-2">
          <MemberExport v-if="auth.isAdmin && panel === 'list'" />
          <Button v-if="auth.isAdmin && panel === 'list'" variant="outline" size="sm" class="cursor-pointer sm:size-default" @click="changePanel('groups')">
            <UsersRoundIcon class="w-4 h-4" />
            <span>회원 그룹</span>
          </Button>
          <Button v-if="auth.isAdmin && panel === 'list'" variant="outline" size="sm" class="cursor-pointer sm:size-default" @click="changePanel('withdrawn')">
            <ArchiveIcon class="w-4 h-4" />
            <span>{{ t("admin.withdrawnButton") }}</span>
          </Button>
          <CommonVTooltip v-if="panel === 'list'" content="새로운 사용자를 추가합니다">
            <Button
              size="sm"
              class="cursor-pointer text-foreground sm:size-default"
              @click="changePanel('new')"
            >
              <PlusIcon class="w-4 h-4" />
              <span>새 사용자 추가</span>
            </Button>
          </CommonVTooltip>

          <CommonVTooltip v-else content="사용자 목록 보기">
            <Button variant="outline" class="cursor-pointer" @click="changePanel('list')">
              <ListIcon class="w-4 h-4" />
              <span>목록</span>
            </Button>
          </CommonVTooltip>
        </div>
      </header>

      <div>
        <SignupInvites v-if="panel !== 'withdrawn' && panel !== 'groups'" />
        <StaffList v-if="auth.isAdmin && panel === 'list'" @pick="(uid) => changePanel('edit', uid)" />
        <WithdrawnMembers v-if="panel === 'withdrawn'" />
        <MemberGroups v-else-if="panel === 'groups'" />
        <UserNew v-else-if="panel === 'new'" :change-panel="changePanel" />
        <UserEdit
          v-else-if="panel === 'edit'"
          :selected-user-uid="selectedUserUid"
          :change-panel="changePanel"
        />
        <UserList v-else :change-panel="changePanel" />
      </div>

      <UserRemoveConfirmDialog :change-panel="changePanel" />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ArchiveIcon, ComponentIcon, ListIcon, PlusIcon, UsersRoundIcon } from "lucide-vue-next"
import { useNuboAdminContext } from "~/providers/contexts/admin"
import MemberExport from "./components/MemberExport.vue"
import MemberGroups from "./components/MemberGroups.vue"
import StaffList from "./components/StaffList.vue"
import UserEdit from "./components/UserEdit.vue"
import UserList from "./components/UserList.vue"
import UserNew from "./components/UserNew.vue"
import UserRemoveConfirmDialog from "./components/dialogs/UserRemoveConfirmDialog.vue"
import SignupInvites from "./components/SignupInvites.vue"
import WithdrawnMembers from "./components/WithdrawnMembers.vue"

defineOptions({ name: "NuboAdminUser" })

type Panel = "list" | "new" | "edit" | "withdrawn" | "groups"
const { t } = useI18n()
const auth = useAuthStore()
const selectedUserUid = ref<number>(0)
const panel = ref<Panel>("list")
const { loadInitUserList } = useNuboAdminContext()

// 마운트 시점에서 사용자 목록 가져오기
onMounted(async () => {
  await loadInitUserList()
})

// 사용자 목록 영역 내용 변경하기
const changePanel = async (p: Panel, editUserUid: number = 0) => {
  panel.value = p
  selectedUserUid.value = editUserUid
  if (p === "list") {
    await loadInitUserList()
  }
}
</script>
