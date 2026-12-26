<template>
  <!-- 촬영 값을 렌즈 경통과 다이얼의 눈금 위에 표시한다. 빨간 표시가 실제 값이다. -->
  <dl v-if="scales.length" class="exposure-scales" :class="{ dense }">
    <div v-for="scale in scales" :key="scale.key" class="scale">
      <dt>{{ t(LABELS[scale.key]) }}</dt>
      <dd class="track" aria-hidden="true">
        <span v-for="tick in scale.ticks" :key="tick.label" class="tick" :style="{ left: `${tick.at * 100}%` }">
          <i></i><b v-if="!dense">{{ tick.label }}</b>
        </span>
        <span class="index" :style="{ left: `${scale.at * 100}%` }"></span>
      </dd>
      <dd class="value">{{ scale.value }}</dd>
    </div>
  </dl>
</template>

<script setup lang="ts">
import type { MessageKey } from "~/locales"
import type { BoardExif } from "~/types/board"
import { exposureScales, type ExposureScale } from "~/utils/exposureScale"

const props = defineProps<{ exif?: BoardExif | null; dense?: boolean }>()
const { t } = useI18n()

const LABELS: Record<ExposureScale["key"], MessageKey> = {
  focal: "photoScale.focal",
  aperture: "photoScale.aperture",
  shutter: "photoScale.shutter",
  iso: "photoScale.iso",
}
const scales = computed(() => exposureScales(props.exif))
</script>

<style scoped>
.exposure-scales {
  display: grid;
  gap: 0.35rem;
  font-family: var(--font-engrave, inherit);
  font-size: 0.8125rem;
  font-variant-numeric: tabular-nums lining-nums;
  line-height: 1;
}
.scale {
  display: grid;
  grid-template-columns: 3.25rem minmax(0, 1fr) 4.75rem;
  align-items: end;
  column-gap: 0.75rem;
}
.scale dt {
  padding-bottom: 0.05rem;
  color: var(--muted-foreground);
}
.track {
  position: relative;
  height: 1.75rem;
  border-top: 1px solid currentColor;
}
.dense .track {
  height: 0.75rem;
}
.tick {
  position: absolute;
  top: 0;
  display: grid;
  justify-items: center;
  transform: translateX(-50%);
}
.tick i {
  width: 1px;
  height: 0.3rem;
  background: currentColor;
}
.tick b {
  margin-top: 0.25rem;
  font-size: 0.6875rem;
  font-weight: 500;
  color: var(--muted-foreground);
}
.index {
  position: absolute;
  top: -0.42rem;
  transform: translateX(-50%);
  border: 0.3rem solid transparent;
  border-top: 0.42rem solid var(--dot, currentColor);
  border-bottom: 0;
}
.value {
  text-align: right;
  font-size: 0.9375rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  white-space: nowrap;
}
</style>
