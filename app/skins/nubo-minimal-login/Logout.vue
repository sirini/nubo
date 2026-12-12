<template>
  <section class="flex min-h-[calc(100dvh-57px)] items-center justify-center px-4 py-12">
    <div class="w-full max-w-sm rounded-xl border border-border/80 bg-card p-7 sm:p-8">
      <header class="mb-6">
        <p class="nubo-kicker">Signed out</p>
        <h1 class="mt-2 text-2xl font-semibold tracking-[-0.03em] text-foreground">
          {{ t("auth.logoutTitle") }}
        </h1>
        <p class="mt-2 text-sm leading-6 text-muted-foreground">
          {{ t("auth.logoutDesc") }}
        </p>
      </header>

      <div class="space-y-2.5">
        <Button class="w-full" as-child>
          <NuxtLink to="/">{{ t("auth.goHome") }}</NuxtLink>
        </Button>
        <Button variant="outline" class="w-full" as-child>
          <NuxtLink to="/auth/login">{{ t("auth.loginAgain") }}</NuxtLink>
        </Button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
defineOptions({ name: "NuboMinimalLogoutPage" })

const { t } = useI18n()
</script>
