<template>
  <component :is="component" />
</template>

<script setup lang="ts">
const { available, component } = useInstallGuide()
if (!available.value) throw createError({ statusCode: 404, statusMessage: "Page not found", fatal: true })
</script>
