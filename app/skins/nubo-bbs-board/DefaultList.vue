<template>
  <section class="mx-auto px-4 py-8 sm:px-6 sm:py-12">
    <div class="mx-auto" :style="`max-width: ${Math.max(config.width, 1040)}px`">
      <header class="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div class="min-w-0">
          <h1 class="nubo-page-title">{{ recoverChars(config.name) }}</h1>
          <p v-if="config.info" class="mt-2 max-w-[40em] break-keep text-muted-foreground">{{ recoverChars(config.info) }}</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <Button v-if="isAdmin" variant="ghost" size="icon" as-child>
            <NuxtLink :to="`/admin/board/${config.id}`" :aria-label="t('board.manage')"><SettingsIcon class="size-4" /></NuxtLink>
          </Button>
          <Button class="gap-1.5 font-semibold" as-child>
            <NuxtLink :to="writeUrl"><PenLineIcon class="size-4" /> {{ t("board.writePost") }}</NuxtLink>
          </Button>
        </div>
      </header>

      <div class="mt-7 border-t-2 border-foreground">
        <div class="hidden grid-cols-[4.5rem_1fr_9rem_6.5rem_4rem] gap-x-4 border-b border-border px-2 py-2 text-sm font-semibold text-muted-foreground md:grid" aria-hidden="true">
          <span class="text-right">{{ t("bbsSkin.colNumber") }}</span>
          <span>{{ t("bbsSkin.colTitle") }}</span>
          <span>{{ t("bbsSkin.colWriter") }}</span>
          <span class="text-right">{{ t("bbsSkin.colDate") }}</span>
          <span class="text-right">{{ t("bbsSkin.colViews") }}</span>
        </div>

        <ul v-if="rows.length" ref="list">
          <li v-for="({ post, notice }, index) in rows" :key="`${notice ? 'notice' : 'post'}-${post.uid}`" class="border-b border-border">
            <NuxtLink
              :to="postUrl(post.uid)"
              class="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-0.5 px-2 py-2.5 hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground focus-visible:outline-none md:grid-cols-[4.5rem_1fr_9rem_6.5rem_4rem]"
              :class="[notice ? 'bg-surface-subtle font-semibold' : '', index === cursor ? 'bg-accent text-accent-foreground' : '']"
              :data-row="index"
            >
              <span class="hidden text-right text-sm tabular-nums md:block" :class="notice ? 'font-bold text-primary' : 'text-muted-foreground'">
                {{ notice ? t("board.notice") : post.uid }}
              </span>
              <span class="col-span-2 flex min-w-0 items-baseline gap-2 md:col-span-1">
                <span v-if="notice" class="shrink-0 text-sm font-bold text-primary md:hidden">{{ t("board.notice") }}</span>
                <LockIcon v-if="post.status === STATUS.SECRET" class="size-3.5 shrink-0 self-center" :aria-label="t('board.secret')" />
                <span v-if="config.useCategory && post.category.name" class="hidden shrink-0 text-sm text-muted-foreground sm:inline">{{ recoverChars(post.category.name) }}</span>
                <span class="truncate" :class="notice ? '' : 'font-medium'">{{ recoverChars(post.title) }}</span>
                <span v-if="post.comment > 0" class="shrink-0 text-sm font-bold tabular-nums text-primary" :aria-label="t('blockSkin.commentCount', { count: post.comment })">[{{ num(post.comment) }}]</span>
                <ReactionSummary :state="{ reactions: post.reactions, myReaction: post.myReaction }" class="hidden shrink-0 text-xs sm:inline-flex" />
              </span>
              <span class="truncate text-sm">{{ recoverChars(post.writer.name) }} <UserMemo :user="post.writer" /></span>
              <time class="text-right text-sm tabular-nums text-muted-foreground">{{ date(post.submitted) }}</time>
              <span class="hidden text-right text-sm tabular-nums text-muted-foreground md:block">{{ num(post.hit) }}</span>
            </NuxtLink>
          </li>
        </ul>
        <p v-else class="border-b border-border py-20 text-center text-muted-foreground">{{ t("board.noPosts") }}</p>
      </div>

      <p v-if="rows.length" class="mt-3 hidden text-sm text-muted-foreground md:block">{{ t("bbsSkin.keysHint") }}</p>

      <footer class="mt-8 flex flex-col items-center justify-between gap-5 sm:flex-row">
        <div class="flex items-center gap-2">
          <Button variant="outline" size="sm" class="h-8 gap-1" :disabled="page <= 1" as-child>
            <NuxtLink :to="setPagingUrl(Math.max(1, page - 1))"><ChevronLeftIcon class="size-4" /> {{ t("board.prevPage") }}</NuxtLink>
          </Button>
          <span class="nubo-meta min-w-16 text-center">{{ page }} / {{ pageCount }}</span>
          <Button variant="outline" size="sm" class="h-8 gap-1" :disabled="page >= pageCount" as-child>
            <NuxtLink :to="setPagingUrl(Math.min(pageCount, page + 1))">{{ t("board.nextPage") }} <ChevronRightIcon class="size-4" /></NuxtLink>
          </Button>
        </div>

        <form class="flex w-full max-w-md items-center gap-2" @submit.prevent="searchPost">
          <CommonVSelect v-model="option" :options="searchOptions" :placeholder="t('board.searchCriteria')" class="w-28 shrink-0" />
          <Input v-model="keyword" type="search" :aria-label="t('board.searchAriaBoard')" :placeholder="t('board.searchPlaceholder')" class="h-9" />
          <Button type="submit" variant="outline" size="icon" class="size-9 shrink-0" :aria-label="t('common.search')"><SearchIcon class="size-4" /></Button>
        </form>
      </footer>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon, LockIcon, PenLineIcon, SearchIcon, SettingsIcon } from "lucide-vue-next"
