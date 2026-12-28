<template>
  <section class="mx-auto px-4 py-6 sm:px-8">
    <div class="mx-auto" :style="`max-width: ${Math.max(config.width, 1536)}px`">
      <header class="mb-8 flex flex-col gap-5 pt-4 md:flex-row md:items-end md:justify-between">
        <div class="min-w-0">
          <h1 class="folio-serif text-4xl sm:text-5xl">{{ recoverChars(config.name) }}</h1>
          <p v-if="config.info" class="mt-2.5 text-muted-foreground">{{ recoverChars(config.info) }}</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <div class="flex rounded-md border border-border p-0.5" role="group" :aria-label="t('folioSkin.densityLabel')">
            <button
              v-for="mode in MODES"
              :key="mode.value"
              type="button"
              class="inline-flex h-8 items-center gap-1.5 rounded-sm px-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              :class="density === mode.value ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'"
              :aria-pressed="density === mode.value"
              @click="density = mode.value"
            >
              <component :is="mode.icon" class="size-3.5" aria-hidden="true" /> {{ t(mode.label) }}
            </button>
          </div>
          <Button v-if="isAdmin" variant="ghost" size="icon" as-child>
            <NuxtLink :to="`/admin/board/${config.id}`" :aria-label="t('board.manage')"><SettingsIcon class="size-4" /></NuxtLink>
          </Button>
          <Button as-child>
            <NuxtLink :to="writeUrl">{{ t("board.uploadPhoto") }}</NuxtLink>
          </Button>
        </div>
      </header>

      <GalleryPhotoRows
        v-if="posts.length"
        v-slot="{ item: post, index, onLoad }"
        :key="density"
        :items="posts"
        :row-height="contact ? 132 : 280"
        :class="contact ? 'contact-sheet' : ''"
      >
        <NuxtLink
          :to="`/board/${config.id}/${post.uid}?page=${route.params.page || 1}`"
          class="group block focus-visible:outline-none"
          :title="contact ? recoverChars(post.title) : undefined"
        >
          <span v-if="post.cover" class="folio-frame">
            <img
              v-bind="coverImage(post.cover, PHOTO_SIZES)"
              :alt="recoverChars(post.title)"
              :data-photo-uid="post.uid"
              :loading="index < 6 ? 'eager' : 'lazy'"
              :fetchpriority="index < 2 ? 'high' : undefined"
              class="bg-media group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-ring"
              @load="onLoad"
            />
          </span>
          <span v-else class="flex aspect-3/2 items-center justify-center gap-2 bg-media text-sm text-media-foreground">
            <LockIcon v-if="post.status === STATUS.SECRET" class="size-4" aria-hidden="true" />
            {{ post.status === STATUS.SECRET ? t("board.secret") : t("gallery.noImage") }}
          </span>
          <span v-if="!contact" class="mt-2.5 flex items-baseline justify-between gap-3">
            <span class="min-w-0">
              <span class="flex min-w-0 items-center gap-1.5">
                <LockIcon v-if="post.cover && post.status === STATUS.SECRET" class="size-3.5 shrink-0" :aria-label="t('board.secret')" />
                <span class="truncate font-medium group-hover:underline group-hover:underline-offset-4">{{ recoverChars(post.title) }}</span>
              </span>
              <span class="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                <span class="truncate">{{ recoverChars(post.writer.name) }}</span>
                <UserMemo :user="post.writer" />
                <UserInlineBadges :badges="post.writer.badges" />
              </span>
            </span>
            <FolioLikes :count="post.like" />
          </span>
        </NuxtLink>
      </GalleryPhotoRows>

      <div v-else class="py-32 text-center">
        <ImageIcon class="mx-auto size-7 text-muted-foreground" />
        <p class="mt-3 text-muted-foreground">{{ t("gallery.noPhotos") }}</p>
      </div>

      <footer class="mt-14 flex flex-col items-center justify-between gap-6 border-t border-border pt-8 sm:flex-row">
        <div class="flex items-center gap-2">
          <Button variant="outline" size="sm" class="h-8 gap-1 bg-transparent" :disabled="page <= 1" as-child>
            <NuxtLink :to="setPagingUrl(Math.max(1, page - 1))"><ChevronLeftIcon class="size-4" /> {{ t("board.prevPage") }}</NuxtLink>
          </Button>
          <span class="folio-engrave min-w-16 text-center text-sm">{{ page }} / {{ pageCount }}</span>
          <Button variant="outline" size="sm" class="h-8 gap-1 bg-transparent" :disabled="page >= pageCount" as-child>
            <NuxtLink :to="setPagingUrl(Math.min(pageCount, page + 1))">{{ t("board.nextPage") }} <ChevronRightIcon class="size-4" /></NuxtLink>
          </Button>
        </div>

        <form class="flex w-full max-w-md items-center gap-2" @submit.prevent="searchPost">
          <CommonVSelect v-model="option" :options="searchOptions" :placeholder="t('board.searchCriteria')" class="w-28 shrink-0" />
          <Input v-model="keyword" type="search" :aria-label="t('board.searchAriaGallery')" :placeholder="t('board.searchGalleryPlaceholder')" class="h-9" />
          <Button type="submit" variant="outline" size="icon" class="size-9 shrink-0 bg-transparent" :aria-label="t('common.search')">
            <SearchIcon class="size-4" />
          </Button>
        </form>
      </footer>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon, Grid3x3Icon, ImageIcon, LockIcon, RectangleHorizontalIcon, SearchIcon, SettingsIcon } from "lucide-vue-next"
