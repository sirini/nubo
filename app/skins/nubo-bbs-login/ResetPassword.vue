<template>
  <BbsAuthFrame :title="t('auth.resetTitle')" :description="t('auth.resetDesc')" :place="t('bbsSkin.placeGuest')" :hint="t('bbsSkin.authKeys')">
    <AuthResetForm />
  </BbsAuthFrame>
</template>

<script setup lang="ts">
import AuthResetForm from "~/components/auth/AuthResetForm.vue"
import BbsAuthFrame from "./components/BbsAuthFrame.vue"

defineOptions({ name: "NuboBbsResetPassword" })

const { t } = useI18n()
</script>
