<template>
  <section class="flex min-h-[calc(100dvh-57px)] items-center justify-center px-4 py-12">
    <div class="w-full max-w-sm rounded-xl border border-border/80 bg-card p-7 sm:p-8">
      <header class="mb-6">
        <p class="nubo-kicker">Password</p>
        <h1 class="mt-2 text-2xl font-semibold tracking-[-0.03em] text-foreground">
          {{ t("auth.resetTitle") }}
        </h1>
        <p class="mt-1.5 text-xs text-muted-foreground">
          {{ t("auth.resetDesc") }}
        </p>
      </header>

      <div class="space-y-4">
        <FormField v-if="isRequestedReset" name="requestedReset">
          <FormItem class="space-y-1.5 py-3 text-sm">
            <p class="font-medium text-foreground">{{ t("auth.resetSentTitle") }}</p>
            <p class="text-xs text-muted-foreground">{{ t("auth.resetSentDesc") }}</p>
          </FormItem>
          <Button variant="outline" class="w-full" as-child>
            <NuxtLink to="/auth/login">{{ t("auth.backToLogin") }}</NuxtLink>
          </Button>
        </FormField>

        <FormField v-else name="resetPassword">
          <FormItem>
            <FormLabel class="text-xs font-medium text-muted-foreground">{{ t("auth.email") }}</FormLabel>
            <FormControl>
              <Input
                v-model="joinEmail"
                type="email"
                placeholder="name@example.com"
                @keyup.enter="requestResetPassword"
              />
            </FormControl>
          </FormItem>

          <Button class="mt-4 w-full gap-2" @click="requestResetPassword">
            <MailIcon class="size-4" /> {{ t("auth.sendResetMail") }}
          </Button>
        </FormField>
      </div>
    </div>

    <CommonVLoadingDialog v-model="isLoading" />
  </section>
</template>

<script setup lang="ts">
import { MailIcon } from "lucide-vue-next"
import { useNuboLoginContext } from "~/providers/contexts/login"

const { t } = useI18n()
const { isLoading, joinEmail, isRequestedReset, requestResetPassword } = useNuboLoginContext()
</script>
