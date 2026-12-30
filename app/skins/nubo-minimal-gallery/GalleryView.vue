<template>
  <article class="min-h-[calc(100dvh-57px)] bg-background">
    <section
      class="grid grid-cols-1 min-h-[62vh] bg-media lg:h-[calc(100dvh-57px)] lg:grid-cols-[minmax(0,1fr)_24rem] lg:overflow-hidden"
    >
      <div class="relative flex min-h-[58vh] flex-col overflow-hidden lg:min-h-0">
        <div class="relative flex flex-1 items-center justify-center p-4 sm:p-8">
          <button
            ref="previewButton"
            type="button"
            class="group flex h-full w-full cursor-zoom-in items-center justify-center focus-visible:outline-none"
            :disabled="!previewSource"
            :aria-label="t('gallery.viewOriginalFullscreen')"
            @click="openOriginal"
          >
            <img
              v-if="previewSource"
              :src="previewSource"
              fetchpriority="high"
              :alt="currentAlt"
              class="max-h-[calc(100dvh-11rem)] max-w-full select-none object-contain transition-opacity duration-300 group-hover:opacity-95"
            />
            <span v-else class="text-sm text-media-foreground/50">{{ t("gallery.noImagesAvailable") }}</span>
          </button>

          <div
            v-if="view.images.length > 1"
            class="pointer-events-none absolute inset-x-3 top-1/2 z-10 flex -translate-y-1/2 justify-between sm:inset-x-5"
          >
            <Button
              variant="secondary"
              size="icon"
              class="pointer-events-auto size-10 rounded-full border border-white/10 bg-black/55 text-white backdrop-blur-sm hover:bg-black/75"
              :disabled="imgIdx <= 0"
              :aria-label="t('gallery.prevPhoto')"
              @click.stop="previous(false)"
            >
              <ChevronLeftIcon class="size-5" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              class="pointer-events-auto size-10 rounded-full border border-white/10 bg-black/55 text-white backdrop-blur-sm hover:bg-black/75"
              :disabled="imgIdx >= view.images.length - 1"
              :aria-label="t('gallery.nextPhoto')"
              @click.stop="next(false)"
            >
              <ChevronRightIcon class="size-5" />
            </Button>
          </div>

          <button
            v-if="previewSource"
            type="button"
            class="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-black/55 px-2.5 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm transition-colors hover:bg-black/80"
            @click="openOriginal"
          >
            <Maximize2Icon class="size-3.5" />
            <span class="hidden sm:inline">{{ t("gallery.original") }}</span>
          </button>
        </div>

        <div
          v-if="view.images.length > 1"
          class="flex items-center justify-center gap-2 overflow-x-auto border-t border-white/10 bg-black/40 px-4 py-2.5"
        >
          <button
            v-for="(image, idx) in view.images"
            :key="image.file.uid || idx"
            type="button"
            class="relative size-11 shrink-0 overflow-hidden rounded transition-all"
            :class="
              idx === imgIdx
                ? 'ring-2 ring-white opacity-100'
                : 'opacity-45 hover:opacity-80'
            "
            :aria-label="t('gallery.viewPhotoIndex', { index: idx + 1 })"
            @click="imgIdx = idx"
          >
            <img
              v-bind="coverImage(image.thumbnail.small || image.thumbnail.large, '4rem')"
              :alt="t('gallery.thumbAlt', { title: recoverChars(view.post.title), index: idx + 1 })"
              class="size-full object-cover"
            />
          </button>
        </div>
      </div>

      <aside class="border-l border-border/70 bg-background lg:max-h-[calc(100dvh-57px)]">
        <MinimalGalleryDetails @open-original="openOriginal" />
      </aside>
    </section>

    <NearbyPosts photos class="border-t border-border/70 px-4 py-10 sm:px-8" />

    <ClientOnly>
      <Teleport to="body">
        <div
          v-if="viewerOpen"
          ref="viewerDialog"
          class="fixed inset-0 z-[100] flex bg-black/96 text-white"
          role="dialog"
          aria-modal="true"
          aria-labelledby="minimal-original-viewer-title"
          tabindex="-1"
          @click.self="closeViewer"
        >
          <div
            class="absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-linear-to-b from-black/80 to-transparent px-4 py-3 sm:px-6 sm:py-4"
          >
            <div class="min-w-0">
              <p id="minimal-original-viewer-title" class="truncate text-sm font-medium">
                {{ recoverChars(view.post.title) }}
              </p>
              <p class="mt-0.5 text-xs tabular-nums text-white/60">
                {{ imgIdx + 1 }} / {{ Math.max(1, view.images.length) }}
              </p>
            </div>
            <div class="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                class="h-8 gap-1.5 border border-white/15 bg-white/10 text-xs text-white hover:bg-white/20"
                @click="toggleFit"
              >
                <ScanIcon class="size-3.5" />{{ fitToScreen ? "1:1" : t("gallery.fitScreen") }}
              </Button>
              <Button
                ref="closeButton"
                variant="secondary"
                size="icon"
                class="size-8 border border-white/15 bg-white/10 text-white hover:bg-white/20"
                :aria-label="t('gallery.closeFullscreen')"
                @click="closeViewer"
              >
                <XIcon class="size-4" />
              </Button>
            </div>
          </div>

          <div
            ref="viewerViewport"
            class="h-full w-full overflow-auto p-4 pt-16"
            @click.self="closeViewer"
            @touchstart.passive="onTouchStart"
            @touchend.passive="onTouchEnd"
          >
            <div
              v-if="originalLoading"
              class="flex min-h-full flex-col items-center justify-center gap-3 text-sm text-white/70"
            >
              <LoaderCircleIcon class="size-6 animate-spin" />
              {{ t("gallery.loadingOriginal") }}
            </div>
            <div
              v-else-if="originalError"
              class="mx-auto mt-[35vh] max-w-sm -translate-y-1/2 rounded-xl border border-white/15 bg-white/10 p-5 text-center text-sm"
            >
              <p>{{ originalError }}</p>
              <Button variant="secondary" size="sm" class="mt-4" @click="loadOriginal">
                {{ t("gallery.retry") }}
              </Button>
            </div>
            <div
              v-else-if="originalUrl"
              class="grid min-h-full min-w-full place-items-center"
              :class="fitToScreen ? 'h-full w-full' : 'h-max w-max'"
            >
              <img
                :src="originalUrl"
                :alt="currentAlt"
                draggable="false"
                class="select-none"
                :class="
                  fitToScreen
                    ? 'max-h-full max-w-full cursor-zoom-in object-contain [touch-action:pinch-zoom]'
                    : 'max-h-[none] max-w-[none] cursor-grab [touch-action:pan-x_pan-y_pinch-zoom] active:cursor-grabbing'
                "
                @error="handleOriginalImageError"
                @load="handleOriginalImageLoad"
                @click.stop="toggleFit"
                @pointerdown="startPan"
                @pointermove="movePan"
                @pointerup="endPan"
                @pointercancel="endPan"
              />
            </div>
          </div>

          <Button
            v-if="view.images.length > 1"
            variant="secondary"
            size="icon"
            class="absolute left-3 top-1/2 z-10 size-10 -translate-y-1/2 rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20 sm:left-6"
            :disabled="imgIdx <= 0"
            :aria-label="t('gallery.prevOriginal')"
            @click="previous(true)"
          >
            <ChevronLeftIcon class="size-5" />
          </Button>
          <Button
            v-if="view.images.length > 1"
            variant="secondary"
            size="icon"
            class="absolute right-3 top-1/2 z-10 size-10 -translate-y-1/2 rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20 sm:right-6"
            :disabled="imgIdx >= view.images.length - 1"
            :aria-label="t('gallery.nextOriginal')"
            @click="next(true)"
          >
            <ChevronRightIcon class="size-5" />
          </Button>
          <p class="sr-only" aria-live="polite">{{ viewerStatus }}</p>
        </div>
      </Teleport>
    </ClientOnly>
  </article>
