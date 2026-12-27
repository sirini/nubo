<template>
  <div>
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

    <CommonVLoadingDialog v-model="isLoading" />
  </div>
</template>

<script setup lang="ts">
import { CheckIcon, LogInIcon } from "lucide-vue-next"
import { useNuboLoginContext } from "~/providers/contexts/login"

// 메일의 링크로 들어와 새 비밀번호를 정하는 양식.
const { t } = useI18n()
const { isLoading, resetPassword, resetPassword2, updateUserPassword } = useNuboLoginContext()
</script>
