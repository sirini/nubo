<template>
  <ScrollArea class="h-full">
    <div class="space-y-6 p-5 sm:p-6">
      <header class="border-b border-border/70 pb-5">
        <p
          v-if="config.useCategory && view.post.category.name"
          class="nubo-kicker mb-2"
        >
          {{ recoverChars(view.post.category.name) }}
        </p>
        <h1 class="text-xl font-semibold leading-snug tracking-[-0.03em] text-foreground">
          {{ recoverChars(view.post.title) }}
        </h1>
        <p class="nubo-meta mt-2.5">
          {{ dateFull(view.post.submitted) }}<PostEdited :submitted="view.post.submitted" :modified="view.post.modified" /> · {{ t("board.views") }} {{ num(view.post.hit) }}
        </p>
      </header>

      <div class="flex items-center gap-3">
        <Avatar class="size-9 border border-border/70">
          <AvatarImage
            :src="view.post.writer.profile"
            :alt="recoverChars(view.post.writer.name)"
          />
          <AvatarFallback class="text-xs">{{ recoverChars(view.post.writer.name).charAt(0) }}</AvatarFallback>
        </Avatar>
        <div class="min-w-0">
          <div class="flex items-center gap-1.5">
            <NuxtLink
              :to="`/user/${view.post.writer.uid}`"
              class="truncate text-sm font-medium text-foreground transition-colors hover:text-muted-foreground"
            >
              {{ recoverChars(view.post.writer.name) }}
            </NuxtLink>
            <UserMemo v-if="!config.anonymous" editable :user="view.post.writer" />
            <UserInlineBadges :badges="view.post.writer.badges" />
          </div>
          <p v-if="view.post.writer.signature" class="mt-0.5 truncate text-xs text-muted-foreground">
            {{ recoverChars(view.post.writer.signature) }}
          </p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <ReactionPicker
          v-if="!config.anonymous"
          :state="{ reactions: view.post.reactions, myReaction: view.post.myReaction }"
          :disabled="!isLoggedIn"
          @select="setPostReaction"
        />
        <Button
          variant="outline"
          size="sm"
          class="h-8 gap-1.5 text-xs"
          :disabled="!currentImage"
          @click="emit('openOriginal')"
        >
          <Maximize2Icon class="size-3.5" /> {{ t("gallery.viewOriginal") }}
        </Button>
      </div>

      <dl
        v-if="currentImage?.exif.make"
        class="grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-lg border border-border/70 bg-surface/70 px-4 py-3.5 font-mono text-xs tabular-nums"
      >
        <div class="col-span-2 truncate text-foreground">
          {{ currentImage.exif.make }} {{ currentImage.exif.model }}
        </div>
        <div class="text-muted-foreground">
          <span class="text-foreground/80">{{ currentImage.exif.focalLength || "?" }}</span>mm
        </div>
        <div class="text-muted-foreground">
          f/<span class="text-foreground/80">{{ (currentImage.exif.aperture || 0) / 100 }}</span>
        </div>
        <div class="text-muted-foreground">
          ISO <span class="text-foreground/80">{{ currentImage.exif.iso || 0 }}</span>
        </div>
      </dl>

      <BoardImageDescription :description="currentImage?.description ?? ''" :written="currentImage?.written" />

      <PostFields />
      <div v-if="view.post.content" class="nubo text-sm leading-7 text-foreground/90">
        <!-- eslint-disable-next-line vue/no-v-html -- 게시글 HTML은 provider에서 정제된 값을 사용합니다. -->
        <div v-html="sanitize(view.post.content)"></div>
      </div>

      <section v-if="view.tags.length" aria-labelledby="minimal-gallery-tags-title">
        <h2
          id="minimal-gallery-tags-title"
          class="nubo-kicker mb-2.5 flex items-center gap-1.5"
        >
          <HashIcon class="size-3" /> Tags
        </h2>
        <div class="flex flex-wrap gap-1.5">
          <Badge v-for="tag in view.tags" :key="tag.uid" variant="secondary" class="font-normal" as-child>
            <NuxtLink
              :to="`/board/${config.id}/search/tag/${encodeURIComponent(tag.name)}/1`"
              class="transition-colors hover:bg-accent hover:text-foreground"
            >
              #{{ recoverChars(tag.name) }}
            </NuxtLink>
          </Badge>
        </div>
      </section>

      <PostPoll />
      <ItemLinks />

      <MinimalGalleryComments />

      <footer class="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-5">
        <Button variant="outline" size="sm" class="h-8 gap-1.5 text-xs" as-child>
          <NuxtLink :to="listUrl">
            <ListIcon class="size-3.5" /> {{ t("board.listShort") }}
          </NuxtLink>
        </Button>
        <div class="flex flex-wrap items-center justify-end gap-1.5">
          <Button v-if="canEditPost" variant="outline" size="sm" class="h-8 text-xs" as-child>
            <NuxtLink :to="`/board/${config.id}/${view.post.uid}/edit`">{{ t("common.edit") }}</NuxtLink>
          </Button>
          <PostFollowUp />
          <PostReportButton />
          <BoardPostDeleteButton />
          <Button v-if="isLoggedIn && canWrite" size="sm" class="h-8 text-xs" as-child>
            <NuxtLink :to="`/board/${config.id}/write`">{{ t("board.uploadPhoto") }}</NuxtLink>
          </Button>
        </div>
      </footer>
    </div>
  </ScrollArea>
</template>

<script setup lang="ts">
import { HashIcon, ListIcon, Maximize2Icon } from "lucide-vue-next"
import BoardImageDescription from "~/components/board/view/BoardImageDescription.vue"
import BoardPostDeleteButton from "~/components/board/view/BoardPostDeleteButton.vue"
import PostEdited from "~/components/board/view/PostEdited.vue"
import PostFields from "~/components/board/view/PostFields.vue"
import PostPoll from "~/components/board/view/PostPoll.vue"
import ItemLinks from "~/components/item/ItemLinks.vue"
import PostFollowUp from "~/components/board/view/PostFollowUp.vue"
import PostReportButton from "~/components/moderation/PostReportButton.vue"
import { useNuboViewContext } from "~/providers/contexts/view"
import MinimalGalleryComments from "./MinimalGalleryComments.vue"

const { t } = useI18n()

const emit = defineEmits<{ openOriginal: [] }>()
const { canEditPost, canWrite, config, imgIdx, isLoggedIn, listUrl, setPostReaction, view } = useNuboViewContext()
const { sanitize } = useSanitize()
const currentImage = computed(() => view.value.images[imgIdx.value])
</script>
