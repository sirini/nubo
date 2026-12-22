<template>
  <div
class="flex min-h-screen flex-col bg-background text-foreground"
    :style="boardColors"
 >
    <BlockHeader />
    <main class="flex-1">
      <slot></slot>
    </main>
    <Toaster />
  </div>
</template>

<script setup lang="ts">
import { useNuboLayoutContext } from "~/providers/contexts/layout"
import BlockHeader from "./components/BlockHeader.vue"
import "./theme.css"

const route = useRoute()
const { isLoggedIn, loadNotifications, menus } = useNuboLayoutContext()

defineOptions({ name: "NuboBlockLayout" })

const { baseURL } = useRuntimeConfig().app
useHead({
  htmlAttrs: { "data-nubo-theme": "block" },
  link: [{ rel: "stylesheet", href: `${baseURL}fonts/ibm-plex-sans-kr/font.css` }],
})

// 메뉴 순서대로 네 자리의 색을 돌아가며 배정한다. 이 레이아웃 안의 모든 스킨은
// 현재 게시판의 색을 --board, 특정 게시판의 색을 --board-<id>로 읽는다.
const boardColors = computed(() => {
  const colors: Record<string, string> = {}
  const assign = (name: string, slot: number) => {
    for (const suffix of ["", "-on", "-text"]) {
      colors[`--board${name}${suffix}`] = `var(--block-${slot}${suffix})`
    }
  }
  const boards = menus.value.flatMap((group) => group.boards)
  const currentId = String(route.params.id || "")
  const current = boards.findIndex((board) => board.id === currentId)
  assign("", (Math.max(0, current) % 4) + 1)
  boards.forEach((board, index) => assign(`-${board.id}`, (index % 4) + 1))
  return colors
})

if (isLoggedIn.value) {
  await loadNotifications(10)
}

watch(isLoggedIn, async (loggedIn) => {
  if (loggedIn) {
    await loadNotifications(10)
  } else {
    useHomeStore().clearNotifications()
  }
})
</script>
