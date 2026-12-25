<template>
  <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
    <header
      class="flex flex-col gap-5 border-b border-border/70 pb-7 md:flex-row md:items-end md:justify-between"
    >
      <div class="min-w-0 max-w-2xl">
        <p class="nubo-kicker">Newsroom</p>
        <h1 class="nubo-page-title mt-2">
          {{ recoverChars(config.name) }}
        </h1>
        <p v-if="config.info" class="mt-2.5 text-sm leading-6 text-muted-foreground">
          {{ recoverChars(config.info) }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <Button v-if="isAdmin" variant="outline" size="icon" class="size-8" as-child>
          <NuxtLink :to="`/admin/board/${config.id}`" :aria-label="t('board.manage')">
            <SettingsIcon class="size-4" />
          </NuxtLink>
        </Button>
        <Button v-if="isLoggedIn" size="sm" class="h-8 gap-1.5" as-child>
          <NuxtLink :to="`/board/${config.id}/write`">
            <PenLineIcon class="size-3.5" /> {{ t("board.writeArticle") }}
          </NuxtLink>
        </Button>
        <Button v-else variant="outline" size="sm" class="h-8 gap-1.5" as-child>
          <NuxtLink :to="`/auth/login?redirect=/board/${config.id}/page/${page}`">
            <LogInIcon class="size-3.5" /> {{ t("account.login") }}
          </NuxtLink>
        </Button>
      </div>
    </header>

    <section v-if="notices.length" class="mt-6 space-y-2" :aria-label="t('board.noticeNews')">
      <NuxtLink
        v-for="notice in notices"
        :key="`notice-${notice.uid}`"
        :to="postUrl(notice.uid)"
        class="flex items-center gap-3 rounded-lg border border-border/75 bg-surface/65 px-4 py-2.5 text-sm transition-colors hover:bg-accent/55"
      >
        <MegaphoneIcon class="size-3.5 shrink-0 text-muted-foreground" />
        <span class="truncate font-medium text-foreground">{{ recoverChars(notice.title) }}</span>
        <span
          v-if="notice.comment > 0"
          class="nubo-meta shrink-0 rounded bg-surface-subtle px-1.5 py-0.5 text-[11px] font-medium text-foreground tabular-nums"
        >
          {{ notice.comment }}
        </span>
        <span class="nubo-meta ml-auto shrink-0">{{ date(notice.submitted) }}</span>
      </NuxtLink>
    </section>

    <article
      v-if="leadPost"
      class="grid gap-7 border-b border-border/70 py-9 md:grid-cols-[minmax(0,1.25fr)_minmax(18rem,0.75fr)] md:items-center md:py-11"
    >
      <NuxtLink :to="postUrl(leadPost.uid)" class="group block overflow-hidden rounded-xl bg-media">
        <img
          v-if="leadPost.cover"
          :src="getPreviewImage(leadPost.cover)"
          :alt="recoverChars(leadPost.title)"
          loading="eager"
          class="aspect-16/10 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
        />
        <div
          v-else
          class="flex aspect-16/10 flex-col justify-between bg-surface p-7 text-muted-foreground"
        >
          <NewspaperIcon class="size-6 opacity-45" />
          <p class="line-clamp-4 text-base leading-7 text-foreground/80">
            {{ excerpt(leadPost.content) }}
          </p>
        </div>
      </NuxtLink>

      <div class="flex min-w-0 flex-col">
        <div class="nubo-meta flex flex-wrap items-center gap-2">
          <span class="nubo-kicker text-foreground">Featured</span>
          <Badge
            v-if="config.useCategory && leadPost.category.name"
            variant="secondary"
            class="font-normal"
          >
            {{ recoverChars(leadPost.category.name) }}
          </Badge>
          <span>{{ date(leadPost.submitted) }}</span>
          <span>·</span>
          <span>{{ t("board.readingTime", { min: getReadingTime(leadPost.content) }) }}</span>
        </div>

        <NuxtLink :to="postUrl(leadPost.uid)" class="group block">
          <h2
            class="mt-3.5 text-2xl font-semibold leading-snug tracking-[-0.03em] text-foreground transition-colors group-hover:text-muted-foreground sm:text-3xl"
          >
            <LockIcon
              v-if="leadPost.status === STATUS.SECRET"
              class="mr-1.5 inline-block size-5 align-text-bottom text-muted-foreground"
            />
            {{ recoverChars(leadPost.title) }}
          </h2>
        </NuxtLink>

        <p class="mt-3.5 line-clamp-3 text-sm leading-7 text-muted-foreground sm:text-[15px]">
          {{ excerpt(leadPost.content) }}
        </p>

        <div class="mt-6 flex items-center justify-between gap-4 border-t border-border/60 pt-4">
          <NuxtLink
            :to="`/user/${leadPost.writer.uid}`"
            class="inline-flex min-w-0 items-center gap-2 text-xs font-medium text-foreground/90 transition-colors hover:text-muted-foreground"
          >
            <Avatar class="size-6 border border-border/70">
              <AvatarImage :src="leadPost.writer.profile" />
              <AvatarFallback class="text-[10px]">
                {{ recoverChars(leadPost.writer.name).charAt(0) }}
              </AvatarFallback>
            </Avatar>
            <span class="truncate">{{ recoverChars(leadPost.writer.name) }}</span>
            <UserMemo :user="leadPost.writer" />
          </NuxtLink>

          <div class="nubo-meta flex shrink-0 items-center gap-3 tabular-nums">
            <span class="inline-flex items-center gap-1">
              <HeartIcon
                class="size-3.5"
                :class="leadPost.liked ? 'fill-current text-foreground' : ''"
              />
              {{ num(leadPost.like) }}
            </span>
            <span class="inline-flex items-center gap-1">
              <MessageCircleIcon class="size-3.5" /> {{ num(leadPost.comment) }}
            </span>
            <span class="inline-flex items-center gap-1">
              <EyeIcon class="size-3.5" /> {{ num(leadPost.hit) }}
            </span>
          </div>
        </div>
      </div>
    </article>

    <div
      v-if="gridPosts.length"
      class="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"
    >
      <article
        v-for="(post, index) in gridPosts"
        :key="post.uid"
        class="group flex min-w-0 flex-col"
      >
        <NuxtLink :to="postUrl(post.uid)" class="block">
          <div class="aspect-16/10 overflow-hidden rounded-lg bg-media">
            <img
              v-if="post.cover"
              :src="getPreviewImage(post.cover)"
              :alt="recoverChars(post.title)"
              :loading="index < 3 ? 'eager' : 'lazy'"
              class="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
            />
            <div
              v-else
              class="flex size-full flex-col justify-between bg-surface p-5 text-muted-foreground"
            >
              <NewspaperIcon class="size-5 opacity-40" />
              <p class="line-clamp-3 text-xs leading-5 text-foreground/75">
                {{ excerpt(post.content) }}
              </p>
            </div>
          </div>

          <div class="nubo-meta mt-3.5 flex flex-wrap items-center gap-2">
            <span
              v-if="config.useCategory && post.category.name"
              class="rounded bg-surface-subtle px-1.5 py-0.5 text-[11px] font-medium text-foreground/85"
            >
              {{ recoverChars(post.category.name) }}
            </span>
            <time>{{ date(post.submitted) }}</time>
            <span>·</span>
            <span>{{ t("board.readingTime", { min: getReadingTime(post.content) }) }}</span>
          </div>

          <h3
            class="mt-2 line-clamp-2 text-lg font-semibold leading-snug tracking-[-0.02em] text-foreground transition-colors group-hover:text-muted-foreground"
          >
            <LockIcon
              v-if="post.status === STATUS.SECRET"
              class="mr-1 inline-block size-3.5 align-text-bottom text-muted-foreground"
            />
            {{ recoverChars(post.title) }}
          </h3>

          <p class="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
            {{ excerpt(post.content) }}
          </p>
        </NuxtLink>

        <div class="mt-auto flex items-center justify-between gap-3 border-t border-border/60 pt-3.5">
          <NuxtLink
            :to="`/user/${post.writer.uid}`"
            class="inline-flex min-w-0 items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <Avatar class="size-5 border border-border/70">
              <AvatarImage :src="post.writer.profile" />
              <AvatarFallback class="text-[10px]">
                {{ recoverChars(post.writer.name).charAt(0) }}
              </AvatarFallback>
            </Avatar>
            <span class="truncate">{{ recoverChars(post.writer.name) }}</span>
            <UserMemo :user="post.writer" />
          </NuxtLink>

          <div class="nubo-meta flex shrink-0 items-center gap-2.5 tabular-nums">
            <ReactionSummary
              :state="{ reactions: post.reactions, myReaction: post.myReaction }"
              class="shrink-0"
            />
            <span class="inline-flex items-center gap-1">
              <MessageCircleIcon class="size-3" /> {{ num(post.comment) }}
            </span>
            <span class="inline-flex items-center gap-1">
              <EyeIcon class="size-3" /> {{ num(post.hit) }}
            </span>
          </div>
        </div>
      </article>
    </div>

    <div
      v-if="posts.length === 0 && notices.length === 0"
      class="mt-10 rounded-xl border border-dashed border-border/80 bg-surface/50 px-5 py-16 text-center"
    >
      <NewspaperIcon class="mx-auto size-7 text-muted-foreground/50" />
      <p class="mt-3 text-sm font-medium text-foreground">{{ t("board.noArticlesTitle") }}</p>
      <p class="mt-1 text-xs text-muted-foreground">{{ t("board.noArticlesDesc") }}</p>
    </div>

    <footer class="mt-12 flex flex-col items-center justify-between gap-5 border-t border-border/70 pt-6 sm:flex-row">
      <div class="flex items-center gap-2">
        <Button variant="outline" size="sm" class="h-8 gap-1" :disabled="page <= 1" as-child>
          <NuxtLink :to="setPagingUrl(Math.max(1, page - 1))">
            <ChevronLeftIcon class="size-4" /> {{ t("board.prevPage") }}
          </NuxtLink>
        </Button>
        <span class="nubo-meta min-w-16 text-center tabular-nums">{{ page }} / {{ pageCount }}</span>
        <Button variant="outline" size="sm" class="h-8 gap-1" :disabled="page >= pageCount" as-child>
          <NuxtLink :to="setPagingUrl(Math.min(pageCount, page + 1))">
            {{ t("board.nextPage") }} <ChevronRightIcon class="size-4" />
          </NuxtLink>
        </Button>
      </div>

      <form class="flex w-full max-w-md items-center gap-2" @submit.prevent="searchPost">
        <CommonVSelect
          v-model="option"
          :options="searchOptions"
          :placeholder="t('board.searchCriteria')"
          class="w-28 shrink-0"
        />
        <Input
          v-model="keyword"
          type="search"
          :aria-label="t('board.searchAriaNews')"
          :placeholder="t('board.searchPlaceholder')"
          class="h-9"
        />
        <Button type="submit" variant="outline" size="icon" class="size-9 shrink-0" :aria-label="t('common.search')">
          <SearchIcon class="size-4" />
        </Button>
      </form>
    </footer>
  </section>
</template>

<script setup lang="ts">
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  EyeIcon,
  HeartIcon,
  LockIcon,
  LogInIcon,
  MegaphoneIcon,
  MessageCircleIcon,
  NewspaperIcon,
  PenLineIcon,
  SearchIcon,
  SettingsIcon,
} from "lucide-vue-next"
import { useNuboListContext } from "~/providers/contexts/list"
import { SEARCH, STATUS } from "~/types/board"

