<template>
  <BlogWriter :mode="mode" />
</template>

<script setup lang="ts">
import BlogWriter from "~/components/editor/BlogWriter.vue"

defineProps<{ mode: "write" | "modify" }>()
</script>