</template>

<script setup lang="ts">
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  LoaderCircleIcon,
  Maximize2Icon,
  ScanIcon,
  XIcon,
} from "lucide-vue-next"
import NearbyPosts from "~/components/board/view/NearbyPosts.vue"
import { useNuboViewContext } from "~/providers/contexts/view"
import MinimalGalleryDetails from "./components/MinimalGalleryDetails.vue"

const { t } = useI18n()
const { imgIdx, originalImageUrl, view } = useNuboViewContext()
const viewerOpen = ref(false)
const fitToScreen = ref(true)
const originalLoading = ref(false)
const originalUrl = ref("")
const originalError = ref("")
let requestSequence = 0
const previewButton = ref<HTMLElement | null>(null)
const viewerDialog = ref<HTMLElement | null>(null)
const viewerViewport = ref<HTMLElement | null>(null)
const closeButton = ref<{ $el: HTMLElement } | null>(null)
let returnFocus: HTMLElement | null = null
let previousBodyOverflow = ""
let touchStart: { x: number; y: number } | null = null
let ignoreNextImageClick = false
let panStart: { x: number; y: number; left: number; top: number; pointerId: number } | null = null

const currentImage = computed(() => view.value.images[imgIdx.value])
const previewSource = computed(() =>
  currentImage.value
    ? getPreviewImage(currentImage.value.thumbnail.large)
    : getPreviewImage(view.value.post.cover),
)
usePriorityImage(() => [{ src: previewSource.value }])
const currentAlt = computed(
  () => t("board.imageAlt", { title: recoverChars(view.value.post.title), index: imgIdx.value + 1 }),
)
const viewerStatus = computed(() =>
  originalLoading.value
    ? t("gallery.loadingOriginal")
    : originalError.value ||
      (originalUrl.value ? t("gallery.shownOriginal", { index: imgIdx.value + 1 }) : ""),
)

