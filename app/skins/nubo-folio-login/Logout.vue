<template>
  <FolioAuthFrame :title="t('auth.logoutTitle')" :description="t('auth.logoutDesc')">
    <div class="grid gap-2.5 sm:grid-cols-2">
      <Button as-child>
        <NuxtLink to="/">{{ t("auth.goHome") }}</NuxtLink>
      </Button>
      <Button variant="outline" as-child>
        <NuxtLink to="/auth/login">{{ t("auth.loginAgain") }}</NuxtLink>
      </Button>
    </div>
  </FolioAuthFrame>
</template>

<script setup lang="ts">
import FolioAuthFrame from "./components/FolioAuthFrame.vue"

defineOptions({ name: "NuboFolioLogout" })

const { t } = useI18n()
</script>
