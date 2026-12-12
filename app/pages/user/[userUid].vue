<template>
  <component :is="selectedSkin" />
</template>

<script setup lang="ts">
import { nuboProfileKey } from "~/providers/contexts/profile"
import { useProfileProvider } from "~/providers/profile"

const { settings } = useSkins()
const route = useRoute()
const auth = useAuthStore()
const chat = useChatStore()
const report = useReportStore()

const targetUserUid = computed(() => parseInt(route.params.userUid as string))

const limit = 5
const modules = import.meta.glob("~/skins/*/Profile.vue")
const selectedSkin = getSkin(modules, () => settings.value.profile, "nubo-minimal-profile")

await Promise.all([
  auth.getInitOtherUserInfo(targetUserUid.value),
  auth.getInitUserLatestContent(targetUserUid.value, limit),
  chat.getChatHistory(targetUserUid.value),
  report.loadReportStatus(targetUserUid.value),
])

provide(nuboProfileKey, useProfileProvider())
</script>
