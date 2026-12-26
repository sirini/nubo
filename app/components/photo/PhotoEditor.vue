<template>
  <Dialog :open="true" @update:open="(open) => !open && cancel()">
    <DialogContent
      class="flex max-h-[calc(100dvh-1rem)] max-w-[calc(100%-1rem)] flex-col gap-3 overflow-y-auto p-4 sm:max-w-2xl sm:p-5"
      @pointer-down-outside.prevent
      @interact-outside.prevent
    >
      <DialogHeader class="pr-8 text-left">
        <DialogTitle>{{ isCircle ? t("photo.profileTitle") : t("photo.title") }}</DialogTitle>
        <DialogDescription>{{ isCircle ? t("photo.profileHint") : t("photo.hint") }}</DialogDescription>
      </DialogHeader>

      <div
        ref="stageRef"
        class="relative h-[clamp(14rem,46dvh,26rem)] shrink-0 cursor-grab touch-none select-none overflow-hidden rounded-lg bg-neutral-900 outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
        tabindex="0"
        role="group"
        :aria-label="t('photo.stageAria')"
        @pointerdown="startMove"
        @pointermove="move"
        @pointerup="endMove"
        @pointercancel="endMove"
        @wheel.prevent="wheel"
        @keydown="moveByKey"
      >
        <canvas ref="canvasRef" class="absolute inset-0 size-full"></canvas>
        <div
          v-if="edit"
          class="pointer-events-none absolute shadow-[0_0_0_200vmax_rgba(10,10,10,0.6)] outline-2 outline-white/90"
          :class="{ 'rounded-full': isCircle }"
          :style="frameStyle"
        >
          <template v-if="!isCircle && isDragging">
            <span class="absolute inset-y-0 left-1/3 w-1/3 border-x border-white/40"></span>
            <span class="absolute inset-x-0 top-1/3 h-1/3 border-y border-white/40"></span>
          </template>
          <span
            v-for="handle in handles"
            :key="handle.name"
            class="pointer-events-auto absolute flex size-11 -translate-1/2 items-center justify-center"
            :style="handle.style"
            @pointerdown.stop="startHandle($event, handle.name)"
          >
            <span class="block bg-white shadow" :class="handle.mark"></span>
          </span>
        </div>
        <div v-if="!edit" class="absolute inset-0 flex items-center justify-center">
          <Spinner class="size-6 text-white" />
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div class="flex rounded-lg bg-muted p-0.5" role="group" :aria-label="t('photo.toolsAria')">
          <Button
            v-for="item in panels"
            :key="item.value"
            type="button"
            size="sm"
            variant="ghost"
            :class="panel === item.value && 'bg-background shadow-sm hover:bg-background'"
            :aria-pressed="panel === item.value"
            @click="panel = item.value"
          >
            {{ item.label }}
          </Button>
        </div>
        <div class="ml-auto flex gap-1">
          <Button type="button" size="sm" variant="ghost" :disabled="!edit" :aria-label="t('photo.rotate')" @click="rotate">
            <RotateCwIcon /><span class="hidden sm:inline">{{ t("photo.rotate") }}</span>
          </Button>
          <Button type="button" size="sm" variant="ghost" :disabled="!edit" :aria-label="t('photo.flip')" @click="flip">
            <FlipHorizontal2Icon /><span class="hidden sm:inline">{{ t("photo.flip") }}</span>
          </Button>
          <Button type="button" size="sm" variant="ghost" :disabled="!edit" @click="reset">
            {{ t("photo.reset") }}
          </Button>
        </div>
      </div>

      <div class="min-h-44 space-y-3">
        <template v-if="panel === 'crop'">
          <div v-if="!isCircle" class="flex flex-wrap gap-1.5" role="group" :aria-label="t('photo.ratioAria')">
            <Button
              v-for="item in ratios"
              :key="item.key"
              type="button"
              size="sm"
              :variant="ratio === item.key ? 'default' : 'outline'"
              :aria-pressed="ratio === item.key"
              :disabled="!edit"
              @click="chooseRatio(item.key)"
            >
              {{ item.label }}
            </Button>
          </div>
          <PhotoSlider
            v-model="zoomLevel"
            :label="t('photo.zoom')"
            :min="0"
            :max="100"
            :text="`${edit?.zoom.toFixed(1) ?? '1.0'}×`"
            :disabled="!edit"
          />
          <PhotoSlider
            :model-value="edit?.tilt ?? 0"
            :label="t('photo.tilt')"
            :min="-PHOTO_MAX_TILT"
            :max="PHOTO_MAX_TILT"
            :step="0.5"
            :text="`${edit?.tilt ?? 0}°`"
            :disabled="!edit"
            @update:model-value="(tilt) => change({ tilt })"
          />
        </template>
        <template v-else>
          <Button type="button" size="sm" variant="outline" :disabled="!edit" @click="autoTone">
            <SparklesIcon />{{ t("photo.auto") }}
          </Button>
          <PhotoSlider
            v-for="item in tones"
            :key="item.key"
            :model-value="edit?.[item.key] ?? 0"
            :label="item.label"
            :min="-100"
            :max="100"
            :text="String(edit?.[item.key] ?? 0)"
            :disabled="!edit"
            @update:model-value="(value) => change({ [item.key]: value })"
          />
        </template>
      </div>

      <DialogFooter class="flex-row justify-end gap-2">
        <Button type="button" variant="ghost" @click="cancel">{{ t("common.cancel") }}</Button>
        <Button type="button" :disabled="!edit || isSaving" @click="save">
          <Spinner v-if="isSaving" />{{ t("photo.apply") }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { FlipHorizontal2Icon, RotateCwIcon, SparklesIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import type { PhotoEdit, PhotoHandle, PhotoRect, PhotoSize } from "~/utils/photo"
import PhotoSlider from "./PhotoSlider.vue"

type RatioKey = "free" | "original" | "1:1" | "4:3" | "3:2" | "16:9"

const { t } = useI18n()
const { photoRequest } = usePhotoEditor()
// 창이 열려 있는 동안에는 처음 받은 요청만 다룬다.
const request = photoRequest.value!
const isCircle = request.shape === "circle"

const stageRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const edit = ref<PhotoEdit | null>(null)
const panel = ref<"crop" | "tone">("crop")
const ratio = ref<RatioKey>("free")
const stage = reactive({ width: 0, height: 0 })
const view = reactive({ cx: 0, cy: 0, scale: 1 })
const isDragging = ref(false)
const isSaving = ref(false)

let image: HTMLImageElement | null = null
let preview: HTMLCanvasElement | null = null
let size: PhotoSize = { width: 1, height: 1 }
let sourceUrl = ""
let frame = 0
let glide = 0
let observer: ResizeObserver | null = null

const panels = computed(() => [
  { value: "crop" as const, label: t("photo.crop") },
  { value: "tone" as const, label: t("photo.tone") },
])
const ratios = computed<{ key: RatioKey; label: string }[]>(() => [
  { key: "free", label: t("photo.ratioFree") },
  { key: "original", label: t("photo.ratioOriginal") },
  { key: "1:1", label: "1:1" },
  { key: "4:3", label: isTall.value ? "3:4" : "4:3" },
  { key: "3:2", label: isTall.value ? "2:3" : "3:2" },
  { key: "16:9", label: isTall.value ? "9:16" : "16:9" },
])
const tones = computed(() => [
  { key: "brightness" as const, label: t("photo.brightness") },
  { key: "contrast" as const, label: t("photo.contrast") },
  { key: "saturation" as const, label: t("photo.saturation") },
  { key: "warmth" as const, label: t("photo.warmth") },
])
const isTall = computed(() => {
  if (!edit.value) return false
  return edit.value.quarter % 2 === 0 ? size.width < size.height : size.width > size.height
})

const frameStyle = computed(() => {
  if (!edit.value) return {}
  const crop = cropSize(edit.value, size)
  return {
    width: `${crop.width * view.scale}px`,
    height: `${crop.height * view.scale}px`,
    left: `${stage.width / 2 + (edit.value.cx - crop.width / 2 - view.cx) * view.scale}px`,
    top: `${stage.height / 2 + (edit.value.cy - crop.height / 2 - view.cy) * view.scale}px`,
  }
})

const handles = computed(() => {
  if (isCircle) return []
  const names: PhotoHandle[] =
    ratio.value === "free" ? ["n", "s", "e", "w", "nw", "ne", "sw", "se"] : ["nw", "ne", "sw", "se"]
  return names.map((name) => ({
    name,
    style: {
      left: name.includes("w") ? "0%" : name.includes("e") ? "100%" : "50%",
      top: name.includes("n") ? "0%" : name.includes("s") ? "100%" : "50%",
      cursor:
        name.length === 2
          ? name === "nw" || name === "se"
            ? "nwse-resize"
            : "nesw-resize"
          : name === "n" || name === "s"
            ? "ns-resize"
            : "ew-resize",
    },
    mark:
      name.length === 2
        ? "size-3.5 rounded-full"
        : name === "n" || name === "s"
          ? "h-1.5 w-7 rounded-full"
          : "h-7 w-1.5 rounded-full",
  }))
})

// 배율은 눈에 고르게 변하도록 지수로 옮긴다.
const zoomLevel = computed({
  get: () => {
    if (!edit.value) return 0
    const max = maxPhotoZoom(edit.value, size)
    return max > 1 ? (Math.log(edit.value.zoom) / Math.log(max)) * 100 : 0
  },
  set: (level: number) => {
    if (edit.value) change({ zoom: maxPhotoZoom(edit.value, size) ** (level / 100) })
  },
})

const fittedView = (target: PhotoEdit) => {
  const crop = cropSize(target, size)
  const room = isCircle ? 24 : 40
  return {
    cx: target.cx,
    cy: target.cy,
    scale: Math.min((stage.width - room) / crop.width, (stage.height - room) / crop.height),
  }
}

const paint = () => {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    const canvas = canvasRef.value
    const context = canvas?.getContext("2d", { willReadFrequently: true })
    if (!canvas || !context || !preview || !edit.value || stage.width < 1) return
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    const width = Math.round(stage.width * ratio)
    const height = Math.round(stage.height * ratio)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    drawPhoto(context, preview, size, edit.value, { ...view, scale: view.scale * ratio })
    if (isPhotoToned(edit.value)) {
      const pixels = context.getImageData(0, 0, width, height)
      applyPhotoTone(pixels.data, edit.value)
      context.putImageData(pixels, 0, 0)
    }
  })
}

