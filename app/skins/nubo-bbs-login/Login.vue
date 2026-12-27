<template>
  <BbsAuthFrame :title="t('auth.loginTitle')" :description="t('auth.loginSubtitle')" :place="t('bbsSkin.placeGuest')" :hint="t('bbsSkin.authKeys')">
    <AuthLoginForm />
  </BbsAuthFrame>
</template>

<script setup lang="ts">
import AuthLoginForm from "~/components/auth/AuthLoginForm.vue"
import BbsAuthFrame from "./components/BbsAuthFrame.vue"

defineOptions({ name: "NuboBbsLogin" })

const { t } = useI18n()
</script>