defineOptions({ name: "NuboMinimalNewsBoardList" })

const route = useRoute()
const { t } = useI18n()
const {
  config,
  isAdmin,
  isLoggedIn,
  keyword,
  notices,
  option,
  page,
  posts,
  searchPost,
  setPagingUrl,
  totalPostCount,
} = useNuboListContext()

const pageCount = computed(() =>
  Math.max(1, Math.ceil(totalPostCount.value / Math.max(1, config.value.rowCount))),
)

const isSearching = computed(
  () => typeof route.params.keyword === "string" && route.params.keyword.length > 0,
)

const showLeadPost = computed(
  () => page.value === 1 && !isSearching.value && posts.value.length > 0,
)
const leadPost = computed(() => (showLeadPost.value ? posts.value[0] : null))
const gridPosts = computed(() => (showLeadPost.value ? posts.value.slice(1) : posts.value))

const postUrl = (uid: number) => `/board/${config.value.id}/${uid}?page=${route.params.page || 1}`

const excerpt = (content: string) =>
  recoverChars(stripTags(content)).replace(/\s+/g, " ").trim()

const getReadingTime = (content: string) => {
  const plain = stripTags(content).replace(/\s+/g, " ").trim()
  if (!plain) return 1
  return Math.max(1, Math.ceil(plain.length / 450))
}

const searchOptions = computed(() => [
  { label: t("search.optionTitle"), value: SEARCH.TITLE },
  { label: t("search.optionContent"), value: SEARCH.CONTENT },
  { label: t("search.optionWriter"), value: SEARCH.WRITER },
  { label: t("search.optionTag"), value: SEARCH.TAG },
])
</script>
