<template>
  <svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true" class="pixel-icon"><path :d="path" /></svg>
</template>

<script setup lang="ts">
import { PIXEL_ICONS, pixelPath, type PixelIconName } from "~/utils/pixelIcons"

const props = defineProps<{ name: PixelIconName }>()
const path = computed(() => pixelPath(PIXEL_ICONS[props.name]))
</script>

<style scoped>
/* 칸이 깨지지 않도록 16의 배수로 쓴다. */
.pixel-icon {
  width: 16px;
  height: 16px;
  flex: none;
}
</style>
