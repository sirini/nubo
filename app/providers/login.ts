import { toTypedSchema } from "@vee-validate/zod"
import { useForm } from "vee-validate"
import * as z from "zod"
import { returnPath } from "~/utils/returnPath"
import type { NuboLoginContext } from "./contexts/login"

export const useLoginProvider = (): NuboLoginContext => {
  const route = useRoute()
  const redirect = returnPath(route.query.redirect) || "/"
  const oauthUrls = useSocialLoginUrls()(redirect)
  const auth = useAuthStore()
  const join = useJoinStore()
  const importedLogin = useImportedLogin()

  const loginSchema = toTypedSchema(
    z.object({
      email: z
        .string()
        .trim()
        .min(1, "이메일 주소를 입력해 주세요.")
        .refine((value) => importedLogin.value || z.string().email().safeParse(value).success, "유효한 이메일 주소가 아닙니다."),
      // 다른 게시판에서 옮겨 온 회원의 비밀번호는 지금 규칙보다 짧을 수 있다. 맞는지는 서버가 확인한다.
      password: z.string().min(1, "비밀번호를 입력해 주세요."),
    }),
  )

  const { handleSubmit } = useForm({
    validationSchema: loginSchema,
    initialValues: {
      email: "",
      password: "",
    },
  })

  const onSubmit = handleSubmit(({ email, password }) => {
    auth.login(email, password, redirect)
  })

  // 가입을 마치면 방금 정한 비밀번호로 바로 로그인하고 보던 화면으로 보낸다. 안 되면 로그인 화면으로 가는 단추가 남는다.
  const enterAfterJoin = async () => {
    if (!join.isValidCode) return
    await auth.login(join.email, join.password, redirect)
    if (auth.isLoggedIn) join.clear()
  }

  return {
    joinEmail: computed({ get: () => join.email, set: (val: string) => (join.email = val) }),
    joinName: computed({ get: () => join.name, set: (val: string) => (join.name = val) }),
    joinPassword: computed({
      get: () => join.password,
      set: (val: string) => (join.password = val),
    }),
    joinPassword2: computed({
      get: () => join.password2,
      set: (val: string) => (join.password2 = val),
    }),
    joinConsent: computed({ get: () => join.consent, set: (val) => (join.consent = val) }),
    inviteCode: computed({ get: () => join.invite, set: (val: string) => (join.invite = val) }),
    signupStatus: computed(() => join.signupStatus),
    verifyCode: computed({ get: () => join.code, set: (val: string) => (join.code = val) }),
    verifyTarget: computed({ get: () => join.target, set: (val: number) => (join.target = val) }),
    isLoading: computed({
      get: () => join.isLoading,
      set: (val: boolean) => (join.isLoading = val),
    }),
    isValidEmail: computed(() => join.isValidEmail),
    isValidName: computed(() => join.isValidName),
    isValidPassword: computed(() => join.isValidPassword),
    isValidCode: computed(() => join.isValidCode),
    isRequestedReset: computed(() => join.isRequestedReset),
    oauthGoogleUrl: oauthUrls.google,
    oauthNaverUrl: oauthUrls.naver,
    oauthKakaoUrl: oauthUrls.kakao,
    resetCode: computed({
      get: () => join.resetCode,
      set: (val: string) => (join.resetCode = val),
    }),
    resetTarget: computed({
      get: () => join.resetTarget,
      set: (val: number) => (join.resetTarget = val),
    }),
    resetPassword: computed({
      get: () => join.resetPassword,
      set: (val: string) => (join.resetPassword = val),
    }),
    resetPassword2: computed({
      get: () => join.resetPassword2,
      set: (val: string) => (join.resetPassword2 = val),
    }),
    login: onSubmit,
    isUsedEmail: async () => {
      await join.isUsedEmail()
    },
    isUsedName: async () => {
      await join.isUsedName()
    },
    submit: async () => {
      await join.submit()
      await enterAfterJoin()
    },
    loadSignupStatus: () => join.loadSignupStatus(),
    clearJoinForm: () => join.clear(),
    verify: async () => {
      await join.verify()
      await enterAfterJoin()
    },
    requestResetPassword: async () => {
      await join.requestResetPassword()
    },
    updateUserPassword: async () => {
      await join.updatePassword()
    },
  }
}
