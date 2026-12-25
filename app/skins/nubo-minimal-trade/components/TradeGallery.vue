<template>
  <div>
    <div class="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-media">
      <img
        v-if="current"
        :src="getPreviewImage(current.thumbnail.large)"
        :alt="current.description || t('board.imageAlt', { title: recoverChars(view.post.title), index: index + 1 })"
        class="size-full object-contain"
      />
    </div>
    <ul v-if="view.images.length > 1" class="mt-3 flex gap-2 overflow-x-auto pb-1">
      <li v-for="(image, i) in view.images" :key="image.file.uid || i">
        <button
          type="button"
          class="block size-16 cursor-pointer overflow-hidden rounded-md border-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          :class="i === index ? 'border-foreground' : 'border-transparent'"
          :aria-label="t('trade.showImage', { index: i + 1 })"
          :aria-current="i === index"
          @click="index = i"
        >
          <img :src="image.thumbnail.small" alt="" class="size-full object-cover" />
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { useNuboViewContext } from "~/providers/contexts/view"

const { t } = useI18n()
const { view } = useNuboViewContext()
const index = ref(0)
const current = computed(() => view.value.images[index.value])
</script>
