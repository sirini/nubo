<template>
  <section class="flex min-h-[calc(100dvh-57px)] items-center justify-center px-4 py-12">
    <div class="w-full max-w-sm rounded-xl border border-border/80 bg-card p-7 sm:p-8">
      <header class="mb-6">
        <p class="nubo-kicker">Password</p>
        <h1 class="mt-2 text-2xl font-semibold tracking-[-0.03em] text-foreground">
          {{ t("auth.changePasswordTitle") }}
        </h1>
        <p class="mt-1.5 text-xs text-muted-foreground">{{ t("auth.changePasswordDesc") }}</p>
      </header>

      <div class="space-y-4">
        <FormField name="newPassword">
          <FormItem class="space-y-2.5">
            <FormLabel class="text-xs font-medium text-muted-foreground">{{ t("auth.newPassword") }}</FormLabel>
            <FormControl>
              <Input
                v-model="resetPassword"
                type="password"
                :placeholder="t('auth.newPassword')"
                @keyup.enter="updateUserPassword"
              />
              <Input
                v-model="resetPassword2"
                type="password"
                :placeholder="t('auth.newPasswordConfirm')"
                @keyup.enter="updateUserPassword"
              />
            </FormControl>
          </FormItem>

          <div class="mt-4 space-y-2">
            <Button class="w-full gap-2" @click="updateUserPassword">
              <CheckIcon class="size-4" /> {{ t("auth.changePasswordSubmit") }}
            </Button>
            <Button variant="outline" class="w-full gap-2" as-child>
              <NuxtLink to="/auth/login">
                <LogInIcon class="size-4" /> {{ t("auth.goToLogin") }}
              </NuxtLink>
            </Button>
          </div>
        </FormField>
      </div>
    </div>

    <CommonVLoadingDialog v-model="isLoading" />
  </section>
</template>

<script setup lang="ts">
import { CheckIcon, LogInIcon } from "lucide-vue-next"
import { useNuboLoginContext } from "~/providers/contexts/login"

const { t } = useI18n()
const { isLoading, resetPassword, resetPassword2, updateUserPassword } = useNuboLoginContext()
</script>
