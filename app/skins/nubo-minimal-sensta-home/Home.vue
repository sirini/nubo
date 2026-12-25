<template>
  <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
    <header
      class="flex flex-col gap-5 border-b border-border/70 pb-7 md:flex-row md:items-end md:justify-between"
    >
      <div class="min-w-0 max-w-2xl">
        <p class="nubo-kicker">{{ isSearching ? "Search" : "Photography" }}</p>
        <h1 class="nubo-page-title mt-2">
          {{ isSearching ? t("search.resultsTitle", { keyword }) : config.public.title }}
        </h1>
        <p class="mt-2.5 text-sm leading-6 text-muted-foreground">
          <template v-if="isSearching">
            {{ t("search.resultsSubtitle", { option: searchOptionLabel }) }}
          </template>
          <template v-else>
            {{ t("home.senstaSubtitle") }}
          </template>
        </p>
      </div>

      <div v-if="!isSearching" class="flex flex-wrap items-center gap-2">
        <Button
          v-if="iosAppUrl"
          variant="outline"
          size="sm"
          class="h-8 gap-1.5 text-xs font-medium"
          as-child
        >
          <a :href="iosAppUrl" target="_blank" rel="noopener noreferrer">
            <SmartphoneIcon class="size-3.5" />
            <span>{{ t("home.iosApp") }}</span>
          </a>
        </Button>

        <Button
          v-if="androidAppUrl"
          variant="outline"
          size="sm"
          class="h-8 gap-1.5 text-xs font-medium"
          as-child
        >
          <a :href="androidAppUrl" target="_blank" rel="noopener noreferrer">
            <SmartphoneIcon class="size-3.5" />
            <span>{{ t("home.androidApp") }}</span>
          </a>
        </Button>

        <Button v-if="isLoggedIn && primaryWriteBoardId" size="sm" class="h-8 gap-1.5" as-child>
          <NuxtLink :to="`/board/${primaryWriteBoardId}/write`">
            <CameraIcon v-if="hasGalleryBoard" class="size-3.5" />
            <PlusIcon v-else class="size-3.5" />
            <span>{{ hasGalleryBoard ? t("home.uploadPhoto") : t("home.newPost") }}</span>
          </NuxtLink>
        </Button>
      </div>
    </header>

    <MinimalSenstaSearchResults v-if="isSearching" class="mt-8" />

    <div v-else class="mt-10 space-y-14 sm:mt-12 sm:space-y-18">
      <SpotlightSection />

      <MinimalSenstaGallerySection
        v-for="section in gallerySections"
        :key="`gallery-${section.config.id}`"
        :latest="section"
      />

      <MinimalSenstaBlogSection
        v-for="section in blogSections"
        :key="`blog-${section.config.id}`"
        :latest="section"
      />

      <div
        v-if="boardSections.length"
        class="grid grid-cols-1 gap-10"
        :class="boardSections.length > 1 ? 'lg:grid-cols-2 lg:gap-12' : ''"
      >
        <MinimalSenstaBoardSection
          v-for="section in boardSections"
          :key="`board-${section.config.id}`"
          :latest="section"
        />
      </div>

      <div
        v-if="!hasAnySection"
        class="rounded-xl border border-dashed border-border/80 bg-surface/50 px-5 py-16 text-center"
      >
        <CameraIcon class="mx-auto size-7 text-muted-foreground/50" />
        <p class="mt-3 text-sm font-medium text-foreground">{{ t("home.noBoardsYet") }}</p>
        <p class="mt-1 text-xs text-muted-foreground">
          {{ t("home.noBoardsHint") }}
        </p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import SpotlightSection from "~/components/board/SpotlightSection.vue"