const loadOriginal = async () => {
  const fileUid = currentImage.value?.file.uid
  const sequence = ++requestSequence
  originalLoading.value = false
  originalError.value = ""
  originalUrl.value = ""
  if (!fileUid) {
    originalError.value = t("gallery.originalNotFound")
    return
  }
  originalLoading.value = true
  try {
    const url = await originalImageUrl(fileUid)
    if (sequence === requestSequence) originalUrl.value = url
  } catch (error) {
    if (sequence === requestSequence) {
      originalError.value =
        error instanceof Error ? error.message : t("gallery.originalLoadFailed")
    }
  } finally {
    if (sequence === requestSequence) originalLoading.value = false
  }
}

const openOriginal = async () => {
  if (!previewSource.value) return
  returnFocus =
    document.activeElement instanceof HTMLElement ? document.activeElement : previewButton.value
  viewerOpen.value = true
  fitToScreen.value = true
  await nextTick()
  closeButton.value?.$el.focus()
  await loadOriginal()
}

const closeViewer = () => {
  viewerOpen.value = false
  requestSequence++
  originalLoading.value = false
  originalError.value = ""
  originalUrl.value = ""
  panStart = null
  nextTick(() => returnFocus?.focus())
}

const previous = async (reload: boolean) => {
  if (imgIdx.value > 0) {
    imgIdx.value--
    if (reload) await loadOriginal()
  }
}

const next = async (reload: boolean) => {
  if (imgIdx.value < view.value.images.length - 1) {
    imgIdx.value++
    if (reload) await loadOriginal()
  }
}

