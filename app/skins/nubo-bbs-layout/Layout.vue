<template>
  <div class="flex min-h-screen flex-col bg-background text-foreground">
    <BbsHeader />
    <main class="flex-1">
      <slot></slot>
    </main>
    <Toaster />
  </div>
</template>

<script setup lang="ts">
import { useNuboLayoutContext } from "~/providers/contexts/layout"
import BbsHeader from "./components/BbsHeader.vue"
import "./theme.css"

const { isLoggedIn, loadNotifications } = useNuboLayoutContext()

defineOptions({ name: "NuboBbsLayout" })

const { baseURL } = useRuntimeConfig().app
useHead({
  htmlAttrs: { "data-nubo-theme": "bbs" },
  link: [{ rel: "stylesheet", href: `${baseURL}fonts/galmuri/font.css` }],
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