import { CameraIcon, PlusIcon, SmartphoneIcon } from "lucide-vue-next"
import { useNuboHomeContext } from "~/providers/contexts/home"
import { BOARD, SEARCH } from "~/types/board"
import type { HomePostResult, HomeSidebarBoardResult } from "~/types/home"
import MinimalSenstaBlogSection from "./components/MinimalSenstaBlogSection.vue"
import MinimalSenstaBoardSection from "./components/MinimalSenstaBoardSection.vue"
import MinimalSenstaGallerySection from "./components/MinimalSenstaGallerySection.vue"
import MinimalSenstaSearchResults from "./components/MinimalSenstaSearchResults.vue"

defineOptions({ name: "NuboMinimalSenstaHome" })

const config = useRuntimeConfig()
const route = useRoute()
const { t } = useI18n()
const { isLoggedIn, menus, option, optionLabels, keyword, getPostsById } = useNuboHomeContext()

const iosAppUrl = computed(() => String(config.public.iosAppUrl || "").trim())
const androidAppUrl = computed(() => String(config.public.androidAppUrl || "").trim())

const isSearching = computed(
  () => typeof route.params.keyword === "string" && route.params.keyword.length > 1,
)

const searchOptionLabel = computed(() => {
  const opt = option.value ?? SEARCH.TITLE
  return (
    ({
      [SEARCH.TITLE]: t("search.optionTitle"),
      [SEARCH.CONTENT]: t("search.optionContent"),
      [SEARCH.WRITER]: t("search.optionWriter"),
      [SEARCH.TAG]: t("search.optionTag"),
      [SEARCH.IMAGEDESC]: t("search.optionImageDesc"),
    })[opt] ||
    optionLabels.value[opt] ||
    t("search.optionTitle")
  )
})

const flatBoards = computed<HomeSidebarBoardResult[]>(() => {
  const seen = new Set<string>()
  const result: HomeSidebarBoardResult[] = []
  for (const group of menus.value) {
    for (const board of group.boards) {
      if (!board.id || seen.has(board.id)) continue
      seen.add(board.id)
      result.push(board)
    }
  }
  return result
})

const orderedBoards = computed(() => {
  const galleries = flatBoards.value.filter((b) => b.type === BOARD.GALLERY)
  const blogs = flatBoards.value.filter((b) => b.type === BOARD.BLOG)
  const others = flatBoards.value.filter(
    (b) => b.type !== BOARD.GALLERY && b.type !== BOARD.BLOG,
  )
  return { galleries, blogs, others }
})

const hasGalleryBoard = computed(() => orderedBoards.value.galleries.length > 0)
const primaryWriteBoardId = computed(
  () => orderedBoards.value.galleries[0]?.id || flatBoards.value[0]?.id || "",
)

const loadBoardSection = async (id: string, limit: number): Promise<HomePostResult | null> => {
  try {
    const result = await getPostsById(id, limit)
    if (!result?.config?.id) return null
    return result
  } catch {
    return null
  }
}

const sectionTargets = computed(() => [
  ...orderedBoards.value.galleries.map((b) => ({ id: b.id, limit: 18 })),
  ...orderedBoards.value.blogs.map((b) => ({ id: b.id, limit: 6 })),
  ...orderedBoards.value.others.map((b) => ({ id: b.id, limit: 6 })),
])

const loadedSections = ref<HomePostResult[]>([])

if (!isSearching.value && sectionTargets.value.length > 0) {
  const results = await Promise.all(
    sectionTargets.value.map((target) => loadBoardSection(target.id, target.limit)),
  )
  loadedSections.value = results.filter((item): item is HomePostResult => item !== null)
}

const gallerySections = computed(() =>
  loadedSections.value.filter((section) => section.config.type === BOARD.GALLERY),
)
const blogSections = computed(() =>
  loadedSections.value.filter((section) => section.config.type === BOARD.BLOG),
)
const boardSections = computed(() =>
  loadedSections.value.filter(
    (section) => section.config.type !== BOARD.GALLERY && section.config.type !== BOARD.BLOG,
  ),
)
const hasAnySection = computed(() => loadedSections.value.length > 0)
</script>
