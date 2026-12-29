<template>
  <component :is="page" v-if="page" v-bind="params" />
</template>

<script setup lang="ts">
// 다른 화면이 없는 주소를 홈 스킨의 pages/에서 찾는다. 거기에도 없으면 지금까지처럼 404다.
definePageMeta({ key: (route) => route.path })

const route = useRoute()
const config = useRuntimeConfig()
const { resolvePage } = useSkinPages()
const found = resolvePage(route.path)

// 라이믹스에서 옮긴 사이트의 게시판 주소(/free)는 다른 화면이 없을 때만 찾는다. 글 주소는 server/middleware/imported-links.ts가 먼저 처리한다.
const findOldBoard = async () => {
  const [, board] = route.path.match(/^\/([A-Za-z0-9_-]{1,40})\/?$/) ?? []
  if (!import.meta.server || !board) return ""
  const answer = await $fetch<{ result: { boardId: string } | null }>(`${config.apiBaseInternal}/home/imported-post`, { query: { board }, timeout: 3_000 }).catch(() => null)
  return answer?.result?.boardId ?? ""
}

const oldBoard = found ? "" : await findOldBoard()
if (!found && !oldBoard) throw createError({ statusCode: 404, statusMessage: "Page not found", fatal: true })
if (oldBoard) await navigateTo(`/board/${oldBoard}/page/1`, { redirectCode: 301 })

const params = found?.params
const page = found && markRaw((await found.load()).default)
</script>
