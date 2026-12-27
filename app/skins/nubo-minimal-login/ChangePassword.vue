<template>
  <section class="flex min-h-[calc(100dvh-57px)] items-center justify-center px-4 py-12">
    <div class="w-full max-w-sm rounded-xl border border-border/80 bg-card p-7 sm:p-8">
      <header class="mb-6">
        <h1 class="text-2xl font-semibold tracking-[-0.03em] text-foreground">
          {{ t("auth.changePasswordTitle") }}
        </h1>
        <p class="mt-1.5 text-xs text-muted-foreground">{{ t("auth.changePasswordDesc") }}</p>
      </header>

      <AuthChangePasswordForm />
    </div>
  </section>
</template>

<script setup lang="ts">
import AuthChangePasswordForm from "~/components/auth/AuthChangePasswordForm.vue"

defineOptions({ name: "NuboMinimalChangePassword" })

const { t } = useI18n()
</script>
