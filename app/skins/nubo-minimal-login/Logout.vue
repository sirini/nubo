<template>
  <section class="flex min-h-[calc(100dvh-57px)] items-center justify-center px-4 py-12">
    <div class="w-full max-w-sm rounded-xl border border-border/80 bg-card p-7 sm:p-8">
      <header class="mb-6">
        <p class="nubo-kicker">Signed out</p>
        <h1 class="mt-2 text-2xl font-semibold tracking-[-0.03em] text-foreground">
          로그아웃 완료
        </h1>
        <p class="mt-2 text-sm leading-6 text-muted-foreground">
          안전하게 로그아웃되었습니다. 첫 화면으로 돌아가거나 다시 로그인할 수 있습니다.
        </p>
      </header>

      <div class="space-y-2.5">
        <Button class="w-full" as-child>
          <NuxtLink to="/">첫 화면으로 이동</NuxtLink>
        </Button>
        <Button variant="outline" class="w-full" as-child>
          <NuxtLink to="/auth/login">다시 로그인</NuxtLink>
        </Button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
defineOptions({ name: "NuboMinimalLogoutPage" })
</script>