const centerOriginal = () => {
  const viewport = viewerViewport.value
  if (!viewport) return
  viewport.scrollLeft = Math.max(0, (viewport.scrollWidth - viewport.clientWidth) / 2)
  viewport.scrollTop = Math.max(0, (viewport.scrollHeight - viewport.clientHeight) / 2)
}

const toggleFit = async () => {
  if (ignoreNextImageClick) {
    ignoreNextImageClick = false
    return
  }
  fitToScreen.value = !fitToScreen.value
  await nextTick()
  if (fitToScreen.value) viewerViewport.value?.scrollTo({ left: 0, top: 0 })
  else centerOriginal()
}

const handleOriginalImageLoad = async () => {
  if (fitToScreen.value) return
  await nextTick()
  centerOriginal()
}

const startPan = (event: PointerEvent) => {
  const viewport = viewerViewport.value
  if (fitToScreen.value || event.pointerType !== "mouse" || event.button !== 0 || !viewport) return
  panStart = {
    x: event.clientX,
    y: event.clientY,
    left: viewport.scrollLeft,
    top: viewport.scrollTop,
    pointerId: event.pointerId,
  }
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  event.preventDefault()
}

const movePan = (event: PointerEvent) => {
  const viewport = viewerViewport.value
  if (!panStart || panStart.pointerId !== event.pointerId || !viewport) return
  const dx = event.clientX - panStart.x
  const dy = event.clientY - panStart.y
  if (Math.abs(dx) + Math.abs(dy) > 4) ignoreNextImageClick = true
  viewport.scrollLeft = panStart.left - dx
  viewport.scrollTop = panStart.top - dy
}

const endPan = (event: PointerEvent) => {
  if (!panStart || panStart.pointerId !== event.pointerId) return
  const target = event.currentTarget as HTMLElement
  if (target.hasPointerCapture(event.pointerId)) target.releasePointerCapture(event.pointerId)
  panStart = null
}

const handleOriginalImageError = () => {
  originalUrl.value = ""
  originalError.value = t("gallery.originalRenderFailed")
}

const onTouchStart = (event: TouchEvent) => {
  if (!fitToScreen.value || event.touches.length !== 1) return
  const touch = event.touches[0]
  if (touch) touchStart = { x: touch.clientX, y: touch.clientY }
}

const onTouchEnd = (event: TouchEvent) => {
  if (!touchStart || !fitToScreen.value || event.changedTouches.length !== 1) {
    touchStart = null
    return
  }
  const touch = event.changedTouches[0]
  if (!touch) return
  const dx = touch.clientX - touchStart.x
  const dy = touch.clientY - touchStart.y
  touchStart = null
  if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.2) return
  ignoreNextImageClick = true
  if (dx > 0) void previous(true)
  else void next(true)
}

const isEditableElement = (target: EventTarget | null) => {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
}

const onKeydown = (event: KeyboardEvent) => {
  if (!viewerOpen.value) {
    if (isEditableElement(event.target) || view.value.images.length <= 1) return
    if (event.key === "ArrowLeft") {
      event.preventDefault()
      void previous(false)
    } else if (event.key === "ArrowRight") {
      event.preventDefault()
      void next(false)
    }
    return
  }

  if (event.key === "Escape") {
    event.preventDefault()
    closeViewer()
  }
  if (event.key === "ArrowLeft") {
    event.preventDefault()
    void previous(true)
  }
  if (event.key === "ArrowRight") {
    event.preventDefault()
    void next(true)
  }
  if (event.key === "Tab" && viewerDialog.value) {
    const focusable = [
      ...viewerDialog.value.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      ),
    ]
    const first = focusable[0]
    const last = focusable.at(-1)
    if (!first || !last) return
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }
}

watch(viewerOpen, (open) => {
  if (open) {
    previousBodyOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
  } else {
    document.body.style.overflow = previousBodyOverflow
  }
})

onMounted(() => {
  imgIdx.value = 0
  window.addEventListener("keydown", onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown)
  document.body.style.overflow = previousBodyOverflow
})
</script>
