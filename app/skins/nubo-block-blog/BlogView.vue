<template>
  <article class="min-h-screen bg-card">
    <ClientOnly>
      <Teleport to="body">
        <div
          id="block-blog-progress"
          class="pointer-events-none fixed inset-x-0 top-0 z-[110] h-1 origin-left bg-foreground"
          aria-hidden="true"
        ></div>
      </Teleport>
    </ClientOnly>

    <header class="bg-(--board,var(--primary)) text-(--board-on,var(--primary-foreground))">
      <div class="mx-auto max-w-5xl px-5 pt-8 sm:px-6 sm:pt-12" :class="coverImage ? 'pb-32 sm:pb-48' : 'pb-10 sm:pb-14'">
        <NuxtLink
          :to="listUrl"
          class="inline-flex items-center gap-2 hover:underline"
        >
          <ArrowLeftIcon class="size-4" aria-hidden="true" />
          <span class="text-lg leading-none" style="font-family: var(--font-display, inherit); font-weight: 600">{{
            recoverChars(config.name)
          }}</span>
        </NuxtLink>

        <h1 class="mt-8 max-w-[18em] text-3xl font-bold leading-[1.22] tracking-[-0.035em] sm:mt-12 sm:text-5xl lg:text-6xl">
          {{ recoverChars(view.post.title) }}
        </h1>

        <p v-if="view.post.summary" class="mt-5 max-w-[40em] text-base leading-7 sm:text-lg sm:leading-8">{{ recoverChars(view.post.summary) }}</p>

        <div class="mt-8 flex items-center gap-3">
          <Avatar class="size-10">
            <AvatarImage :src="view.post.writer.profile" alt="" />
            <AvatarFallback class="text-xs text-foreground">
              {{ recoverChars(view.post.writer.name).charAt(0) }}
            </AvatarFallback>
          </Avatar>
          <div class="text-sm">
            <NuxtLink :to="`/user/${view.post.writer.uid}`" class="font-bold hover:underline">
              {{ recoverChars(view.post.writer.name) }}
            </NuxtLink>
            <UserMemo v-if="!config.anonymous" editable :user="view.post.writer" />
            <p class="mt-0.5 flex flex-wrap gap-x-3 tabular-nums">
              <time>{{ date(view.post.submitted) }}<PostEdited :submitted="view.post.submitted" :modified="view.post.modified" /></time>
              <span>{{ t("board.readingTime", { min: getReadingTime(view.post.content) }) }}</span>
              <span>{{ t("board.views") }} {{ num(view.post.hit) }}</span>
              <span v-if="config.useCategory && view.post.category.name">{{
                recoverChars(view.post.category.name)
              }}</span>
            </p>
          </div>
        </div>
      </div>
    </header>

    <figure v-if="coverImage" class="mx-auto -mt-24 max-w-5xl px-3 sm:-mt-36 sm:px-6">
      <img
        :src="getPreviewImage(coverImage)"
        :alt="recoverChars(view.post.title)"
        class="max-h-[78dvh] w-full rounded-lg bg-media object-cover"
      />
    </figure>

    <div
      class="mx-auto grid max-w-6xl gap-10 px-5 py-10 sm:px-6 lg:grid-cols-[7rem_minmax(0,44rem)_minmax(10rem,1fr)] lg:py-14"
    >
      <aside class="hidden lg:block">
        <div class="sticky top-24 flex flex-col items-start gap-2">
          <ReactionPicker
            v-if="!config.anonymous"
            :state="{ reactions: view.post.reactions, myReaction: view.post.myReaction }"
            :disabled="!isLoggedIn"
            @select="setPostReaction"
          />
          <a
            href="#comments"
            class="nubo-meta inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 transition-colors hover:bg-accent hover:text-foreground"
          >
            <MessageCircleIcon class="size-3.5" /> {{ num(view.post.comment) }}
          </a>
        </div>
      </aside>

      <main class="min-w-0">
        <PostFields />
        <BlockBlogContent :content="view.post.content" />
        <PostPoll />

        <ReactionPicker
          v-if="!config.anonymous"
          class="mt-10 lg:hidden"
          :state="{ reactions: view.post.reactions, myReaction: view.post.myReaction }"
          :disabled="!isLoggedIn"
          @select="setPostReaction"
        />

        <div v-if="view.tags.length" class="mt-10 flex flex-wrap gap-1.5">
          <Badge v-for="tag in view.tags" :key="tag.uid" variant="secondary" class="font-normal" as-child>
            <NuxtLink :to="`/board/${config.id}/search/tag/${encodeURIComponent(tag.name)}/1`">
              #{{ recoverChars(tag.name) }}
            </NuxtLink>
          </Badge>
        </div>

        <section class="mt-10 rounded-lg bg-surface-subtle p-5 sm:p-6">
          <div class="flex items-center gap-3.5">
            <Avatar class="size-11 border border-border/70">
              <AvatarImage
                :src="view.post.writer.profile"
                :alt="recoverChars(view.post.writer.name)"
              />
              <AvatarFallback class="text-xs">
                {{ recoverChars(view.post.writer.name).slice(0, 2) }}
              </AvatarFallback>
            </Avatar>
            <div class="min-w-0">
              <NuxtLink
                :to="`/user/${view.post.writer.uid}`"
                class="mt-0.5 block truncate text-sm font-semibold text-foreground transition-colors hover:text-muted-foreground"
              >
                {{ recoverChars(view.post.writer.name) }}
              </NuxtLink>
            </div>
          </div>
          <p v-if="view.post.writer.signature" class="mt-4 text-sm leading-6 text-muted-foreground">
            {{ recoverChars(view.post.writer.signature) }}
          </p>
        </section>

        <section v-if="view.files.length" class="mt-8 border-t border-border/70 pt-6">
          <h2 class="nubo-kicker mb-3">{{ t("board.attachments") }}</h2>
          <div class="flex flex-wrap gap-2">
            <Button
              v-for="file in view.files"
              :key="file.uid"
              variant="outline"
              size="sm"
              class="h-8 gap-1.5 text-xs"
              @click="downloadFile(file.uid)"
            >
              <PaperclipIcon class="size-3.5" /> {{ recoverChars(file.name) }} <DownloadCount :count="file.downloads" />
            </Button>
          </div>
        </section>
      </main>

      <BlockBlogToc />
    </div>

    <section
      v-if="view.writerPosts.length"
      class="mx-auto max-w-3xl border-t border-border/70 px-4 py-10 sm:px-6"
    >
      <h2 class="nubo-section-title">{{ t("board.authorOtherPosts") }}</h2>
      <div class="mt-4 divide-y divide-border/70">
        <NuxtLink
          v-for="post in view.writerPosts.slice(0, 3)"
          :key="`${post.board.id}-${post.postUid}`"
          :to="`/board/${post.board.id}/${post.postUid}`"
          class="flex items-center justify-between gap-4 py-3.5 text-sm transition-colors hover:text-muted-foreground"
        >
          <span class="line-clamp-1 font-medium text-foreground">{{ recoverChars(post.title) }}</span>
          <span class="nubo-meta shrink-0">{{ date(post.submitted) }}</span>
        </NuxtLink>
      </div>
    </section>

    <SimilarPosts class="mx-auto max-w-3xl border-t border-border/70 px-4 py-10 sm:px-6" />

    <ItemLinks class="mx-auto max-w-3xl px-4 sm:px-6" />

    <BlockBlogComments id="comments" class="scroll-mt-24" />

    <footer
      class="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 border-t border-border/70 px-4 py-8 sm:px-6"
    >
      <Button variant="outline" size="sm" class="h-8 gap-1.5 text-xs" as-child>
        <NuxtLink :to="listUrl">
          <ListIcon class="size-3.5" /> {{ t("board.listView") }}
        </NuxtLink>
      </Button>
      <div class="flex flex-wrap items-center gap-2">
        <Button v-if="canEditPost" variant="outline" size="sm" class="h-8 text-xs" as-child>
          <NuxtLink :to="`/board/${config.id}/${view.post.uid}/edit`">{{ t("common.edit") }}</NuxtLink>
        </Button>
        <PostFollowUp />
        <PostReportButton />
        <BoardPostDeleteButton />
        <Button v-if="isLoggedIn && canWrite" size="sm" class="h-8 text-xs" as-child>
          <NuxtLink :to="`/board/${config.id}/write`">{{ t("board.writePost") }}</NuxtLink>
        </Button>
      </div>
    </footer>

    <NearbyPosts class="mx-auto mt-10 max-w-3xl px-4 pb-10 sm:px-6" />
  </article>
