<template>
  <section class="flex min-h-[calc(100dvh-57px)] items-center justify-center px-4 py-12">
    <div class="w-full max-w-sm rounded-xl border border-border/80 bg-card p-7 sm:p-8">
      <header class="mb-7">
        <p class="nubo-kicker">Account</p>
        <h1 class="mt-2 text-2xl font-semibold tracking-[-0.03em] text-foreground">{{ t("auth.loginTitle") }}</h1>
        <p class="mt-1.5 text-xs text-muted-foreground">{{ t("auth.loginSubtitle") }}</p>
      </header>

      <p
        v-if="route.query.oauth === 'naver-link'"
        role="alert"
        class="mb-5 rounded-md border border-border bg-muted/50 p-3 text-xs leading-5 text-foreground"
      >
        {{ t("auth.naverLinkRequired") }}
      </p>

      <form class="space-y-4" @submit="login">
        <FormField v-slot="{ componentField }" name="email">
          <FormItem>
            <FormLabel class="text-xs font-medium text-muted-foreground">{{ t("auth.email") }}</FormLabel>
            <FormControl>
              <Input
                type="email"
                placeholder="name@example.com"
                autocomplete="email"
                v-bind="componentField"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>

        <FormField v-slot="{ componentField }" name="password">
          <FormItem>
            <div class="flex items-center justify-between">
              <FormLabel class="text-xs font-medium text-muted-foreground">{{ t("auth.password") }}</FormLabel>
              <NuxtLink
                to="/auth/reset-password"
                class="text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                {{ t("auth.forgotPassword") }}
              </NuxtLink>
            </div>
            <FormControl>
              <Input
                type="password"
                :placeholder="t('auth.passwordPlaceholder')"
                autocomplete="current-password"
                v-bind="componentField"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>

        <Button type="submit" class="mt-2 h-10 w-full gap-2">
          <LogInIcon class="size-4" /> {{ t("auth.loginTitle") }}
        </Button>
      </form>

      <div
        class="relative my-6 text-center text-xs after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border/70"
      >
        <span class="relative z-10 bg-card px-2.5 text-muted-foreground">
          {{
            signupStatus?.oauthRegistrationAllowed === false
              ? t("auth.oauthExistingOnly")
              : t("auth.oauthContinue")
          }}
        </span>
      </div>

      <div class="grid grid-cols-3 gap-2">
        <Button as-child variant="outline" size="sm" class="h-9 w-full gap-1.5 text-xs">
          <NuxtLink :href="oauthGoogleUrl" external>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" class="size-3.5 shrink-0">
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
              />
              <path
                fill="#FBBC05"
                d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24s.92 7.54 2.56 10.78l7.97-6.19z"
              />
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
              />
            </svg>
            {{ t("auth.google") }}
          </NuxtLink>
        </Button>

        <Button as-child variant="outline" size="sm" class="h-9 w-full gap-1.5 text-xs">
          <NuxtLink :href="oauthNaverUrl" external>
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" class="size-3 shrink-0">
              <path
                d="M16.273 12.845L7.376 0H0v24h7.727V11.155L16.624 24H24V0h-7.727v12.845z"
                fill="#03C75A"
              />
            </svg>
            {{ t("auth.naver") }}
          </NuxtLink>
        </Button>

        <Button as-child variant="outline" size="sm" class="h-9 w-full gap-1.5 text-xs">
          <NuxtLink :href="oauthKakaoUrl" external>
            <svg
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
              fill="#FEE500"
              class="size-3.5 shrink-0"
            >
              <path
                d="M12 3c-5.523 0-10 3.53-10 7.885 0 2.815 1.872 5.285 4.687 6.68-.153.528-.984 3.4-1.017 3.624 0 0-.02.169.09.234a.3.3 0 0 0 .24.04c.315-.043 3.649-2.385 4.226-2.792A12.608 12.608 0 0 0 12 18.885c5.523 0 10-3.53 10-7.885S17.523 3 12 3z"
              />
            </svg>
            {{ t("auth.kakao") }}
          </NuxtLink>
        </Button>
      </div>

      <p
        v-if="signupStatus?.mode !== 'disabled'"
        class="mt-6 text-center text-xs text-muted-foreground"
      >
        {{ t("auth.noAccountYet") }}
        <NuxtLink to="/auth/join" class="ml-1 font-medium text-foreground underline-offset-4 hover:underline">
          {{ t("account.join") }}
        </NuxtLink>
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { LogInIcon } from "lucide-vue-next"
import { useNuboLoginContext } from "~/providers/contexts/login"

defineOptions({ name: "NuboMinimalLogin" })

const { t } = useI18n()
const route = useRoute()
const { oauthGoogleUrl, oauthNaverUrl, oauthKakaoUrl, login } = useNuboLoginContext()
const { getSignupStatus } = useAuth()
const signupStatus = ref<import("~/types/auth").SignupStatus | null>(null)

onMounted(async () => {
  try {
    const response = await getSignupStatus()
    if (response.success) signupStatus.value = response.result
  } catch {
    signupStatus.value = null
  }
})
</script>