const show = (next: PhotoEdit, smooth = false) => {
  cancelAnimationFrame(glide)
  edit.value = next
  const target = fittedView(next)
  if (!smooth || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    Object.assign(view, target)
    paint()
    return
  }
  const from = { ...view }
  const began = performance.now()
  const step = (now: number) => {
    const progress = Math.min(1, (now - began) / 180)
    const eased = 1 - (1 - progress) ** 3
    view.cx = from.cx + (target.cx - from.cx) * eased
    view.cy = from.cy + (target.cy - from.cy) * eased
    view.scale = from.scale + (target.scale - from.scale) * eased
    paint()
    if (progress < 1) glide = requestAnimationFrame(step)
  }
  glide = requestAnimationFrame(step)
}

const change = (patch: Partial<PhotoEdit>) => {
  if (edit.value) show(settlePhotoEdit({ ...edit.value, ...patch }, size))
}

const rotate = () => edit.value && show(settlePhotoEdit(rotatePhotoEdit(edit.value), size))
const flip = () => edit.value && show(settlePhotoEdit(flipPhotoEdit(edit.value), size))
const reset = () => {
  ratio.value = "free"
  show(newPhotoEdit(size, isCircle ? 1 : undefined))
}

const chooseRatio = (key: RatioKey) => {
  if (!edit.value) return
  ratio.value = key
  if (key === "free") return
  const [a = 1, b = 1] = key === "original" ? [size.width, size.height] : key.split(":").map(Number)
  const aspect = key === "original" ? (edit.value.quarter % 2 ? b / a : a / b) : isTall.value ? b / a : a / b
  show(settlePhotoEdit({ ...edit.value, aspect, zoom: 1 }, size), true)
}

