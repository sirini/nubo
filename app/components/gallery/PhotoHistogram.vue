<template>
  <!-- 화면에 걸린 사진의 밝기 분포. 왼쪽이 어두운 쪽, 오른쪽이 밝은 쪽이다. -->
  <figure v-if="path" class="photo-histogram">
    <svg viewBox="0 0 64 20" preserveAspectRatio="none" role="img" :aria-label="t('photoScale.histogram')">
      <path :d="path" fill="currentColor" />
    </svg>
    <figcaption>
      <span>{{ t("photoScale.shadows") }}</span><span>{{ t("photoScale.histogram") }}</span><span>{{ t("photoScale.highlights") }}</span>
    </figcaption>
  </figure>
</template>

<script setup lang="ts">
import { histogramPath, luminanceBins } from "~/utils/histogram"

const props = defineProps<{ src: string }>()
const { t } = useI18n()
const path = ref("")
let sequence = 0

const measure = (src: string) => {
  const current = ++sequence
  path.value = ""
  if (!src) return
  const image = new Image()
  image.decoding = "async"
  image.onload = () => {
    if (current !== sequence) return
    try {
      const width = 160
      const height = Math.max(1, Math.round((width * image.naturalHeight) / Math.max(1, image.naturalWidth)))
      const canvas = document.createElement("canvas")
      canvas.width = width
      canvas.height = height
      const context = canvas.getContext("2d", { willReadFrequently: true })
      if (!context) return
      context.drawImage(image, 0, 0, width, height)
      path.value = histogramPath(luminanceBins(context.getImageData(0, 0, width, height).data, 64), 20)
    } catch {
      // 다른 주소의 이미지는 브라우저가 픽셀을 읽지 못하게 한다. 그때는 표시하지 않는다.
      path.value = ""
    }
  }
  image.src = src
}

onMounted(() => watch(() => props.src, measure, { immediate: true }))
</script>

<style scoped>
.photo-histogram {
  color: var(--muted-foreground);
}
.photo-histogram svg {
  display: block;
  width: 100%;
  height: 2.75rem;
  border-bottom: 1px solid currentColor;
}
.photo-histogram figcaption {
  display: flex;
  justify-content: space-between;
  margin-top: 0.3rem;
  font-family: var(--font-engrave, inherit);
  font-size: 0.6875rem;
}
</style>
