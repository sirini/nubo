<template>
  <section class="mt-8 border-t pt-6">
    <h3 class="font-semibold">회원 그룹</h3>
    <p class="mt-1 text-sm leading-6 text-muted-foreground">이 회원이 들어갈 그룹을 고릅니다. 여러 그룹에 함께 들 수 있고, 그룹에서 빼면 그 그룹에만 연 게시판이 바로 닫힙니다.</p>
    <p v-if="isLoaded && !groups.length" class="mt-4 text-sm text-muted-foreground">아직 만든 그룹이 없습니다. 사용자 관리 목록 위의 '회원 그룹'에서 먼저 만들어 주세요.</p>
    <template v-else>
      <div class="mt-4 flex flex-wrap gap-x-6 gap-y-3">
        <label v-for="group in groups" :key="group.uid" class="flex cursor-pointer items-center gap-2 text-sm">
          <Checkbox :model-value="mine.includes(group.uid)" @update:model-value="(value) => toggle(group.uid, value === true)" />{{ recoverChars(group.name) }}
        </label>
      </div>
      <div class="mt-4 flex justify-end"><Button type="button" variant="outline" :disabled="isBusy || !isLoaded" @click="save">회원 그룹 저장</Button></div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import type { MemberGroup } from "~/types/memberGroup"

const props = defineProps<{ userUid: number }>()
const { t } = useI18n()
const { loadGroups, loadUserGroups, saveUserGroups } = useMemberGroups()
const groups = ref<MemberGroup[]>([])
const mine = ref<number[]>([])
const isLoaded = ref(false)
const isBusy = ref(false)

const toggle = (uid: number, on: boolean) => {
  mine.value = on ? [...mine.value, uid] : mine.value.filter((item) => item !== uid)
}
const save = async () => {
  isBusy.value = true
  try {
    const response = await saveUserGroups(props.userUid, mine.value)
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    mine.value = response.result
    toast.success("회원 그룹을 저장했습니다")
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    isBusy.value = false
  }
}
onMounted(async () => {
  const [all, own] = await Promise.all([loadGroups(), loadUserGroups(props.userUid)]).catch(() => [null, null])
  if (!all?.success || !own?.success) return void toast.error("회원 그룹을 불러오지 못했습니다")
  groups.value = all.result
  mine.value = own.result
  isLoaded.value = true
})
</script>