</template>

<script setup lang="ts">
import { ArrowLeftIcon, ListIcon, MessageCircleIcon, PaperclipIcon } from "lucide-vue-next"
import DownloadCount from "~/components/board/view/DownloadCount.vue"
import BoardPostDeleteButton from "~/components/board/view/BoardPostDeleteButton.vue"
import NearbyPosts from "~/components/board/view/NearbyPosts.vue"
import PostEdited from "~/components/board/view/PostEdited.vue"
import PostFields from "~/components/board/view/PostFields.vue"
import SimilarPosts from "~/components/board/view/SimilarPosts.vue"
import PostPoll from "~/components/board/view/PostPoll.vue"
import ItemLinks from "~/components/item/ItemLinks.vue"
import PostFollowUp from "~/components/board/view/PostFollowUp.vue"
import PostReportButton from "~/components/moderation/PostReportButton.vue"
import { useNuboViewContext } from "~/providers/contexts/view"
import { leadCover } from "~/utils/postMeta"
import BlockBlogComments from "./components/BlockBlogComments.vue"
import BlockBlogContent from "./components/BlockBlogContent.vue"
import BlockBlogToc from "./components/BlockBlogToc.vue"

const { t } = useI18n()
const { canEditPost, canWrite, config, downloadFile, isLoggedIn, listUrl, setPostReaction, view } = useNuboViewContext()
const coverImage = computed(
  () => view.value.images[0]?.thumbnail.large || leadCover(view.value.post.content, view.value.post.cover) || "",
)

let controller: AbortController | undefined
const updateProgress = () => {
  const bar = document.getElementById("block-blog-progress")
  if (!bar) return
  const total = document.documentElement.scrollHeight - window.innerHeight
  const ratio = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0
  bar.style.transform = `scaleX(${ratio})`
}

onMounted(() => {
  controller = new AbortController()
  window.addEventListener("scroll", updateProgress, { passive: true, signal: controller.signal })
  updateProgress()
})

onBeforeUnmount(() => controller?.abort())
</script>
