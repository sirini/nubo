<template>
  <section class="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
    <div class="mb-6 flex items-center justify-between gap-3">
      <NuxtLink
        :to="listUrl"
        class="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon class="size-3.5" /> {{ recoverChars(config.name) }}
      </NuxtLink>
      <span class="nubo-meta">{{ t("board.readingTime", { min: readingTime }) }}</span>
    </div>

    <article>
      <header class="border-b border-border/70 pb-7">
        <div class="mb-3 flex flex-wrap items-center gap-2">
          <span class="nubo-kicker">Article</span>
          <Badge
            v-if="config.useCategory && view.post.category.name"
            variant="secondary"
            class="font-normal"
          >
            {{ recoverChars(view.post.category.name) }}
          </Badge>
          <Badge
            v-if="view.post.status === STATUS.SECRET"
            variant="outline"
            class="gap-1 font-normal"
          >
            <LockIcon class="size-3" /> {{ t("board.secret") }}
          </Badge>
        </div>

        <h1
          class="text-2xl font-semibold leading-tight tracking-[-0.035em] text-foreground sm:text-4xl"
        >
          {{ recoverChars(view.post.title) }}
        </h1>

        <div class="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <Avatar class="size-9 border border-border/70">
              <AvatarImage
                :src="view.post.writer.profile"
                :alt="recoverChars(view.post.writer.name)"
              />
              <AvatarFallback class="text-xs">
                {{ recoverChars(view.post.writer.name).charAt(0) }}
              </AvatarFallback>
            </Avatar>
            <div class="min-w-0">
              <NuxtLink
                :to="`/user/${view.post.writer.uid}`"
                class="text-sm font-medium text-foreground transition-colors hover:text-muted-foreground"
              >
                {{ recoverChars(view.post.writer.name) }}
              </NuxtLink>
              <UserMemo v-if="!config.anonymous" editable :user="view.post.writer" />
              <p class="nubo-meta tabular-nums">
                {{ dateFull(view.post.submitted) }}<PostEdited :submitted="view.post.submitted" :modified="view.post.modified" /> · {{ t("board.views") }} {{ num(view.post.hit) }} · {{ t("board.comments") }}
                {{ num(view.post.comment) }}
              </p>
            </div>
          </div>

          <ReactionPicker
            v-if="!config.anonymous"
            :state="{ reactions: view.post.reactions, myReaction: view.post.myReaction }"
            :disabled="!isLoggedIn"
            @select="setPostReaction"
          />
        </div>
      </header>

      <div v-if="view.images.length > 0" class="my-8 space-y-5">
        <figure v-for="(image, index) in view.images" :key="image.file.uid || index">
          <img
            :src="getPreviewImage(image.thumbnail.large)"
            :alt="t('board.imageAlt', { title: recoverChars(view.post.title), index: index + 1 })"
            :loading="index === 0 ? 'eager' : 'lazy'"
            class="mx-auto max-h-[75dvh] w-full rounded-xl bg-media object-contain"
          />
          <BoardImageDescription
            v-if="image.description"
            :description="image.description"
            :written="image.written"
            class="mt-2.5"
          />
        </figure>
      </div>

      <div class="py-7 sm:py-9">
        <PostFields />
        <MinimalBoardContent :content="view.post.content" />
        <PostPoll />

        <div v-if="view.tags.length" class="mt-10 flex flex-wrap gap-1.5 border-t border-border/60 pt-6">
          <Badge
            v-for="tag in view.tags"
            :key="tag.uid"
            variant="secondary"
            class="font-normal"
            as-child
          >
            <NuxtLink :to="`/board/${config.id}/search/tag/${encodeURIComponent(tag.name)}/1`">
              #{{ recoverChars(tag.name) }}
            </NuxtLink>
          </Badge>
        </div>
      </div>

      <section
        v-if="view.files.length > 0"
        class="rounded-xl border border-border/70 bg-surface/50 px-5 py-4 sm:px-6"
      >
        <p class="nubo-kicker mb-2.5">Attachments</p>
        <div class="flex flex-wrap gap-2">
          <Button
            v-for="file in view.files"
            :key="file.uid"
            variant="outline"
            size="sm"
            class="h-8 gap-1.5 bg-background text-xs"
            @click="downloadFile(file.uid)"
          >
            <PaperclipIcon class="size-3.5" /> {{ recoverChars(file.name) }} <DownloadCount :count="file.downloads" />
          </Button>
        </div>
      </section>
    </article>

    <section
      v-if="view.writerPosts.length"
      class="mt-8 rounded-xl border border-border/70 bg-surface/45 px-5 py-5 sm:px-6"
    >
      <h2 class="nubo-kicker mb-3">{{ t("folioSkin.moreBy", { name: recoverChars(view.post.writer.name) }) }}</h2>
      <div class="divide-y divide-border/60">
        <NuxtLink
          v-for="post in view.writerPosts.slice(0, 4)"
          :key="`${post.board.id}-${post.postUid}`"
          :to="`/board/${post.board.id}/${post.postUid}`"
          class="flex items-center justify-between gap-4 py-2.5 text-sm transition-colors hover:text-muted-foreground"
        >
          <span class="truncate font-medium text-foreground">{{ recoverChars(post.title) }}</span>
          <span class="nubo-meta shrink-0">{{ date(post.submitted) }}</span>
        </NuxtLink>
      </div>
    </section>

    <ItemLinks />

    <MinimalBoardComments
      id="comments"
      class="mt-8 scroll-mt-24 rounded-xl border border-border/80 bg-card px-5 py-6 sm:px-8"
    />

    <footer class="mt-8 flex flex-wrap items-center justify-between gap-3">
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
          <NuxtLink :to="`/board/${config.id}/write`">{{ t("board.writeArticle") }}</NuxtLink>
        </Button>
      </div>
    </footer>

    <NearbyPosts class="mt-10" />
  </section>
</template>

<script setup lang="ts">
import { ArrowLeftIcon, ListIcon, LockIcon, PaperclipIcon } from "lucide-vue-next"
import DownloadCount from "~/components/board/view/DownloadCount.vue"
import BoardImageDescription from "~/components/board/view/BoardImageDescription.vue"
import BoardPostDeleteButton from "~/components/board/view/BoardPostDeleteButton.vue"
import NearbyPosts from "~/components/board/view/NearbyPosts.vue"
import PostEdited from "~/components/board/view/PostEdited.vue"
import PostFields from "~/components/board/view/PostFields.vue"
import PostPoll from "~/components/board/view/PostPoll.vue"
import ItemLinks from "~/components/item/ItemLinks.vue"
import PostFollowUp from "~/components/board/view/PostFollowUp.vue"
import PostReportButton from "~/components/moderation/PostReportButton.vue"
import { useNuboViewContext } from "~/providers/contexts/view"
import { STATUS } from "~/types/board"
import MinimalBoardComments from "../nubo-minimal-board/components/MinimalBoardComments.vue"
import MinimalBoardContent from "../nubo-minimal-board/components/MinimalBoardContent.vue"

defineOptions({ name: "NuboMinimalNewsBoardView" })

const { t } = useI18n()

const { canEditPost, canWrite, config, downloadFile, isLoggedIn, listUrl, setPostReaction, view } = useNuboViewContext()

const readingTime = computed(() => {
  const plain = stripTags(view.value.post.content).replace(/\s+/g, " ").trim()
  if (!plain) return 1
  return Math.max(1, Math.ceil(plain.length / 450))
})
</script>
