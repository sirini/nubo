<template>
  <BbsAuthFrame :title="t('auth.joinTitle')" :description="description" :place="t('bbsSkin.placeStep', { step, total: totalSteps })" :hint="t('bbsSkin.authKeys')">
    <AuthJoinForm />
  </BbsAuthFrame>
</template>

<script setup lang="ts">
import AuthJoinForm from "~/components/auth/AuthJoinForm.vue"
import BbsAuthFrame from "./components/BbsAuthFrame.vue"

defineOptions({ name: "NuboBbsJoin" })

const { t } = useI18n()
const { description, step, totalSteps } = useJoinFlow()
</script>