// 한 손가락은 이동, 두 손가락은 확대
const pointers = new Map<number, { x: number; y: number }>()
let dragged: { name: PhotoHandle; id: number; x: number; y: number; rect: PhotoRect; edit: PhotoEdit } | null = null

const startMove = (event: PointerEvent) => {
  if (!edit.value || dragged || event.button > 0) return
  cancelAnimationFrame(glide)
  Object.assign(view, fittedView(edit.value))
  stageRef.value?.setPointerCapture(event.pointerId)
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
  isDragging.value = true
}

const startHandle = (event: PointerEvent, name: PhotoHandle) => {
  if (!edit.value || pointers.size > 0 || event.button > 0) return
  event.preventDefault()
  cancelAnimationFrame(glide)
  Object.assign(view, fittedView(edit.value))
  stageRef.value?.setPointerCapture(event.pointerId)
  dragged = {
    name,
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    rect: cropRect(edit.value, size),
    edit: { ...edit.value },
  }
  isDragging.value = true
}

const spread = () => {
  const [a, b] = [...pointers.values()]
  return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
}

const move = (event: PointerEvent) => {
  if (!edit.value) return
  if (dragged) {
    if (dragged.id !== event.pointerId) return
    const dx = (event.clientX - dragged.x) / view.scale
    const dy = (event.clientY - dragged.y) / view.scale
    const lock = ratio.value === "free" ? null : dragged.edit.aspect
    edit.value = dragPhotoHandle(dragged.edit, size, dragged.rect, dragged.name, dx, dy, lock)
    return
  }
  const last = pointers.get(event.pointerId)
  if (!last) return
  const before = spread()
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
  const after = spread()
  change({
    cx: edit.value.cx - (event.clientX - last.x) / view.scale / pointers.size,
    cy: edit.value.cy - (event.clientY - last.y) / view.scale / pointers.size,
    zoom: before > 0 && after > 0 ? (edit.value.zoom * after) / before : edit.value.zoom,
  })
}

