<template>
  <section
    class="block-panel grid h-full min-w-0 grid-cols-1 overflow-hidden rounded-lg bg-card"
    :class="kind === 'gallery' ? 'grid-rows-[1fr]' : 'grid-rows-[auto_1fr]'"
    :style="colors"
    :aria-labelledby="headingId"
  >
    <!-- 사진첩: 이름표가 사진 벽의 한 칸을 차지한다 -->
    <ul v-if="kind === 'gallery'" class="grid auto-rows-[minmax(9rem,1fr)] grid-cols-2 gap-1 sm:grid-cols-4">
      <li
        class="flex flex-col justify-between gap-6 bg-(--b) p-5 text-(--b-on)"
        :class="photos.length === 0 ? 'col-span-full' : 'col-span-2 sm:p-6'"
      >
        <BlockPanelTitle :id="headingId" :config="section.config" />
        <NuxtLink :to="boardUrl" class="w-fit text-sm font-semibold underline underline-offset-4">
          {{ t("home.allPhotos") }}
        </NuxtLink>
      </li>
      <li
        v-for="(post, index) in photos"
        :key="post.uid"
        class="min-w-0"
        :class="photoSpan(index)"
      >
        <NuxtLink
          :to="`/board/${post.id}/${post.uid}`"
          class="group relative block size-full min-h-36 overflow-hidden focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-ring"
        >
          <img
            :src="getPreviewImage(post.cover)"
            :alt="recoverChars(post.title)"
            loading="lazy"
            class="absolute inset-0 size-full object-cover"
          />
          <span
            class="absolute inset-x-0 bottom-0 truncate bg-black/65 px-3 py-2 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
          >
            {{ recoverChars(post.title) }}
          </span>
        </NuxtLink>
      </li>
    </ul>

    <template v-else>
      <header
        class="flex items-end justify-between gap-4 bg-(--b) px-5 pb-4 pt-6 text-(--b-on) sm:px-6"
      >
        <BlockPanelTitle :id="headingId" :config="section.config" />
        <NuxtLink :to="boardUrl" class="shrink-0 text-sm font-semibold underline underline-offset-4">
          {{ t("home.viewAll") }}
        </NuxtLink>
      </header>

      <p v-if="!section.items.length" class="px-6 py-14 text-center text-sm text-muted-foreground">
        {{ kind === "trade" ? t("blockSkin.noTrades") : t("home.noPostsYet") }}
      </p>

      <!-- 블로그: 표지 한 장과 이어지는 글 -->
      <div v-else-if="kind === 'blog'" class="flex flex-col">
        <NuxtLink
          v-if="lead"
          :to="`/board/${lead.id}/${lead.uid}`"
          class="group block focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-ring"
        >
          <img
            v-if="lead.cover"
            :src="getPreviewImage(lead.cover)"
            :alt="recoverChars(lead.title)"
            loading="lazy"
            class="aspect-2/1 w-full bg-media object-cover"
          />
          <div class="px-5 pt-5 sm:px-6">
            <h3 class="text-xl font-bold leading-snug tracking-[-0.02em] group-hover:underline sm:text-2xl">
              {{ recoverChars(lead.title) }}
            </h3>
            <p class="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
              {{ plain(lead.content) }}
            </p>
          </div>
        </NuxtLink>
        <ul class="mt-4 px-5 pb-3 sm:px-6">
          <li v-for="post in section.items.slice(1, 4)" :key="post.uid" class="border-t border-border">
            <NuxtLink
              :to="`/board/${post.id}/${post.uid}`"
              class="flex items-baseline justify-between gap-4 py-3 hover:underline"
            >
              <span class="truncate text-[15px] font-medium">{{ recoverChars(post.title) }}</span>
              <time class="nubo-meta shrink-0">{{ date(post.submitted) }}</time>
            </NuxtLink>
          </li>
        </ul>
      </div>

      <!-- 장터: 가격이 먼저 보이는 물건 목록 -->
      <ul
        v-else-if="kind === 'trade'"
        class="grid content-start gap-2 p-3"
        :class="section.items.length > 2 ? 'grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-1'"
      >
        <li v-for="post in section.items.slice(0, 4)" :key="post.uid">
          <NuxtLink
            :to="`/board/${post.id}/${post.uid}`"
            class="group block rounded-md p-2 hover:bg-accent/60"
          >
            <span class="block overflow-hidden rounded bg-media" :class="section.items.length > 2 ? 'aspect-4/3' : 'aspect-16/9'">
              <img
                v-if="post.cover || firstImage(post.content)"
                :src="getPreviewImage(post.cover || firstImage(post.content))"
                alt=""
                loading="lazy"
                class="size-full object-cover"
              />
            </span>
            <span class="mt-3 block min-w-0">
              <span v-if="trades?.[post.uid]" class="flex flex-wrap items-center gap-2">
                <strong class="text-xl font-bold tabular-nums tracking-[-0.02em]">{{
                  price(trades[post.uid]!)
                }}</strong>
                <span
                  class="rounded px-1.5 py-0.5 text-xs font-semibold"
                  :class="
                    trades[post.uid]!.status === TRADE_STATUS.AVAILABLE
                      ? 'bg-(--b) text-(--b-on)'
                      : 'bg-secondary text-muted-foreground'
                  "
                  >{{ status(trades[post.uid]!) }}</span
                >
              </span>
              <span class="mt-0.5 block truncate text-sm">{{ recoverChars(post.title) }}</span>
            </span>
          </NuxtLink>
        </li>
      </ul>

      <!-- 일반 게시판: 사람과 대화 -->
      <ul v-else class="px-2 py-2 sm:px-3">
        <li v-for="post in section.items.slice(0, 7)" :key="post.uid">
          <NuxtLink
            :to="`/board/${post.id}/${post.uid}`"
            class="group flex items-center gap-3.5 rounded-md px-3 py-2.5 hover:bg-accent/60"
          >
            <Avatar class="size-9 shrink-0">
              <AvatarImage :src="post.writer.profile" alt="" />
              <AvatarFallback class="text-xs">{{ recoverChars(post.writer.name).charAt(0) }}</AvatarFallback>
            </Avatar>
            <span class="min-w-0 flex-1">
              <span class="block truncate text-[15px] font-semibold tracking-[-0.01em]">
                {{ recoverChars(post.title) }}
              </span>
              <span class="nubo-meta mt-0.5 flex gap-2">
                <span class="truncate">{{ recoverChars(post.writer.name) }}</span>
                <time class="shrink-0">{{ date(post.submitted) }}</time>
              </span>
            </span>
            <BlockCommentCount :count="post.comment" />
          </NuxtLink>
        </li>
      </ul>
    </template>
  </section>
