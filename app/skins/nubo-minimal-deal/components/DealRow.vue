<template>
  <NuxtLink
    :to="to"
    class="group flex gap-4 p-4 transition-colors hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
  >
    <span class="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/70 bg-surface sm:size-24">
      <img
        v-if="cover"
        :src="cover"
        alt=""
        loading="lazy"
        referrerpolicy="no-referrer"
        class="size-full object-contain"
        :class="post.deal?.ended ? 'opacity-45' : ''"
      />
      <TagIcon v-else class="size-6 text-muted-foreground/50" />
    </span>
    <span class="min-w-0 flex-1 space-y-1.5">
      <span class="block text-xs text-muted-foreground">
        <span v-if="post.deal?.ended" class="mr-1.5 rounded bg-foreground/10 px-1.5 py-0.5 font-medium text-foreground">{{ t("deal.ended") }}</span>
        <span v-if="shop">{{ shop }}</span>
        <span v-if="config.useCategory && post.category.name"> · {{ recoverChars(post.category.name) }}</span>
      </span>
      <span class="line-clamp-2 break-keep text-sm font-medium leading-6 group-hover:underline sm:text-base" :class="post.deal?.ended ? 'text-muted-foreground' : 'text-foreground'">
        <LockIcon v-if="post.status === STATUS.SECRET" class="mr-1 inline size-3.5" />{{ recoverChars(post.title) }}
        <PostMarks only-new :post="post" class="align-middle" />
      </span>
      <DealPrice v-if="post.deal" :deal="post.deal" />
      <span class="nubo-meta block">
        {{ recoverChars(post.writer.name) }} <UserMemo :user="post.writer" /> · {{ date(post.submitted) }} · {{ t("board.comments") }} {{ num(post.comment) }}
        <template v-if="post.like > 0"> · {{ t("board.colRecommend") }} {{ num(post.like) }}</template>
        <template v-if="post.deal?.affiliate"> · {{ t("deal.affiliateShort") }}</template>
      </span>
    </span>
  </NuxtLink>
</template>

<script setup lang="ts">
import { LockIcon, TagIcon } from "lucide-vue-next"
import PostMarks from "~/components/board/list/PostMarks.vue"
import DealPrice from "~/components/deal/DealPrice.vue"
import { useNuboListContext } from "~/providers/contexts/list"
import { STATUS, type BoardListItem } from "~/types/board"
import { linkHost } from "~/utils/deal"

const props = defineProps<{ post: BoardListItem; to: string }>()
const { t } = useI18n()
const { config } = useNuboListContext()
const cover = computed(() => props.post.deal?.previewImage || props.post.cover || "")
const shop = computed(() =>
  props.post.deal ? recoverChars(props.post.deal.shop) || linkHost(props.post.deal.url) : "",
)
</script>
