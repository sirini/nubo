<template>
  <div class="flex min-h-screen flex-col bg-background text-foreground">
    <ExhibitHeader />
    <main class="flex-1">
      <slot></slot>
    </main>
    <Toaster />
  </div>
</template>

<script setup lang="ts">
import { useNuboLayoutContext } from "~/providers/contexts/layout"
import ExhibitHeader from "./components/ExhibitHeader.vue"
import "./theme.css"

const { isLoggedIn, loadNotifications } = useNuboLayoutContext()

defineOptions({ name: "NuboExhibitLayout" })

const { baseURL } = useRuntimeConfig().app
useHead({
  htmlAttrs: { "data-nubo-theme": "exhibit" },
  link: [{ rel: "stylesheet", href: `${baseURL}fonts/hahmlet/font.css` }],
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