</template>

<script setup lang="ts">
import { BOARD } from "~/types/board"
import type { HomePostResult } from "~/types/home"
import { TRADE_PRICE, TRADE_STATUS, type TradeInfo } from "~/types/trade"
import BlockCommentCount from "./BlockCommentCount.vue"
import BlockPanelTitle from "./BlockPanelTitle.vue"

const props = defineProps<{ section: HomePostResult; trades?: Record<number, TradeInfo> }>()
const { t } = useI18n()

const kind = computed(() => {
  const type = props.section.config.type
  if (type === BOARD.GALLERY) return "gallery"
  if (type === BOARD.BLOG) return "blog"
  if (type === BOARD.TRADE) return "trade"
  return "talk"
})
const boardUrl = computed(() => `/board/${props.section.config.id}/page/1`)
const headingId = computed(() => `block-panel-${props.section.config.id}`)
const colors = computed(() => {
  const id = props.section.config.id
  return {
    "--b": `var(--board-${id}, var(--primary))`,
    "--b-on": `var(--board-${id}-on, var(--primary-foreground))`,
  }
})

const lead = computed(() => props.section.items[0])
// 이름표(2칸)와 합쳐 줄이 꽉 차는 장수만 고른다.
const photos = computed(() => {
  const available = props.section.items.filter((post) => post.cover)
  const count = [6, 3, 2, 1].find((size) => available.length >= size) ?? 0
  return available.slice(0, count)
})
const photoSpan = (index: number) => {
  const count = photos.value.length
  if (count === 1) return "col-span-2"
  if (count === 2) return ""
  if (count === 3) return index === 0 ? "col-span-2" : index === 1 ? "sm:col-span-2" : "sm:col-span-2"
  return index === 0 ? "col-span-2 sm:row-span-2" : index === 5 ? "col-span-2" : ""
}

const plain = (html: string) => recoverChars(stripTags(html)).trim()
const firstImage = (html: string) => html.match(/<img[^>]+src=["']([^"']+)/i)?.[1] || ""
const price = (trade: TradeInfo) =>
  trade.priceType === TRADE_PRICE.FREE
    ? t("blockSkin.tradeFree")
    : t("blockSkin.tradePrice", { price: trade.price.toLocaleString("ko-KR") })
const status = (trade: TradeInfo) =>
  [
    t("blockSkin.tradeStatus0"),
    t("blockSkin.tradeStatus1"),
    t("blockSkin.tradeStatus2"),
    t("blockSkin.tradeStatus3"),
  ][trade.status] || ""
</script>
