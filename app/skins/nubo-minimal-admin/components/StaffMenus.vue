<template>
  <section class="mt-8 border-t pt-6">
    <h3 class="font-semibold">관리 업무 맡기기</h3>
    <p class="mt-1 text-sm leading-6 text-muted-foreground">고른 메뉴만 이 회원에게 열립니다. 운영 정책, AI, 스킨, 단체 메일, 게시판과 계정 삭제, 비밀번호 변경은 맡길 수 없습니다. '사용자 관리'를 맡기면 모든 회원의 메일 주소를 볼 수 있으니 믿을 수 있는 분께만 맡겨 주세요.</p>
    <div class="mt-4 flex flex-wrap gap-x-6 gap-y-3">
      <label v-for="item in choices" :key="item.value" class="flex cursor-pointer items-center gap-2 text-sm">
        <Checkbox :model-value="menus.includes(item.value)" @update:model-value="(value) => toggle(item.value, value === true)" />{{ item.label }}
      </label>
    </div>
    <div class="mt-4 flex justify-end"><Button type="button" variant="outline" :disabled="isBusy || !isLoaded" @click="save">맡긴 업무 저장</Button></div>
  </section>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import type { AdminMenu } from "~/types/admin"
import { STAFF_MENUS, type Staff } from "~/types/site"

const props = defineProps<{ userUid: number }>()
const { t } = useI18n()
const { items } = useAdminMenu("User")
const { loadStaff, saveStaff } = useSiteAdmin()
const choices = computed(() => items.value.filter((item) => STAFF_MENUS.includes(item.value)))
const menus = ref<AdminMenu[]>([])
const isLoaded = ref(false)
const isBusy = ref(false)

const show = (staff: Staff[]) => {
  menus.value = staff.find((item) => item.user.uid === props.userUid)?.menus ?? []
}
const toggle = (menu: AdminMenu, on: boolean) => {
  menus.value = on ? [...menus.value, menu] : menus.value.filter((item) => item !== menu)
}
const save = async () => {
  isBusy.value = true
  try {
    const response = await saveStaff(props.userUid, menus.value)
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    show(response.result)
    toast.success(menus.value.length ? "맡긴 업무를 저장했습니다" : "맡긴 업무를 모두 거두었습니다")
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    isBusy.value = false
  }
}
onMounted(async () => {
  const response = await loadStaff().catch(() => null)
  if (!response?.success) return
  show(response.result)
  isLoaded.value = true
})
</script>
