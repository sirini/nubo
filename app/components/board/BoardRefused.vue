<template>
  <div class="mx-auto w-full max-w-3xl px-4 py-20 text-center sm:px-6">
    <p class="text-lg font-semibold">{{ message }}</p>
    <div class="mt-6 flex justify-center gap-2">
      <Button v-if="!auth.isLoggedIn" as-child><NuxtLink :to="{ path: '/auth/login', query: { redirect: route.fullPath } }">{{ t("account.login") }}</NuxtLink></Button>
      <Button v-if="listUrl" variant="outline" as-child><NuxtLink :to="listUrl">{{ t("board.listView") }}</NuxtLink></Button>
    </div>
  </div>
</template>

<script setup lang="ts">
// 게시판이나 글을 열 수 없을 때 빈 화면 대신 보여 주는 까닭
defineProps<{ message: string; listUrl?: string }>()
const auth = useAuthStore()
const route = useRoute()
const { t } = useI18n()
</script>