import { useNuboListContext } from "~/providers/contexts/list"
import { SEARCH, STATUS } from "~/types/board"

defineOptions({ name: "NuboBbsBoardList" })

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const { config, isAdmin, isLoggedIn, keyword, notices, option, page, posts, searchPost, setPagingUrl, totalPostCount } = useNuboListContext()

const writeUrl = computed(() => {
  const target = `/board/${config.value.id}/write`
  return isLoggedIn.value ? target : `/auth/login?redirect=${target}`
})
const pageCount = computed(() => Math.max(1, Math.ceil(totalPostCount.value / Math.max(1, config.value.rowCount))))
const rows = computed(() => [
  ...notices.value.map((post) => ({ post, notice: true })),
  ...posts.value.map((post) => ({ post, notice: false })),
])
const postUrl = (uid: number) => `/board/${config.value.id}/${uid}?page=${route.params.page || 1}`
const searchOptions = computed(() => [
  { label: t("search.optionTitle"), value: SEARCH.TITLE },
  { label: t("search.optionContent"), value: SEARCH.CONTENT },
  { label: t("search.optionWriter"), value: SEARCH.WRITER },
  { label: t("search.optionTag"), value: SEARCH.TAG },
])

// j와 k로 커서를 옮기고 Enter로 연다. 입력 칸에서 글자를 칠 때는 끼어들지 않는다.
const list = ref<HTMLElement | null>(null)
const cursor = ref(-1)
watch(rows, () => (cursor.value = -1))

const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))

const onKeydown = (event: KeyboardEvent) => {
  if (typing(event.target) || event.metaKey || event.ctrlKey || event.altKey || document.querySelector('[role="dialog"]')) return
  const key = event.key.toLowerCase()
  if (key === "j" || key === "k") {
    if (!rows.value.length) return
    event.preventDefault()
    cursor.value = Math.min(rows.value.length - 1, Math.max(0, cursor.value + (key === "j" ? 1 : -1)))
    list.value?.querySelector(`[data-row="${cursor.value}"]`)?.scrollIntoView({ block: "nearest" })
  } else if (event.key === "Enter" && cursor.value >= 0 && !(event.target instanceof HTMLAnchorElement) && !(event.target instanceof HTMLButtonElement)) {
    const row = rows.value[cursor.value]
    if (row) void router.push(postUrl(row.post.uid))
  }
}
onMounted(() => window.addEventListener("keydown", onKeydown))
onBeforeUnmount(() => window.removeEventListener("keydown", onKeydown))
</script>
