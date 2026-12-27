<template>
  <BbsAuthFrame :title="t('auth.changePasswordTitle')" :description="t('auth.changePasswordDesc')" :place="t('bbsSkin.placeGuest')" :hint="t('bbsSkin.authKeys')">
    <AuthChangePasswordForm />
  </BbsAuthFrame>
</template>

<script setup lang="ts">
import AuthChangePasswordForm from "~/components/auth/AuthChangePasswordForm.vue"
import BbsAuthFrame from "./components/BbsAuthFrame.vue"

defineOptions({ name: "NuboBbsChangePassword" })

const { t } = useI18n()
</script>
