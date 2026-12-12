<template>
  <div class="flex min-h-screen flex-col bg-background text-foreground">
    <MinimalHeader />
    <main class="flex-1">
      <slot></slot>
    </main>
    <Toaster />
  </div>
</template>

<script setup lang="ts">
import { useNuboLayoutContext } from "~/providers/contexts/layout"
import MinimalHeader from "./components/MinimalHeader.vue"
import "./theme.css"

const { isLoggedIn, loadNotifications } = useNuboLayoutContext()

defineOptions({ name: "NuboMinimalLayout" })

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
