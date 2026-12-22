<template>
  <!-- 사진을 자르지 않고 원본 비율 그대로 줄 높이를 맞춰 배치한다. -->
  <ul ref="root" class="photo-rows" :style="{ '--row-height': `${rowHeight}px` }">
    <li
      v-for="(item, index) in items"
      :key="item.uid"
      :style="{ '--ratio': ratios[item.uid] || DEFAULT_RATIO }"
    >
      <slot
        :item="item"
        :index="index"
        :on-load="(event: Event) => measure(item.uid, event.target)"
      ></slot>
    </li>
    <li class="photo-rows-filler" aria-hidden="true"></li>
  </ul>
</template>

<script setup lang="ts" generic="T extends { uid: number }">
withDefaults(defineProps<{ items: T[]; rowHeight?: number }>(), { rowHeight: 250 })

const DEFAULT_RATIO = 1.5
const root = ref<HTMLElement>()
const ratios = reactive<Record<number, number>>({})

const measure = (uid: number, target: EventTarget | null) => {
  if (!(target instanceof HTMLImageElement) || !target.naturalWidth) return
  ratios[uid] = Math.min(3, Math.max(0.5, target.naturalWidth / target.naturalHeight))
}

// hydration 전에 이미 내려받은 이미지는 load 이벤트가 다시 오지 않는다.
onMounted(() => {
  root.value?.querySelectorAll<HTMLImageElement>("img[data-photo-uid]").forEach((image) => {
    if (image.complete) measure(Number(image.dataset.photoUid), image)
  })
})
</script>

<style scoped>
.photo-rows {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem 1rem;
}
.photo-rows > li {
  flex: var(--ratio) 1 calc(var(--ratio) * var(--row-height));
  min-width: 0;
  max-width: 100%;
}
.photo-rows :deep(img[data-photo-uid]) {
  display: block;
  width: 100%;
  aspect-ratio: var(--ratio);
  object-fit: cover;
}
/* 마지막 줄 사진이 과하게 늘어나지 않도록 남는 폭을 차지한다. */
.photo-rows > .photo-rows-filler {
  flex: 1000 1 0;
}
@media (max-width: 640px) {
  .photo-rows {
    gap: 1.5rem 0.75rem;
  }
}
</style>
