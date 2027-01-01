<template>
  <AnonymousProfile v-if="auth.otherUser.anonymous" />
  <component :is="selectedSkin" v-else />
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import AnonymousProfile from "~/components/profile/AnonymousProfile.vue"
import { nuboProfileKey } from "~/providers/contexts/profile"
import { useProfileProvider } from "~/providers/profile"

// 프로필은 지금까지도 회원만 볼 수 있었다(비회원은 401 오류 문구와 함께 로그인으로 보내졌다). 같은 동작을 오류 없이 한다.
definePageMeta({ middleware: "auth" as never })

const { settings } = useSkins()
const { t } = useI18n()
const route = useRoute()
const auth = useAuthStore()
const chat = useChatStore()
const report = useReportStore()

const targetUserUid = computed(() => parseInt(route.params.userUid as string))

const limit = 5
const modules = import.meta.glob("~/skins/*/Profile.vue")
const selectedSkin = getSkin(modules, () => settings.value.profile, "nubo-minimal-profile")

// 네이버 계정 연결을 마치고 돌아왔을 때 결과를 한 번만 알린다.
onMounted(async () => {
  const { naver, ...query } = route.query
  if (!naver) return
  if (naver === "linked") toast.success(t("profile.naverLinked"))
  else toast.error(t(naver === "conflict" ? "profile.naverConflict" : "profile.naverFailed"))
  await navigateTo({ path: route.path, query }, { replace: true })
})

await Promise.all([
  auth.getInitOtherUserInfo(targetUserUid.value),
  auth.getInitUserLatestContent(targetUserUid.value, limit),
  chat.getChatHistory(targetUserUid.value),
  report.loadReportStatus(targetUserUid.value),
])

provide(nuboProfileKey, useProfileProvider())
</script>
