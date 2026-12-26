<template>
  <div class="flex min-h-screen flex-col bg-background text-foreground">
    <FolioHeader />
    <main class="flex-1">
      <slot></slot>
    </main>
    <Toaster />
  </div>
</template>

<script setup lang="ts">
import { useNuboLayoutContext } from "~/providers/contexts/layout"
import FolioHeader from "./components/FolioHeader.vue"
import { useFolioWall } from "./wall"
import "./theme.css"

const { isLoggedIn, loadNotifications } = useNuboLayoutContext()
const { cycleWall, grayCookie } = useFolioWall()

defineOptions({ name: "NuboFolioLayout" })

const { baseURL } = useRuntimeConfig().app
useHead({
  htmlAttrs: { "data-nubo-theme": "folio", "data-folio-wall": () => (grayCookie.value === "gray" ? "gray" : undefined) },
  link: [
    { rel: "stylesheet", href: `${baseURL}fonts/hahmlet/font.css` },
    { rel: "stylesheet", href: `${baseURL}fonts/barlow-semi-condensed/font.css` },
  ],
})

// 라이트룸의 조명 끄기처럼 L 키로 사진 둘레를 바꾼다.
const onKeydown = (event: KeyboardEvent) => {
  const target = event.target
  const typing = target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  if (typing || event.metaKey || event.ctrlKey || event.altKey || event.key.toLowerCase() !== "l") return
  cycleWall()
}
onMounted(() => window.addEventListener("keydown", onKeydown))
onBeforeUnmount(() => window.removeEventListener("keydown", onKeydown))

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
