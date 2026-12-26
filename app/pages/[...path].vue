<template>
  <component :is="page" v-bind="params" />
</template>

<script setup lang="ts">
// 다른 화면이 없는 주소를 홈 스킨의 pages/에서 찾는다. 거기에도 없으면 지금까지처럼 404다.
definePageMeta({ key: (route) => route.path })

const route = useRoute()
const { resolvePage } = useSkinPages()
const found = resolvePage(route.path)
if (!found) throw createError({ statusCode: 404, statusMessage: "Page not found", fatal: true })

const params = found.params
const page = markRaw((await found.load()).default)
</script>
