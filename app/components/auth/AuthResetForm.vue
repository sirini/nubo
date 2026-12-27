<template>
  <div>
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

    <CommonVLoadingDialog v-model="isLoading" />
  </div>
</template>

<script setup lang="ts">
import { MailIcon } from "lucide-vue-next"
import { useNuboLoginContext } from "~/providers/contexts/login"

// 비밀번호 재설정 메일을 요청하는 양식.
const { t } = useI18n()
const { isLoading, joinEmail, isRequestedReset, requestResetPassword } = useNuboLoginContext()
</script>
