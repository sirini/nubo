<template>
  <BbsAuthFrame :title="t('auth.logoutTitle')" :description="t('auth.logoutDesc')" :place="t('bbsSkin.placeGuest')">
    <div class="grid gap-2.5 sm:grid-cols-2">
      <Button as-child>
        <NuxtLink to="/">{{ t("auth.goHome") }}</NuxtLink>
      </Button>
      <Button variant="outline" as-child>
        <NuxtLink to="/auth/login">{{ t("auth.loginAgain") }}</NuxtLink>
      </Button>
    </div>
  </BbsAuthFrame>
</template>

<script setup lang="ts">
import BbsAuthFrame from "./components/BbsAuthFrame.vue"

defineOptions({ name: "NuboBbsLogout" })

const { t } = useI18n()
</script>