import GalleryPhotoRows from "~/components/gallery/PhotoRows.vue"
import type { MessageKey } from "~/locales"
import { useNuboListContext } from "~/providers/contexts/list"
import { SEARCH, STATUS } from "~/types/board"
import FolioLikes from "./components/FolioLikes.vue"

defineOptions({ name: "NuboFolioGalleryList" })

type Density = "large" | "contact"
const MODES: { value: Density; label: MessageKey; icon: Component }[] = [
  { value: "large", label: "folioSkin.densityLarge", icon: RectangleHorizontalIcon },
  { value: "contact", label: "folioSkin.densityContact", icon: Grid3x3Icon },
]

const route = useRoute()
const { t } = useI18n()
const { config, isAdmin, isLoggedIn, keyword, option, page, posts, searchPost, setPagingUrl, totalPostCount } = useNuboListContext()
// 사진이 화면에서 차지하는 폭. 미리 받는 사진과 그리는 사진이 같아야 하므로 함께 쓴다.
const PHOTO_SIZES = "(min-width: 640px) 30rem, 100vw"
usePriorityImage(() => posts.value.slice(0, 2).map((post) => coverImage(post.cover, PHOTO_SIZES)))

// 밀착 인화처럼 작게 한꺼번에 훑어볼지, 한 장씩 크게 볼지를 기억한다. 서버에서도 같은 모양으로 그린다.
const saved = useCookie<string | null>("nubo-folio-density", { maxAge: 60 * 60 * 24 * 365, path: "/", sameSite: "lax" })
const density = computed<Density>({
  get: () => (saved.value === "contact" ? "contact" : "large"),
  set: (value) => (saved.value = value === "contact" ? "contact" : null),
})
const contact = computed(() => density.value === "contact")

const writeUrl = computed(() => {
  const target = `/board/${config.value.id}/write`
  return isLoggedIn.value ? target : `/auth/login?redirect=${target}`
})
const pageCount = computed(() => Math.max(1, Math.ceil(totalPostCount.value / Math.max(1, config.value.rowCount))))
const searchOptions = computed(() => [
  { label: t("search.optionTitle"), value: SEARCH.TITLE },
  { label: t("search.optionWriter"), value: SEARCH.WRITER },
  { label: t("search.optionTag"), value: SEARCH.TAG },
  { label: t("search.optionImage"), value: SEARCH.IMAGEDESC },
])
</script>

<style scoped>
.contact-sheet {
  gap: 0.375rem;
}
</style>
