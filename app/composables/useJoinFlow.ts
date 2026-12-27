import { useNuboLoginContext } from "~/providers/contexts/login"

// 회원가입 화면이 함께 쓰는 흐름: 초대 주소 받기, 가입 방식 불러오기, 지금 몇 번째 단계인지.
export const useJoinFlow = () => {
  const { inviteCode, signupStatus, isValidEmail, isValidName, isValidPassword, isValidCode, loadSignupStatus } =
    useNuboLoginContext()
  const { t } = useI18n()
  const route = useRoute()
  const router = useRouter()

  onMounted(async () => {
    const token = typeof route.query.invite === "string" ? route.query.invite : ""
    if (token) {
      inviteCode.value = token
      await router.replace({ path: route.path, query: {} })
    }
    await loadSignupStatus()
  })

  const step = computed(() => {
    if (isValidCode.value) return signupStatus.value?.mode === "invite_only" ? 4 : 5
    if (isValidPassword.value) return 4
    if (isValidName.value) return 3
    if (isValidEmail.value) return 2
    return 1
  })
  const totalSteps = computed(() => (signupStatus.value?.mode === "invite_only" ? 4 : 5))

  const description = computed(() => {
    if (!signupStatus.value) return t("auth.checkingPolicy")
    if (signupStatus.value.mode === "disabled") return t("auth.policyDisabled")
    if (signupStatus.value.mode === "invite_only") return t("auth.policyInvite", { step: step.value })
    return t("auth.policyEmail", { step: step.value })
  })

  return { description, step, totalSteps, signupStatus }
}
