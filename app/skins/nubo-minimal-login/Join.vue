<template>
  <section class="flex min-h-[calc(100dvh-57px)] items-center justify-center px-4 py-12">
    <div class="w-full max-w-sm rounded-xl border border-border/80 bg-card p-7 sm:p-8">
      <header class="mb-7">
        <h1 class="text-2xl font-semibold tracking-[-0.03em] text-foreground">{{ t("auth.joinTitle") }}</h1>
        <p class="mt-1.5 text-xs text-muted-foreground">{{ description }}</p>
      </header>

      <AuthJoinForm />
    </div>
  </section>
</template>

<script setup lang="ts">
import AuthJoinForm from "~/components/auth/AuthJoinForm.vue"

defineOptions({ name: "NuboMinimalJoin" })

const { t } = useI18n()
const { description } = useJoinFlow()
</script>
