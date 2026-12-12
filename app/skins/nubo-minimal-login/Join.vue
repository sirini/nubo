<template>
  <section class="flex min-h-[calc(100dvh-57px)] items-center justify-center px-4 py-12">
    <div class="w-full max-w-sm rounded-xl border border-border/80 bg-card p-7 sm:p-8">
      <header class="mb-7">
        <p class="nubo-kicker">Join</p>
        <h1 class="mt-2 text-2xl font-semibold tracking-[-0.03em] text-foreground">{{ t("auth.joinTitle") }}</h1>
        <p class="mt-1.5 text-xs text-muted-foreground">{{ description }}</p>
      </header>

      <div class="space-y-4">
        <FormField v-if="signupStatus?.mode === 'disabled'" name="disabled">
          <FormItem class="space-y-2 py-4">
            <p class="text-sm font-medium text-foreground">{{ t("auth.joinDisabledTitle") }}</p>
            <p class="text-xs text-muted-foreground">{{ t("auth.joinDisabledDesc") }}</p>
          </FormItem>
          <Button variant="outline" class="w-full" as-child>
            <NuxtLink to="/auth/login">{{ t("auth.goToLogin") }}</NuxtLink>
          </Button>
        </FormField>

        <template v-else>
          <FormField v-if="isValidCode" name="completed">
            <FormItem class="space-y-1.5 py-4 text-sm text-foreground">
              <p class="font-medium">{{ t("auth.joinCompletedTitle") }}</p>
              <p class="text-xs text-muted-foreground">{{ t("auth.joinCompletedDesc") }}</p>
            </FormItem>
            <Button class="w-full gap-2" as-child>
              <NuxtLink to="/auth/login">
                <LogInIcon class="size-4" /> {{ t("auth.goToLoginAction") }}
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
                <BadgeCheckIcon class="size-4" /> {{ t("auth.verifyComplete") }}
              </Button>
            </FormItem>
          </FormField>

          <FormField v-if="isValidName && !isValidPassword" name="password">
            <FormItem class="space-y-2.5">
              <FormLabel class="text-xs font-medium text-muted-foreground">{{ t("auth.password") }}</FormLabel>
              <FormControl>
                <Input
                  v-model="joinPassword"
                  type="password"
                  :placeholder="t('auth.passwordPlaceholder')"
                  @keyup.enter="submit"
                />
                <Input
                  v-model="joinPassword2"
                  type="password"
                  :placeholder="t('auth.passwordConfirmPlaceholder')"
                  @keyup.enter="submit"
                />
              </FormControl>
            </FormItem>
            <Button class="mt-3 w-full gap-2" @click="submit">
              <SendIcon class="size-4" />
              {{
                signupStatus?.mode === "invite_only"
                  ? t("auth.joinInviteSubmit")
                  : t("auth.joinVerifySubmit")
              }}
            </Button>
          </FormField>

          <FormField v-if="isValidEmail && !isValidName" name="name">
            <FormItem>
              <FormLabel class="text-xs font-medium text-muted-foreground">{{ t("auth.nickname") }}</FormLabel>
              <FormControl>
                <div class="flex items-center gap-2">
                  <Input
                    v-model="joinName"
                    type="text"
                    :placeholder="t('auth.nicknamePlaceholder')"
                    @keyup.enter="isUsedName"
                  />
                  <Button size="sm" class="h-9 shrink-0 gap-1.5" @click="isUsedName">
                    <CheckIcon class="size-3.5" /> {{ t("common.confirm") }}
                  </Button>
                </div>
              </FormControl>
            </FormItem>
          </FormField>

          <FormField v-if="signupStatus?.mode === 'invite_only' && !isValidEmail" name="invite">
            <FormItem>
              <FormLabel class="text-xs font-medium text-muted-foreground">{{ t("auth.inviteCode") }}</FormLabel>
              <FormControl>
                <Input
                  v-model="inviteCode"
                  type="text"
                  :placeholder="t('auth.invitePlaceholder')"
                />
              </FormControl>
              <p class="text-[11px] text-muted-foreground">
                {{ t("auth.inviteHint") }}
              </p>
            </FormItem>
          </FormField>

          <FormField v-if="!isValidEmail" name="email">
            <FormItem>
              <FormLabel class="text-xs font-medium text-muted-foreground">{{ t("auth.email") }}</FormLabel>
              <FormControl>
                <div class="flex items-center gap-2">
                  <Input
                    v-model="joinEmail"
                    type="email"
                    placeholder="name@example.com"
                    @keyup.enter="isUsedEmail"
                  />
                  <Button size="sm" class="h-9 shrink-0 gap-1.5" @click="isUsedEmail">
                    <CheckIcon class="size-3.5" /> {{ t("common.confirm") }}
                  </Button>
                </div>
              </FormControl>
            </FormItem>
          </FormField>

          <Button variant="ghost" size="sm" class="w-full gap-1.5 text-xs text-muted-foreground" @click="clearJoinForm">
            <RotateCcwIcon class="size-3.5" /> {{ t("auth.restartForm") }}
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

const description = computed(() => {
  if (!signupStatus.value) return t("auth.checkingPolicy")
  if (signupStatus.value.mode === "disabled") return t("auth.policyDisabled")
  if (signupStatus.value.mode === "invite_only") {
    return t("auth.policyInvite", { step: step.value })
  }
  return t("auth.policyEmail", { step: step.value })
})
</script>
