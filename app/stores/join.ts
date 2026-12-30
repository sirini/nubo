import { toast } from "vue-sonner"
import { CODE } from "~/types/common"
import type { SignupStatus } from "~/types/auth"
import type { ConsentAnswers, SignupConsent } from "~/types/consent"

export const useJoinStore = defineStore("join", () => {
  const {
    checkUsedEmail,
    checkUsedName,
    submitJoinForm,
    getSignupStatus,
    verifyUser,
    updateUserPassword,
    resetUserPassword,
  } = useAuth()
  const { legal, newsletterIntro } = useSiteNotices()
  const { t } = useI18n()
  const consent = ref<ConsentAnswers>({ terms: false, age14: false, newsletter: false })
  const signupConsent = (): SignupConsent => ({
    termsVersion: legal("terms").current.version,
    privacyVersion: legal("privacy").current.version,
    age14: consent.value.age14,
    ...(newsletterIntro.value ? { newsletter: consent.value.newsletter } : {}),
  })
  const code = ref<string>("")
  const email = ref<string>("")
  const name = ref<string>("")
  const password = ref<string>("")
  const password2 = ref<string>("")
  const target = ref<number>(0)
  const invite = ref<string>("")
  const signupStatus = ref<SignupStatus | null>(null)
  const isLoading = ref<boolean>(false)
  const isValidEmail = ref<boolean>(false)
  const isValidName = ref<boolean>(false)
  const isValidPassword = ref<boolean>(false)
  const isValidCode = ref<boolean>(false)
  const isRequestedReset = ref<boolean>(false)
  const resetCode = ref<string>("")
  const resetTarget = ref<number>(0)
  const resetPassword = ref<string>("")
  const resetPassword2 = ref<string>("")
  const EMAIL_REGEX =
    /^(?!.*\.\.)(?!\.)(?!.*\.$)[A-Za-z0-9!#$%&'*+/=?^_`{|}~.-]+@(?:(?!-)[A-Za-z0-9-]{1,63}(?<!-)\.)+[A-Za-z]{2,}$/
  const PW_REGEX = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9\s])[^\s]{8,}$/

  const loadSignupStatus = async () => {
    try {
      const response = await getSignupStatus()
      if (response.success) signupStatus.value = response.result
    } catch {
      signupStatus.value = null
    }
  }

  // 이미 등록된 이메일 주소인지 확인 (true: 이미 사용중)
  const isUsedEmail = async () => {
    if (EMAIL_REGEX.test(email.value) === false) {
      toast(`⚠️ 이메일 형식이 올바르지 않습니다: ${email.value}`)
      return
    }
    try {
      isLoading.value = true
      const response = await checkUsedEmail(email.value)
      if (!response.success) {
        toast(`❌ 이메일 중복 확인을 하지 못했습니다: ${apiErrorText(response.error, t)}`)
        return
      }
      isValidEmail.value = !response.result
      if (!isValidEmail.value) {
        toast(`⚠️ 이미 사용중인 메일 주소입니다: ${email.value}`)
        email.value = ""
        return
      }
      toast(`✅ 사용 가능한 메일 주소입니다: ${email.value}`)
    } catch (e) {
      toast(`❌ 이메일 중복 확인을 하지 못했습니다: ${e}`)
    } finally {
      isLoading.value = false
    }
  }

  // 이미 등록된 이름인지 확인 (true: 이미 사용중)
  const isUsedName = async () => {
    if (name.value.length < 2) {
      toast(`⚠️ 이름은 최소 2글자 이상이어야 합니다: ${name.value}`)
      return
    }
    try {
      isLoading.value = true
      const response = await checkUsedName(name.value)
      if (!response.success) {
        toast(`❌ 이름 중복 확인을 하지 못했습니다: ${apiErrorText(response.error, t)}`)
        return
      }
      isValidName.value = !response.result
      if (!isValidName.value) {
        toast(`⚠️ 이미 사용중인 이름입니다: ${name.value}`)
        name.value = ""
        return
      }
      toast(`✅ 사용 가능한 이름입니다: ${name.value}`)
    } catch (e) {
      toast(`❌ 이름 중복 확인을 하지 못했습니다: ${e}`)
    } finally {
      isLoading.value = false
    }
  }

  // 입력한 비밀번호가 유효한지 확인
  const submit = async () => {
    if (!consent.value.terms || !consent.value.age14) {
      toast(`⚠️ ${t("consent.requiredMissing")}`)
      return
    }
    if (!PW_REGEX.test(password.value) || !PW_REGEX.test(password2.value)) {
      toast(`⚠️ 비밀번호는 8글자 이상, 영문/숫자/특수기호 조합이 필요합니다`)
      password.value = ""
      password2.value = ""
      return
    }
    if (password.value !== password2.value) {
      toast(`⚠️ 입력한 비밀번호가 서로 다릅니다`)
      password.value = ""
      password2.value = ""
      return
    }
    try {
      isLoading.value = true
      let inviteToken = invite.value.trim()
      try {
        inviteToken = new URL(inviteToken).searchParams.get("invite") || inviteToken
      } catch {
        // Raw invitation tokens are expected to be non-URL strings.
      }
      const response = await submitJoinForm({
        id: email.value,
        password: password.value,
        name: name.value,
        invite: inviteToken,
        consent: signupConsent(),
      })
      if (!response.success || !response.result) {
        if (response.code === CODE.MAIL_NOT_CONFIGURED) {
          toast(
            `❌ 현재 사이트의 이메일 발송 기능이 준비되지 않았습니다. 관리자에게 문의해 주세요.`,
          )
          return
        }
        if (response.code === CODE.RATE_LIMITED) {
          toast(`⚠️ 인증 메일을 방금 요청했습니다. 잠시 후 다시 시도해 주세요.`)
          return
        }
        if (response.code === CODE.SIGNUP_DISABLED) {
          toast(`❌ 현재 사이트는 신규 회원가입을 받지 않습니다.`)
          return
        }
        if (response.code === CODE.INVALID_INVITE) {
          toast(`❌ 초대 링크가 올바르지 않거나 만료·사용·취소되었습니다.`)
          return
        }
        toast(`❌ 인증 메일 발송을 하지 못했습니다: ${apiErrorText(response.error, t)}`)
        return
      }
      if (response.result.completed) {
        isValidPassword.value = true
        isValidCode.value = true
        toast(`✅ 초대 확인이 완료되어 회원가입되었습니다.`)
        return
      }
      toast(
        `✅ 인증코드 6자리를 ${email.value}로 요청했습니다. 받은 편지함과 스팸함을 확인해 주세요.`,
      )
      target.value = response.result.target
      isValidPassword.value = true
    } catch (e) {
      toast(`❌ 인증 메일 발송을 하지 못했습니다: ${e}`)
    } finally {
      isLoading.value = false
    }
  }

  // 인증 코드 입력 받아서 마지막으로 사용자 인증 완료하기
  const verify = async () => {
    if (code.value.length !== 6) {
      toast(`⚠️ 인증 코드는 6글자입니다`)
      return
    }
    try {
      isLoading.value = true
      const response = await verifyUser({
        id: email.value,
        password: password.value,
        name: name.value,
        target: target.value,
        code: code.value,
        consent: signupConsent(),
      })
      if (!response.success) {
        toast(`❌ 인증 코드를 확인하지 못했습니다: ${apiErrorText(response.error, t)}`)
        return
      }
      if (!response.result) {
        toast(`⚠️ 인증 코드가 다릅니다, 다시 확인해주세요`)
        code.value = ""
        return
      }
      isValidCode.value = true
      toast(`✅ 인증이 성공적으로 완료되었습니다`)
    } catch (e) {
      toast(`❌ 인증 코드를 확인하지 못했습니다: ${e}`)
    } finally {
      isLoading.value = false
    }
  }

  // 비밀번호 초기화 요청 보내기
  const requestResetPassword = async () => {
    if (!EMAIL_REGEX.test(email.value)) {
      toast(`⚠️ 이메일 형식이 올바르지 않습니다: ${email.value}`)
      return
    }
    try {
      isLoading.value = true
      const response = await resetUserPassword({
        email: email.value,
      })
      if (!response.success) {
        if (response.code === CODE.MAIL_NOT_CONFIGURED) {
          toast(
            `❌ 현재 사이트의 이메일 발송 기능이 준비되지 않았습니다. 관리자에게 문의해 주세요.`,
          )
          return
        }
        toast(`❌ 비밀번호 초기화 요청을 보내지 못했습니다: ${apiErrorText(response.error, t)}`)
        return
      }
      toast(`✅ 요청을 보냈습니다: 이메일에서 받은편지함 혹은 스팸함을 확인해주세요`)
      isRequestedReset.value = true
    } catch (e) {
      toast(`❌ 비밀번호 초기화 요청을 보내지 못했습니다: ${e}`)
    } finally {
      isLoading.value = false
    }
  }

  // 새 비밀번호로 업데이트하기
  const updatePassword = async () => {
    if (!PW_REGEX.test(resetPassword.value) || !PW_REGEX.test(resetPassword2.value)) {
      toast(`⚠️ 비밀번호는 8글자 이상, 영문/숫자/특수기호 조합이 필요합니다`)
      resetPassword.value = ""
      resetPassword2.value = ""
      return
    }
    if (resetPassword.value !== resetPassword2.value) {
      toast(`⚠️ 입력한 비밀번호가 서로 다릅니다`)
      resetPassword.value = ""
      resetPassword2.value = ""
      return
    }
    try {
      isLoading.value = true
      const response = await updateUserPassword({
        code: resetCode.value,
        target: resetTarget.value,
        password: resetPassword.value,
      })
      if (!response.success) {
        toast(`❌ 비밀번호를 변경하지 못했습니다: ${apiErrorText(response.error, t)}`)
        return
      }
      if (!response.result) {
        toast(`❌ 인증 코드가 올바르지 않습니다, 다시 메일을 확인해보세요`)
        return
      }
      toast(`✅ 비밀번호를 성공적으로 변경하였습니다, 로그인 페이지로 곧 이동합니다`)
      setTimeout(() => {
        navigateTo(`/auth/login`)
      }, 3000)
    } catch (e) {
      toast(`❌ 비밀번호를 변경하지 못했습니다: ${e}`)
    } finally {
      isLoading.value = false
    }
  }

  // 입력값들 초기화하고 이메일 입력부터 다시 진행
  const clear = () => {
    consent.value = { terms: false, age14: false, newsletter: false }
    email.value = ""
    name.value = ""
    password.value = ""
    password2.value = ""
    target.value = 0
    code.value = ""
    isValidEmail.value = false
    isValidName.value = false
    isValidPassword.value = false
    isValidCode.value = false
  }

  return {
    code,
    consent,
    email,
    name,
    password,
    password2,
    target,
    invite,
    signupStatus,
    isLoading,
    isValidEmail,
    isValidName,
    isValidPassword,
    isValidCode,
    isRequestedReset,
    resetCode,
    resetTarget,
    resetPassword,
    resetPassword2,

    submit,
    isUsedEmail,
    isUsedName,
    clear,
    loadSignupStatus,
    verify,
    requestResetPassword,
    updatePassword,
  }
})
