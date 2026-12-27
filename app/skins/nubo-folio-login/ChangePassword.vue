<template>
  <FolioAuthFrame :title="t('auth.changePasswordTitle')" :description="t('auth.changePasswordDesc')">
    <AuthChangePasswordForm />
  </FolioAuthFrame>
</template>

<script setup lang="ts">
import AuthChangePasswordForm from "~/components/auth/AuthChangePasswordForm.vue"
import FolioAuthFrame from "./components/FolioAuthFrame.vue"

defineOptions({ name: "NuboFolioChangePassword" })

const { t } = useI18n()
</script>
