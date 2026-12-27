<template>
  <FolioAuthFrame :title="t('auth.joinTitle')" :description="description" :step="step" :total="signupStatus && signupStatus.mode !== 'disabled' ? totalSteps : undefined">
    <AuthJoinForm />
  </FolioAuthFrame>
</template>

<script setup lang="ts">
import AuthJoinForm from "~/components/auth/AuthJoinForm.vue"
import FolioAuthFrame from "./components/FolioAuthFrame.vue"

defineOptions({ name: "NuboFolioJoin" })

const { t } = useI18n()
const { description, step, totalSteps, signupStatus } = useJoinFlow()
</script>
