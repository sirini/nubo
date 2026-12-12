<template>
  <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
    <header
      class="flex flex-col gap-5 border-b border-border/70 pb-7 md:flex-row md:items-end md:justify-between"
    >
      <div class="min-w-0 max-w-2xl">
        <p class="nubo-kicker">Writing</p>
        <h1 class="nubo-page-title mt-2">
          {{ recoverChars(config.name) }}
        </h1>
        <p v-if="config.info" class="mt-2.5 text-sm leading-6 text-muted-foreground">
          {{ recoverChars(config.info) }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <Button v-if="isAdmin" variant="outline" size="icon" class="size-8" as-child>
          <NuxtLink :to="`/admin/board/${config.id}`" aria-label="블로그 관리">
            <SettingsIcon class="size-4" />
          </NuxtLink>
        </Button>
        <Button v-if="isLoggedIn" size="sm" class="h-8 gap-1.5" as-child>
          <NuxtLink :to="`/board/${config.id}/write`">
            <PenLineIcon class="size-3.5" /> 글쓰기
          </NuxtLink>
        </Button>
        <Button v-else variant="outline" size="sm" class="h-8 gap-1.5" as-child>
          <NuxtLink :to="`/auth/login?redirect=/board/${config.id}/page/${page}`">
            <LogInIcon class="size-3.5" /> 로그인
          </NuxtLink>
        </Button>
      </div>
    </header>

    <section v-if="notices.length" class="mt-6 space-y-2" aria-label="공지 글">
      <NuxtLink
        v-for="notice in notices"
        :key="notice.uid"
        :to="postUrl(notice.uid)"
        class="flex items-center gap-3 rounded-lg border border-border/80 bg-surface/70 px-4 py-2.5 text-sm transition-colors hover:bg-accent/60"
      >
        <MegaphoneIcon class="size-3.5 shrink-0 text-muted-foreground" />
        <span class="truncate font-medium text-foreground">{{ recoverChars(notice.title) }}</span>
        <span class="nubo-meta ml-auto shrink-0">{{ date(notice.submitted) }}</span>
      </NuxtLink>
    </section>

    <section
      v-if="featuredPost"
      class="grid gap-7 border-b border-border/70 py-10 md:grid-cols-[minmax(0,1.15fr)_minmax(19rem,0.85fr)] md:items-center md:py-12"
    >
      <NuxtLink
        :to="postUrl(featuredPost.uid)"
        class="group block overflow-hidden rounded-xl bg-media"
      >
        <img
          v-if="featuredPost.cover"
          :src="getPreviewImage(featuredPost.cover)"
          :alt="recoverChars(featuredPost.title)"
          class="aspect-16/10 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
        />
        <div
          v-else
          class="flex aspect-16/10 items-center justify-center bg-surface text-xs text-muted-foreground"
        >
          대표 이미지 없음
        </div>
      </NuxtLink>

      <article class="min-w-0">
        <div class="nubo-meta flex flex-wrap items-center gap-2">
          <Badge
            v-if="config.useCategory && featuredPost.category.name"
            variant="secondary"
            class="font-normal"
          >
            {{ recoverChars(featuredPost.category.name) }}
          </Badge>
          <span>{{ date(featuredPost.submitted) }}</span>
          <span>·</span>
          <span>{{ getReadingTime(featuredPost.content) }}분 읽기</span>
        </div>
        <NuxtLink :to="postUrl(featuredPost.uid)" class="group block">
          <h2
            class="mt-4 text-2xl font-semibold leading-snug tracking-[-0.035em] text-foreground transition-colors group-hover:text-muted-foreground sm:text-3xl"
          >
            {{ recoverChars(featuredPost.title) }}
          </h2>
        </NuxtLink>
        <p class="mt-3.5 line-clamp-3 text-sm leading-7 text-muted-foreground sm:text-[15px]">
          {{ excerpt(featuredPost.content) }}
        </p>
        <div class="mt-6 flex items-center justify-between gap-4">
          <NuxtLink
            :to="`/user/${featuredPost.writer.uid}`"
            class="inline-flex min-w-0 items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <Avatar class="size-6 border border-border/70">
              <AvatarImage
                :src="featuredPost.writer.profile"
                :alt="recoverChars(featuredPost.writer.name)"
              />
              <AvatarFallback class="text-[10px]">
                {{ recoverChars(featuredPost.writer.name).charAt(0) }}
              </AvatarFallback>
            </Avatar>
            <span class="truncate font-medium text-foreground">{{
              recoverChars(featuredPost.writer.name)
            }}</span>
          </NuxtLink>
          <div class="nubo-meta flex items-center gap-3">
            <ReactionSummary
              :state="{ reactions: featuredPost.reactions, myReaction: featuredPost.myReaction }"
            />
            <span class="inline-flex items-center gap-1">
              <MessageCircleIcon class="size-3.5" /> {{ num(featuredPost.comment) }}
            </span>
          </div>
        </div>
      </article>
    </section>

    <section v-if="remainingPosts.length" class="divide-y divide-border/70" aria-label="글 목록">
      <article
        v-for="post in remainingPosts"
        :key="post.uid"
        class="grid gap-5 py-7 sm:grid-cols-[minmax(0,1fr)_11.5rem] sm:items-center md:py-8"
      >
        <div class="min-w-0">
          <div class="nubo-meta flex flex-wrap items-center gap-2">
            <Badge
              v-if="config.useCategory && post.category.name"
              variant="secondary"
              class="font-normal"
            >
              {{ recoverChars(post.category.name) }}
            </Badge>
            <span>{{ date(post.submitted) }}</span>
            <span>·</span>
            <span>{{ getReadingTime(post.content) }}분 읽기</span>
          </div>
          <NuxtLink :to="postUrl(post.uid)" class="group block">
            <h2
              class="mt-2.5 text-lg font-semibold leading-snug tracking-[-0.025em] text-foreground transition-colors group-hover:text-muted-foreground sm:text-xl"
            >
              {{ recoverChars(post.title) }}
            </h2>
          </NuxtLink>
          <p class="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
            {{ excerpt(post.content) }}
          </p>
          <div class="mt-4 flex items-center justify-between gap-4">
            <NuxtLink
              :to="`/user/${post.writer.uid}`"
              class="inline-flex min-w-0 items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <Avatar class="size-5 border border-border/70">
                <AvatarImage :src="post.writer.profile" :alt="recoverChars(post.writer.name)" />
                <AvatarFallback class="text-[10px]">
                  {{ recoverChars(post.writer.name).charAt(0) }}
                </AvatarFallback>
              </Avatar>
              <span class="truncate">{{ recoverChars(post.writer.name) }}</span>
            </NuxtLink>
            <div class="nubo-meta flex items-center gap-3">
              <ReactionSummary :state="{ reactions: post.reactions, myReaction: post.myReaction }" />
              <span class="inline-flex items-center gap-1">
                <MessageCircleIcon class="size-3.5" /> {{ num(post.comment) }}
              </span>
            </div>
          </div>
        </div>

        <NuxtLink
          v-if="post.cover"
          :to="postUrl(post.uid)"
          class="group block overflow-hidden rounded-lg bg-media"
        >
          <img
            :src="getPreviewImage(post.cover)"
            :alt="recoverChars(post.title)"
            loading="lazy"
            class="aspect-16/10 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </NuxtLink>
      </article>
    </section>

    <div
      v-else-if="!featuredPost"
      class="mt-10 rounded-xl border border-dashed border-border/80 bg-surface/50 py-20 text-center"
    >
      <BookOpenIcon class="mx-auto size-7 text-muted-foreground/50" />
      <p class="mt-3 text-sm text-muted-foreground">아직 발행된 글이 없습니다.</p>
    </div>

    <footer
      class="mt-12 flex flex-col items-center justify-between gap-6 border-t border-border/70 pt-8 sm:flex-row"
    >
      <div class="flex items-center gap-2">
        <Button variant="outline" size="sm" class="h-8 gap-1" :disabled="page <= 1" as-child>
          <NuxtLink :to="setPagingUrl(Math.max(1, page - 1))">
            <ChevronLeftIcon class="size-4" /> 이전
          </NuxtLink>
        </Button>
        <span class="nubo-meta min-w-16 text-center">{{ page }} / {{ pageCount }}</span>
        <Button
          variant="outline"
          size="sm"
          class="h-8 gap-1"
          :disabled="page >= pageCount"
          as-child
        >
          <NuxtLink :to="setPagingUrl(Math.min(pageCount, page + 1))">
            다음 <ChevronRightIcon class="size-4" />
          </NuxtLink>
        </Button>
      </div>

      <form class="flex w-full max-w-md items-center gap-2" @submit.prevent="searchPost">
        <CommonVSelect
          v-model="option"
          :options="searchOptions"
          placeholder="검색 조건"
          class="w-28 shrink-0"
        />
        <Input
          v-model="keyword"
          type="search"
          aria-label="블로그 검색어"
          placeholder="제목·내용·작성자·태그 검색"
          class="h-9"
        />
        <Button type="submit" variant="outline" size="icon" class="size-9 shrink-0" aria-label="검색">
          <SearchIcon class="size-4" />
        </Button>
      </form>
    </footer>
  </section>
</template>

<script setup lang="ts">
import {
  BookOpenIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  LogInIcon,
  MegaphoneIcon,
  MessageCircleIcon,
  PenLineIcon,
  SearchIcon,
  SettingsIcon,
} from "lucide-vue-next"
import { useNuboListContext } from "~/providers/contexts/list"
import { SEARCH } from "~/types/board"

const route = useRoute()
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

const featuredPost = computed(() => (page.value === 1 ? posts.value[0] : undefined))
const remainingPosts = computed(() => (page.value === 1 ? posts.value.slice(1) : posts.value))
const postUrl = (uid: number) => `/board/${config.value.id}/${uid}?page=${route.params.page || 1}`
const excerpt = (html: string) => recoverChars(stripTags(html)).trim()

const searchOptions = [
  { label: "제목", value: SEARCH.TITLE },
  { label: "내용", value: SEARCH.CONTENT },
  { label: "작성자", value: SEARCH.WRITER },
  { label: "태그", value: SEARCH.TAG },
]
</script>
