<template>
  <FolioAuthFrame :title="t('auth.resetTitle')" :description="t('auth.resetDesc')">
    <AuthResetForm />
  </FolioAuthFrame>
</template>

<script setup lang="ts">
import AuthResetForm from "~/components/auth/AuthResetForm.vue"
import FolioAuthFrame from "./components/FolioAuthFrame.vue"

defineOptions({ name: "NuboFolioResetPassword" })

const { t } = useI18n()
</script>
