<template>
  <div class="mx-auto max-w-[100rem] px-4 pb-20 pt-2 sm:px-8 sm:pt-4">
    <template v-if="isSearching">
      <header class="mb-8 pt-6">
        <h1 class="nubo-page-title">{{ t("search.resultsTitle", { keyword }) }}</h1>
        <p class="mt-2 text-muted-foreground">{{ t("search.resultsSubtitle", { option: searchOptionLabel }) }}</p>
      </header>
      <FolioSearchResults />
    </template>

    <template v-else>
      <h1 class="sr-only">{{ t("exhibitSkin.mainTitle", { title: config.public.title }) }}</h1>

      <FolioCover v-if="covers.length" :posts="covers" :first-exif="coverExif" :load-exif="loadExif" />

      <SpotlightSection class="mt-12" />

      <FolioSequence v-if="sequence.length >= 3" class="mt-16 sm:mt-24" :title="t('folioSkin.sequenceTitle')" :posts="sequence" />

      <FolioPhotoSection
        v-for="section in gallerySections"
        :key="section.config.id"
        class="mt-16 sm:mt-24"
        :section="section"
        :posts="remainingPhotos(section)"
      />

      <FolioPhotographers class="mt-16 sm:mt-24" :posts="photos" />

      <div
        v-if="iosAppUrl || androidAppUrl || (isLoggedIn && writeBoardId)"
        class="mt-16 flex flex-wrap items-center justify-between gap-5 border-y border-border py-6"
      >
        <p class="folio-serif text-lg">{{ iosAppUrl || androidAppUrl ? t("exhibitSkin.appTitle") : "" }}</p>
        <div class="flex flex-wrap gap-2">
          <Button v-if="iosAppUrl" variant="outline" class="bg-transparent" as-child>
            <a :href="iosAppUrl" target="_blank" rel="noopener noreferrer">{{ t("home.iosApp") }}</a>
          </Button>
          <Button v-if="androidAppUrl" variant="outline" class="bg-transparent" as-child>
            <a :href="androidAppUrl" target="_blank" rel="noopener noreferrer">{{ t("home.androidApp") }}</a>
          </Button>
          <Button v-if="isLoggedIn && writeBoardId" as-child>
            <NuxtLink :to="`/board/${writeBoardId}/write`">{{ t("home.uploadPhoto") }}</NuxtLink>
          </Button>
        </div>
      </div>

      <div v-if="talkSections.length" class="mt-16 grid grid-cols-1 gap-x-16 gap-y-14 lg:grid-cols-2">
        <FolioTalkSection v-for="section in talkSections" :key="section.config.id" :section="section" />
      </div>

      <!-- 사진만으로는 어떤 곳인지 알기 어려운 방문자와 검색 로봇에게 알려 준다 -->
      <p v-if="siteDescription" class="mt-20 max-w-[44em] break-keep leading-7 text-muted-foreground">{{ siteDescription }}</p>

      <div v-if="!sections.length" class="py-32 text-center">
        <p class="font-medium">{{ t("home.noBoardsYet") }}</p>
        <p class="mt-1 text-sm text-muted-foreground">{{ t("home.noBoardsHint") }}</p>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import SpotlightSection from "~/components/board/SpotlightSection.vue"
import { useNuboHomeContext } from "~/providers/contexts/home"
import { BOARD, SEARCH, STATUS, type BoardExif } from "~/types/board"
import type { HomePostItem, HomePostResult } from "~/types/home"
import FolioCover from "./components/FolioCover.vue"
import FolioPhotoSection from "./components/FolioPhotoSection.vue"
import FolioPhotographers from "./components/FolioPhotographers.vue"
import FolioSearchResults from "./components/FolioSearchResults.vue"
import FolioSequence from "./components/FolioSequence.vue"
import FolioTalkSection from "./components/FolioTalkSection.vue"

defineOptions({ name: "NuboFolioHome" })

const PHOTO_LIMIT = 30
const TALK_LIMIT = 6
const COVER_COUNT = 5
const SEQUENCE_COUNT = 8

const config = useRuntimeConfig()
const route = useRoute()
const { t } = useI18n()
const { getPhotoExif, getPostsById, isLoggedIn, keyword, menus, option, optionLabels } = useNuboHomeContext()

const iosAppUrl = computed(() => String(config.public.iosAppUrl || "").trim())
const androidAppUrl = computed(() => String(config.public.androidAppUrl || "").trim())
const siteDescription = String(config.public.siteDescription || "").trim()
const isSearching = computed(() => typeof route.params.keyword === "string" && route.params.keyword.length > 1)
const searchOptionLabel = computed(
  () =>
    ({
      [SEARCH.TITLE]: t("search.optionTitle"),
      [SEARCH.CONTENT]: t("search.optionContent"),
      [SEARCH.WRITER]: t("search.optionWriter"),
      [SEARCH.TAG]: t("search.optionTag"),
      [SEARCH.IMAGEDESC]: t("search.optionImageDesc"),
    })[option.value] ||
    optionLabels.value[option.value] ||
    t("search.optionTitle"),
)

const boards = computed(() => menus.value.flatMap((group) => group.boards))
const writeBoardId = computed(() => boards.value.find((board) => board.type === BOARD.GALLERY)?.id || "")

const sections = ref<HomePostResult[]>([])
const coverExif = ref<BoardExif | null>(null)

const gallerySections = computed(() => sections.value.filter((section) => section.config.type === BOARD.GALLERY))
const talkSections = computed(() => sections.value.filter((section) => section.config.type !== BOARD.GALLERY))
const photos = computed(() =>
  gallerySections.value.flatMap((section) => section.items).filter((post) => post.cover && post.status !== STATUS.SECRET),
)

// 최근 사진 가운데 좋아요가 많은 순서. 같으면 새 사진이 먼저다.
const ranked = computed(() => [...photos.value].sort((a, b) => b.like - a.like || b.submitted - a.submitted))
const covers = computed(() => ranked.value.slice(0, COVER_COUNT))
const sequence = computed(() => ranked.value.slice(COVER_COUNT, COVER_COUNT + SEQUENCE_COUNT))
const shown = computed(() => new Set([...covers.value, ...sequence.value].map((post) => `${post.id}:${post.uid}`)))
const remainingPhotos = (section: HomePostResult): HomePostItem[] =>
  section.items.filter((post) => post.cover && !shown.value.has(`${post.id}:${post.uid}`))

// 열람에 포인트가 드는 게시판에서는 촬영 정보를 미리 읽지 않는다.
const loadExif = async (post: HomePostItem) => {
  const board = sections.value.find((section) => section.config.id === post.id)?.config
  return board?.point?.view ? null : getPhotoExif(post.id, post.uid).catch(() => null)
}

if (!isSearching.value) {
  const loaded = await Promise.all(
    boards.value.map((board) => getPostsById(board.id, board.type === BOARD.GALLERY ? PHOTO_LIMIT : TALK_LIMIT).catch(() => null)),
  )
  sections.value = loaded.filter((item): item is HomePostResult => Boolean(item?.config.id))
  if (covers.value[0]) coverExif.value = await loadExif(covers.value[0])
}
</script>
