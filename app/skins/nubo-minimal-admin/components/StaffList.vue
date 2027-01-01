<template>
  <div v-if="staff.length" class="border-b px-4 py-3 text-sm sm:px-6">
    <p class="font-medium">관리 업무를 맡은 회원</p>
    <ul class="mt-2 flex flex-wrap gap-x-5 gap-y-1.5">
      <li v-for="item in staff" :key="item.user.uid">
        <button type="button" class="underline-offset-4 hover:underline" @click="emit('pick', item.user.uid)">{{ recoverChars(item.user.name) }}</button>
        <span class="ml-1.5 text-muted-foreground">{{ item.menus.map(labelOf).join(", ") }}</span>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import type { AdminMenu } from "~/types/admin"
import type { Staff } from "~/types/site"

const emit = defineEmits<{ pick: [userUid: number] }>()
const { items } = useAdminMenu("User")
const { loadStaff } = useSiteAdmin()
const staff = ref<Staff[]>([])
const labelOf = (menu: AdminMenu) => items.value.find((item) => item.value === menu)?.label ?? menu
onMounted(async () => {
  const response = await loadStaff().catch(() => null)
  if (response?.success) staff.value = response.result
})
</script>
