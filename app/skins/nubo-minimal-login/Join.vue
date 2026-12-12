<template>
  <section class="flex min-h-[calc(100dvh-57px)] items-center justify-center px-4 py-12">
    <div class="w-full max-w-sm rounded-xl border border-border/80 bg-card p-7 sm:p-8">
      <header class="mb-7">
        <p class="nubo-kicker">Join</p>
        <h1 class="mt-2 text-2xl font-semibold tracking-[-0.03em] text-foreground">회원가입</h1>
        <p class="mt-1.5 text-xs text-muted-foreground">{{ description }}</p>
      </header>

      <div class="space-y-4">
        <FormField v-if="signupStatus?.mode === 'disabled'" name="disabled">
          <FormItem class="space-y-2 py-4">
            <p class="text-sm font-medium text-foreground">현재 신규 회원가입을 받지 않습니다.</p>
            <p class="text-xs text-muted-foreground">기존 회원은 평소처럼 로그인할 수 있습니다.</p>
          </FormItem>
          <Button variant="outline" class="w-full" as-child>
            <NuxtLink to="/auth/login">로그인 화면으로</NuxtLink>
          </Button>
        </FormField>

        <template v-else>
          <FormField v-if="isValidCode" name="completed">
            <FormItem class="space-y-1.5 py-4 text-sm text-foreground">
              <p class="font-medium">가입 인증이 완료되었습니다.</p>
              <p class="text-xs text-muted-foreground">이제 계정에 로그인할 수 있습니다.</p>
            </FormItem>
            <Button class="w-full gap-2" as-child>
              <NuxtLink to="/auth/login">
                <LogInIcon class="size-4" /> 로그인 하러가기
              </NuxtLink>
            </Button>
          </FormField>

          <FormField
            v-if="isValidPassword && !isValidCode && signupStatus?.mode === 'verified_email'"
            name="code"
          >
            <FormItem>
              <InputOTP
                v-model="verifyCode"
                :maxlength="6"
                class="mx-auto pb-6 pt-2"
                @complete="verify"
              >
                <InputOTPGroup>
                  <InputOTPSlot :index="0" />
                  <InputOTPSlot :index="1" />
                  <InputOTPSlot :index="2" />
                  <InputOTPSlot :index="3" />
                  <InputOTPSlot :index="4" />
                  <InputOTPSlot :index="5" />
                </InputOTPGroup>
              </InputOTP>
              <Button class="w-full gap-2" @click="verify">
                <BadgeCheckIcon class="size-4" /> 인증 완료
              </Button>
            </FormItem>
          </FormField>

          <FormField v-if="isValidName && !isValidPassword" name="password">
            <FormItem class="space-y-2.5">
              <FormLabel class="text-xs font-medium text-muted-foreground">비밀번호</FormLabel>
              <FormControl>
                <Input
                  v-model="joinPassword"
                  type="password"
                  placeholder="비밀번호 입력"
                  @keyup.enter="submit"
                />
                <Input
                  v-model="joinPassword2"
                  type="password"
                  placeholder="비밀번호 한 번 더 입력"
                  @keyup.enter="submit"
                />
              </FormControl>
            </FormItem>
            <Button class="mt-3 w-full gap-2" @click="submit">
              <SendIcon class="size-4" />
              {{
                signupStatus?.mode === "invite_only"
                  ? "초대 확인 후 가입"
                  : "인증 메일 요청"
              }}
            </Button>
          </FormField>

          <FormField v-if="isValidEmail && !isValidName" name="name">
            <FormItem>
              <FormLabel class="text-xs font-medium text-muted-foreground">닉네임</FormLabel>
              <FormControl>
                <div class="flex items-center gap-2">
                  <Input
                    v-model="joinName"
                    type="text"
                    placeholder="사용할 닉네임"
                    @keyup.enter="isUsedName"
                  />
                  <Button size="sm" class="h-9 shrink-0 gap-1.5" @click="isUsedName">
                    <CheckIcon class="size-3.5" /> 확인
                  </Button>
                </div>
              </FormControl>
            </FormItem>
          </FormField>

          <FormField v-if="signupStatus?.mode === 'invite_only' && !isValidEmail" name="invite">
            <FormItem>
              <FormLabel class="text-xs font-medium text-muted-foreground">초대 코드</FormLabel>
              <FormControl>
                <Input
                  v-model="inviteCode"
                  type="text"
                  placeholder="관리자에게 받은 초대 코드"
                />
              </FormControl>
              <p class="text-[11px] text-muted-foreground">
                초대받은 이메일과 동일한 주소로 가입해 주세요.
              </p>
            </FormItem>
          </FormField>

          <FormField v-if="!isValidEmail" name="email">
            <FormItem>
              <FormLabel class="text-xs font-medium text-muted-foreground">이메일</FormLabel>
              <FormControl>
                <div class="flex items-center gap-2">
                  <Input
                    v-model="joinEmail"
                    type="email"
                    placeholder="name@example.com"
                    @keyup.enter="isUsedEmail"
                  />
                  <Button size="sm" class="h-9 shrink-0 gap-1.5" @click="isUsedEmail">
                    <CheckIcon class="size-3.5" /> 확인
                  </Button>
                </div>
              </FormControl>
            </FormItem>
          </FormField>

          <Button variant="ghost" size="sm" class="w-full gap-1.5 text-xs text-muted-foreground" @click="clearJoinForm">
            <RotateCcwIcon class="size-3.5" /> 처음부터 다시 입력
          </Button>
        </template>
      </div>
    </div>

    <CommonVLoadingDialog v-model="isLoading" />
  </section>
</template>

<script setup lang="ts">
import { BadgeCheckIcon, CheckIcon, LogInIcon, RotateCcwIcon, SendIcon } from "lucide-vue-next"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "~/components/ui/input-otp"
import { useNuboLoginContext } from "~/providers/contexts/login"

defineOptions({ name: "NuboMinimalJoin" })

const {
  joinEmail,
  joinName,
  joinPassword,
  joinPassword2,
  inviteCode,
  signupStatus,
  verifyCode,
  isLoading,
  isValidEmail,
  isValidName,
  isValidPassword,
  isValidCode,
  isUsedEmail,
  isUsedName,
  submit,
  clearJoinForm,
  verify,
  loadSignupStatus,
} = useNuboLoginContext()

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

const description = computed(() => {
  if (!signupStatus.value) return "가입 정책을 확인하고 있습니다."
  if (signupStatus.value.mode === "disabled") return "신규 회원가입이 일시 중단되었습니다."
  if (signupStatus.value.mode === "invite_only") {
    return `초대 코드가 필요합니다 (${step.value}/4)`
  }
  return `이메일 인증 후 가입이 완료됩니다 (${step.value}/5)`
})
</script>