const endMove = (event: PointerEvent) => {
  pointers.delete(event.pointerId)
  if (dragged?.id === event.pointerId) {
    dragged = null
    if (edit.value) show(edit.value, true)
  }
  isDragging.value = pointers.size > 0 || dragged !== null
}

const wheel = (event: WheelEvent) => {
  if (!edit.value || isDragging.value) return
  change({ zoom: edit.value.zoom * Math.exp(-event.deltaY * (event.deltaMode ? 0.05 : 0.002)) })
}

const moveByKey = (event: KeyboardEvent) => {
  if (!edit.value) return
  const step = (event.shiftKey ? 40 : 10) / view.scale
  const patches: Record<string, Partial<PhotoEdit>> = {
    ArrowLeft: { cx: edit.value.cx - step },
    ArrowRight: { cx: edit.value.cx + step },
    ArrowUp: { cy: edit.value.cy - step },
    ArrowDown: { cy: edit.value.cy + step },
    "+": { zoom: edit.value.zoom * 1.1 },
    "=": { zoom: edit.value.zoom * 1.1 },
    "-": { zoom: edit.value.zoom / 1.1 },
  }
  const patch = patches[event.key]
  if (!patch) return
  event.preventDefault()
  change(patch)
}

const autoTone = () => {
  if (!edit.value || !preview) return
  const crop = cropSize(edit.value, size)
  const canvas = document.createElement("canvas")
  const scale = Math.min(1, 240 / Math.max(crop.width, crop.height))
  canvas.width = Math.max(1, Math.round(crop.width * scale))
  canvas.height = Math.max(1, Math.round(crop.height * scale))
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) return
  drawPhoto(context, preview, size, edit.value, { cx: edit.value.cx, cy: edit.value.cy, scale })
  change(autoPhotoTone(context.getImageData(0, 0, canvas.width, canvas.height).data))
}

const cancel = () => request.finish(null)

