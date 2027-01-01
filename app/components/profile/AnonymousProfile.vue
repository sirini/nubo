<template>
  <section class="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
    <VenetianMaskIcon class="mx-auto size-10 text-muted-foreground" aria-hidden="true" />
    <h1 class="nubo-page-title mt-4">{{ t("anonymous.profileTitle") }}</h1>
    <p class="mt-3 text-sm leading-7 text-muted-foreground">{{ t("anonymous.profileDesc") }}</p>
  </section>
</template>

<script setup lang="ts">
import { VenetianMaskIcon } from "lucide-vue-next"

const { t } = useI18n()
</script>
