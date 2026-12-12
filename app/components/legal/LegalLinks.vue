<template>
  <nav :aria-label="t('legal.ariaLabel')" class="flex flex-wrap gap-x-5 gap-y-3 text-xs text-muted-foreground">
    <NuxtLink to="/terms" class="hover:text-foreground hover:underline underline-offset-4">{{ t("legal.terms") }}</NuxtLink>
    <NuxtLink to="/privacy" class="font-semibold hover:text-foreground hover:underline underline-offset-4">{{ t("legal.privacy") }}</NuxtLink>
    <NuxtLink to="/disclaimer" class="hover:text-foreground hover:underline underline-offset-4">{{ t("legal.disclaimer") }}</NuxtLink>
  </nav>
</template>

<script setup lang="ts">
const { t } = useI18n()
</script>
