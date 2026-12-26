<template>
  <section
    class="grid grid-cols-1 gap-x-12 gap-y-6 lg:min-h-[calc(100dvh-8rem)] lg:grid-cols-[minmax(0,1fr)_20rem]"
    :aria-label="t('folioSkin.coverLabel')"
  >
    <NuxtLink
      :key="post.uid"
      :to="`/board/${post.id}/${post.uid}`"
      class="cover-photo flex items-center justify-center focus-visible:outline-none"
    >
      <span class="folio-frame">
        <img
          :src="source"
          :alt="recoverChars(post.title)"
          fetchpriority="high"
          class="max-h-[80dvh] max-w-full object-contain"
          @error="source = post.cover"
        />
      </span>
    </NuxtLink>

    <div class="self-end lg:pb-[4dvh]">
      <div v-if="posts.length > 1" class="mb-6 flex items-center gap-1">
        <Button variant="ghost" size="icon" class="size-8" :aria-label="t('folioSkin.coverPrev')" @click="step(-1)">
          <ChevronLeftIcon class="size-4" />
        </Button>
        <span class="folio-engrave min-w-12 text-center text-sm" aria-live="polite">{{ index + 1 }} / {{ posts.length }}</span>
        <Button variant="ghost" size="icon" class="size-8" :aria-label="t('folioSkin.coverNext')" @click="step(1)">
          <ChevronRightIcon class="size-4" />
        </Button>
      </div>

      <h2 class="folio-serif text-balance break-keep text-3xl leading-snug">
        <NuxtLink :to="`/board/${post.id}/${post.uid}`" class="hover:underline hover:underline-offset-4">{{ recoverChars(post.title) }}</NuxtLink>
      </h2>
      <p class="mt-2 text-base">
        <NuxtLink :to="`/user/${post.writer.uid}`" class="font-semibold hover:underline hover:underline-offset-4">{{ recoverChars(post.writer.name) }}</NuxtLink>
        <UserMemo :user="post.writer" />
      </p>
      <p v-if="note" class="mt-4 line-clamp-3 break-keep text-sm leading-6 text-muted-foreground">{{ note }}</p>

      <p v-if="camera" class="folio-engrave mt-6 text-sm font-medium">{{ camera }}</p>
      <GalleryExposureScales class="mt-3" :exif="exif" dense />

      <div class="mt-5 flex items-center justify-between gap-4 border-t border-border pt-3">
        <time class="folio-engrave text-sm text-muted-foreground">{{ date(post.submitted) }}</time>
        <FolioLikes :count="post.like" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-vue-next"
import GalleryExposureScales from "~/components/gallery/ExposureScales.vue"
import type { BoardExif } from "~/types/board"
import type { HomePostItem } from "~/types/home"
import FolioLikes from "./FolioLikes.vue"

const props = defineProps<{
  posts: HomePostItem[]
  // 첫 표지의 촬영 정보는 서버에서 미리 읽어 온다.
  firstExif: BoardExif | null
  loadExif: (post: HomePostItem) => Promise<BoardExif | null>
}>()
const { t } = useI18n()

const index = ref(0)
const post = computed(() => props.posts[index.value] ?? props.posts[0]!)
const source = ref(getPreviewImage(post.value.cover))
const note = computed(() => recoverChars(stripTags(post.value.content)).trim())

const loaded = reactive<Record<number, BoardExif | null>>({})
const exif = computed(() => (index.value === 0 ? props.firstExif : loaded[post.value.uid]) ?? null)
const camera = computed(() => formatCamera(exif.value))

const step = async (move: number) => {
  const count = props.posts.length
  index.value = (index.value + move + count) % count
  source.value = getPreviewImage(post.value.cover)
  const current = post.value
  if (index.value && !(current.uid in loaded)) {
    loaded[current.uid] = await props.loadExif(current).catch(() => null)
  }
}

// 표지는 화살표 키로도 넘긴다. 글자를 치는 중이거나 창이 떠 있으면 끼어들지 않는다.
const onKeydown = (event: KeyboardEvent) => {
  const target = event.target
  const typing = target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  if (typing || event.metaKey || event.ctrlKey || event.altKey || props.posts.length < 2 || document.querySelector('[role="dialog"]')) return
  if (window.scrollY > window.innerHeight * 0.6) return
  if (event.key === "ArrowLeft") void step(-1)
  else if (event.key === "ArrowRight") void step(1)
}
onMounted(() => window.addEventListener("keydown", onKeydown))
onBeforeUnmount(() => window.removeEventListener("keydown", onKeydown))
</script>

<style scoped>
.cover-photo {
  animation: cover-in 220ms ease-out;
}
.cover-photo:focus-visible img {
  outline: 2px solid var(--ring);
  outline-offset: 6px;
}
@keyframes cover-in {
  from {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .cover-photo {
    animation: none;
  }
}
</style>
