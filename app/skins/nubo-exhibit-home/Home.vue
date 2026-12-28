<template>
  <div class="mx-auto max-w-[96rem] px-4 pb-20 pt-4 sm:px-8 sm:pt-6">
    <template v-if="isSearching">
      <header class="mb-8 pt-6">
        <h1 class="nubo-page-title">{{ t("search.resultsTitle", { keyword }) }}</h1>
        <p class="mt-2 text-muted-foreground">
          {{ t("search.resultsSubtitle", { option: searchOptionLabel }) }}
        </p>
      </header>
      <ExhibitSearchResults />
    </template>

    <template v-else>
      <h1 class="sr-only">{{ t("exhibitSkin.mainTitle", { title: config.public.title }) }}</h1>

      <ExhibitHero v-if="hero" :key="hero.uid" :post="hero" :exif="heroExif" />

      <SpotlightSection class="mt-12" />

      <!-- 전시장처럼 크기가 달라도 가운데 높이를 맞춰 건다 -->
      <section
        v-if="selected.length"
        class="mt-16 grid grid-cols-1 gap-12 sm:mt-24 md:grid-cols-3 md:items-center md:gap-[clamp(2rem,5vw,6rem)]"
        :aria-label="t('exhibitSkin.selectedLabel')"
      >
        <NuxtLink
          v-for="post in selected"
          :key="post.uid"
          :to="`/board/${post.id}/${post.uid}`"
          class="group mx-auto block w-fit max-w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-8 focus-visible:ring-offset-background"
        >
          <img
            v-bind="coverImage(post.cover, '(min-width: 768px) 30rem, 100vw')"
            :alt="recoverChars(post.title)"
            loading="lazy"
            class="mx-auto max-h-[60dvh] max-w-full object-contain shadow-[0_2px_3px_rgb(0_0_0/0.25),0_12px_24px_-12px_rgb(0_0_0/0.4)]"
          />
          <span class="mt-5 flex w-0 min-w-full items-baseline justify-between gap-4">
            <span class="min-w-0">
              <span
                class="block truncate text-lg font-medium group-hover:underline"
                style="font-family: var(--font-display, inherit)"
                >{{ recoverChars(post.title) }}</span
              >
              <span class="block truncate text-sm text-muted-foreground">{{ recoverChars(post.writer.name) }} <UserMemo :user="post.writer" /></span>
            </span>
            <ExhibitLikes :count="post.like" />
          </span>
        </NuxtLink>
      </section>

      <ExhibitPhotoSection
        v-for="section in gallerySections"
        :key="section.config.id"
        :section="section"
        :posts="remainingPhotos(section)"
      />

      <div
        v-if="iosAppUrl || androidAppUrl || (isLoggedIn && writeBoardId)"
        class="mt-16 flex flex-wrap items-center justify-between gap-5 border-y border-border py-6"
      >
        <p class="text-lg" style="font-family: var(--font-display, inherit)">
          {{ iosAppUrl || androidAppUrl ? t("exhibitSkin.appTitle") : "" }}
        </p>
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
        <ExhibitTalkSection
          v-for="section in talkSections"
          :key="section.config.id"
          :section="section"
        />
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
import ExhibitHero from "./components/ExhibitHero.vue"
import ExhibitLikes from "./components/ExhibitLikes.vue"
import ExhibitPhotoSection from "./components/ExhibitPhotoSection.vue"
import ExhibitSearchResults from "./components/ExhibitSearchResults.vue"
import ExhibitTalkSection from "./components/ExhibitTalkSection.vue"

defineOptions({ name: "NuboExhibitHome" })

const PHOTO_LIMIT = 24
const TALK_LIMIT = 6
const SELECTED_COUNT = 3

const config = useRuntimeConfig()
const route = useRoute()
const { t } = useI18n()
const { getPhotoExif, getPostsById, isLoggedIn, keyword, menus, option, optionLabels } =
  useNuboHomeContext()

const iosAppUrl = computed(() => String(config.public.iosAppUrl || "").trim())
const androidAppUrl = computed(() => String(config.public.androidAppUrl || "").trim())
const siteDescription = String(config.public.siteDescription || "").trim()
const isSearching = computed(
  () => typeof route.params.keyword === "string" && route.params.keyword.length > 1,
)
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
const writeBoardId = computed(
  () => boards.value.find((board) => board.type === BOARD.GALLERY)?.id || "",
)

const sections = ref<HomePostResult[]>([])
const heroExif = ref<BoardExif | null>(null)

const gallerySections = computed(() =>
  sections.value.filter((section) => section.config.type === BOARD.GALLERY),
)
const talkSections = computed(() =>
  sections.value.filter((section) => section.config.type !== BOARD.GALLERY),
)

// 최근 사진 가운데 좋아요가 많은 순서. 같으면 새 사진이 먼저다.
const ranked = computed(() =>
  gallerySections.value
    .flatMap((section) => section.items)
    .filter((post) => post.cover && post.status !== STATUS.SECRET)
    .sort((a, b) => b.like - a.like || b.submitted - a.submitted),
)
const hero = computed(() => ranked.value[0])
const selected = computed(() => {
  const picks = ranked.value.slice(1, SELECTED_COUNT + 1)
  return picks.length === SELECTED_COUNT ? picks : []
})
const hung = computed(
  () => new Set([hero.value, ...selected.value].map((post) => (post ? `${post.id}:${post.uid}` : ""))),
)
const remainingPhotos = (section: HomePostResult): HomePostItem[] =>
  section.items.filter((post) => post.cover && !hung.value.has(`${post.id}:${post.uid}`))

if (!isSearching.value) {
  const loaded = await Promise.all(
    boards.value.map((board) =>
      getPostsById(board.id, board.type === BOARD.GALLERY ? PHOTO_LIMIT : TALK_LIMIT).catch(
        () => null,
      ),
    ),
  )
  sections.value = loaded.filter((item): item is HomePostResult => Boolean(item?.config.id))

  // 열람에 포인트가 드는 게시판에서는 촬영 정보를 미리 읽지 않는다.
  const lead = hero.value
  const leadConfig = sections.value.find((section) => section.config.id === lead?.id)?.config
  if (lead && !leadConfig?.point?.view) {
    heroExif.value = await getPhotoExif(lead.id, lead.uid).catch(() => null)
  }
}
</script>
