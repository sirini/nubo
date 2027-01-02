<template>
  <div>
  <p
    v-if="route.query.oauth === 'naver-link'"
    role="alert"
    class="mb-5 rounded-md border border-border bg-muted/50 p-3 text-xs leading-5 text-foreground"
  >
    {{ t("auth.naverLinkRequired") }}
  </p>
  <p v-else-if="route.query.oauth === 'blocked'" role="alert" class="mb-5 rounded-md border border-border bg-muted/50 p-3 text-xs leading-5 text-foreground">{{ t("apiError.ipBlocked") }}</p>
  <p v-else-if="route.query.oauth === 'stopped' || route.query.oauth === 'closed'" role="alert" class="mb-5 rounded-md border border-border bg-muted/50 p-3 text-xs leading-5 text-foreground">
    {{ t(route.query.oauth === "closed" ? "auth.oauthClosed" : "auth.oauthStopped") }}
  </p>

  <form class="space-y-4" @submit="login">
    <FormField v-slot="{ componentField }" name="email">
      <FormItem>
        <FormLabel class="text-xs font-medium text-muted-foreground">{{ importedLogin ? t("auth.emailOrOldId") : t("auth.email") }}</FormLabel>
        <FormControl>
          <Input
            :type="importedLogin ? 'text' : 'email'"
            :placeholder="importedLogin ? undefined : 'name@example.com'"
            :autocomplete="importedLogin ? 'username' : 'email'"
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
    v-if="signupStatus?.oauthProviders?.length !== 0"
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

  <SocialLogin :redirect="route.query.redirect" />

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
</template>

<script setup lang="ts">
import { LogInIcon } from "lucide-vue-next"
import SocialLogin from "~/components/auth/SocialLogin.vue"
import { useNuboLoginContext } from "~/providers/contexts/login"

// 로그인 양식. 제목과 둘레는 인증 스킨이 그린다.
const { t } = useI18n()
const route = useRoute()
const { login } = useNuboLoginContext()
const importedLogin = useImportedLogin()
const { status: signupStatus, load } = useSignupStatus()

onMounted(async () => {
  const status = await load()
  if (status) importedLogin.value = Boolean(status.importedLogin)
})
</script>