const render = async (current: PhotoEdit) => {
  const output = outputPhotoSize(current, size, isCircle ? 1024 : undefined)
  const canvas = document.createElement("canvas")
  canvas.width = output.width
  canvas.height = output.height
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context || !image) throw new Error("canvas")
  const crop = cropSize(current, size)
  drawPhoto(context, image, size, current, {
    cx: current.cx,
    cy: current.cy,
    // 반올림한 크기 때문에 가장자리에 빈 줄이 생기지 않게 살짝 넘치게 그린다.
    scale: Math.max(output.width / crop.width, output.height / crop.height),
  })

  // 큰 사진도 메모리를 적게 쓰도록 나누어 고친다.
  const isJpeg = request.source.type === "image/jpeg"
  let hasAlpha = false
  for (let y = 0; y < output.height; y += 512) {
    const pixels = context.getImageData(0, y, output.width, Math.min(512, output.height - y))
    if (!isJpeg && !hasAlpha) {
      for (let i = 3; i < pixels.data.length; i += 4) {
        if (pixels.data[i]! < 250) {
          hasAlpha = true
          break
        }
      }
    }
    if (!isPhotoToned(current)) {
      if (isJpeg || hasAlpha) break
      continue
    }
    applyPhotoTone(pixels.data, current)
    context.putImageData(pixels, 0, y)
  }

  const type = hasAlpha || request.source.type === "image/png" ? "image/png" : "image/jpeg"
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.92))
  canvas.width = 0
  if (!blob) throw new Error("encode")

  let content: BlobPart = blob
  if (isJpeg) {
    const [original, edited] = await Promise.all([request.source.arrayBuffer(), blob.arrayBuffer()])
    content = copyShootingExif(new Uint8Array(original), new Uint8Array(edited), output) as BlobPart
  }
  const name = request.source.name.replace(/\.[^.]*$/, "") || "photo"
  return new File([content], `${name}.${type === "image/png" ? "png" : "jpg"}`, { type })
}

const save = async () => {
  if (!edit.value || isSaving.value) return
  const current = { ...edit.value }
  if (!isCircle && !isPhotoEdited(current, size)) {
    request.finish({ file: request.source, edit: current })
    return
  }
  isSaving.value = true
  try {
    // 버튼의 진행 표시가 먼저 보이게 한 뒤 무거운 작업을 한다.
    await new Promise((resolve) => setTimeout(resolve, 30))
    request.finish({ file: await render(current), edit: current })
  } catch {
    toast(`❌ ${t("photo.saveFailed")}`)
  } finally {
    isSaving.value = false
  }
}

const open = async () => {
  sourceUrl = URL.createObjectURL(request.source)
  const loading = new Image()
  loading.src = sourceUrl
  await loading.decode()
  image = loading
  size = { width: loading.naturalWidth, height: loading.naturalHeight }
  if (size.width < 1 || size.height < 1) throw new Error("size")

  // 움직일 때마다 큰 원본을 그리지 않도록 줄인 그림으로 미리 본다.
  const scale = Math.min(1, 2400 / Math.max(size.width, size.height))
  preview = document.createElement("canvas")
  preview.width = Math.max(1, Math.round(size.width * scale))
  preview.height = Math.max(1, Math.round(size.height * scale))
  const context = preview.getContext("2d")
  if (!context) throw new Error("canvas")
  context.imageSmoothingQuality = "high"
  context.drawImage(loading, 0, 0, preview.width, preview.height)

  const usable = request.previous && (!isCircle || request.previous.aspect === 1)
  show(usable ? { ...request.previous! } : newPhotoEdit(size, isCircle ? 1 : undefined))
}

onMounted(async () => {
  await nextTick()
  if (stageRef.value) {
    const measure = () => {
      stage.width = stageRef.value?.clientWidth ?? 0
      stage.height = stageRef.value?.clientHeight ?? 0
      if (edit.value) show(edit.value)
    }
    measure()
    observer = new ResizeObserver(measure)
    observer.observe(stageRef.value)
  }
  try {
    await open()
  } catch {
    toast(`⚠️ ${t("photo.openFailed")}`)
    cancel()
  }
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  cancelAnimationFrame(glide)
  observer?.disconnect()
  if (sourceUrl) URL.revokeObjectURL(sourceUrl)
  if (preview) preview.width = 0
  // 화면을 옮겨 창이 사라진 경우에도 기다리던 쪽이 끝나게 한다.
  if (photoRequest.value === request) request.finish(null)
})
</script>
