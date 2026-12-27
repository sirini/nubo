<template>
  <FolioAuthFrame :title="t('auth.loginTitle')" :description="t('auth.loginSubtitle')">
    <AuthLoginForm />
  </FolioAuthFrame>
</template>

<script setup lang="ts">
import AuthLoginForm from "~/components/auth/AuthLoginForm.vue"
import FolioAuthFrame from "./components/FolioAuthFrame.vue"

defineOptions({ name: "NuboFolioLogin" })

const { t } = useI18n()
</script>
