<template>
  <ScrollArea class="h-full">
    <div class="space-y-7 py-2 lg:px-1 lg:py-8">
      <!-- 사진집의 캡션 면. 벽 위에 바로 적는다. -->
      <header>
        <h1 class="folio-serif text-balance break-keep text-[1.75rem] leading-snug">{{ recoverChars(view.post.title) }}</h1>
        <div class="mt-3 flex items-center gap-2.5">
          <Avatar class="size-8">
            <AvatarImage :src="view.post.writer.profile" alt="" />
            <AvatarFallback class="text-xs">{{ recoverChars(view.post.writer.name).charAt(0) }}</AvatarFallback>
          </Avatar>
          <NuxtLink :to="`/user/${view.post.writer.uid}`" class="truncate font-semibold hover:underline hover:underline-offset-4">
            {{ recoverChars(view.post.writer.name) }}
          </NuxtLink>
          <UserMemo v-if="!config.anonymous" editable :user="view.post.writer" />
          <UserInlineBadges :badges="view.post.writer.badges" />
        </div>
      </header>

      <section v-if="camera || currentImage?.exif" :aria-label="t('exhibitSkin.shooting')">
        <p v-if="camera" class="folio-engrave mb-3 font-medium">{{ camera }}</p>
        <GalleryExposureScales :exif="currentImage?.exif" />
        <GalleryPhotoHistogram v-if="previewSrc" class="mt-5" :src="previewSrc" />
      </section>

      <dl class="folio-engrave flex flex-wrap gap-x-4 gap-y-1 border-y border-border py-2.5 text-sm text-muted-foreground">
        <div class="flex gap-1.5">
          <dt class="sr-only">{{ t("board.colDate") }}</dt>
          <dd>{{ dateFull(view.post.submitted) }}<PostEdited :submitted="view.post.submitted" :modified="view.post.modified" /></dd>
        </div>
        <div class="flex gap-1.5">
          <dt>{{ t("board.views") }}</dt>
          <dd>{{ num(view.post.hit) }}</dd>
        </div>
        <div v-if="config.useCategory && view.post.category.name">
          <dd>{{ recoverChars(view.post.category.name) }}</dd>
        </div>
      </dl>

      <div class="flex flex-wrap items-center gap-2">
        <ReactionPicker
          v-if="!config.anonymous"
          :state="{ reactions: view.post.reactions, myReaction: view.post.myReaction }"
          :disabled="!isLoggedIn"
          @select="setPostReaction"
        />
        <Button variant="outline" size="sm" class="bg-transparent" :disabled="!currentImage" @click="emit('openOriginal')">
          <Maximize2Icon class="size-3.5" /> {{ t("gallery.viewOriginal") }}
        </Button>
      </div>

      <BoardImageDescription :description="currentImage?.description ?? ''" :written="currentImage?.written" />

      <PostFields />
      <div v-if="view.post.content" class="nubo text-base leading-8">
        <!-- eslint-disable-next-line vue/no-v-html -- 게시글 HTML은 provider에서 정제된 값을 사용합니다. -->
        <div v-html="sanitize(view.post.content)"></div>
      </div>

      <section v-if="view.tags.length" aria-labelledby="folio-gallery-tags-title">
        <h2 id="folio-gallery-tags-title" class="nubo-kicker mb-2.5">{{ t("board.tags") }}</h2>
        <div class="flex flex-wrap gap-1.5">
          <Badge v-for="tag in view.tags" :key="tag.uid" variant="secondary" class="font-normal" as-child>
            <NuxtLink :to="`/board/${config.id}/search/tag/${encodeURIComponent(tag.name)}/1`" class="hover:bg-accent hover:text-foreground">
              #{{ recoverChars(tag.name) }}
            </NuxtLink>
          </Badge>
        </div>
      </section>

      <PostPoll />
      <ItemLinks />

      <section v-if="others.length" aria-labelledby="folio-gallery-more-title">
        <h2 id="folio-gallery-more-title" class="nubo-kicker mb-1.5">{{ t("folioSkin.moreBy", { name: recoverChars(view.post.writer.name) }) }}</h2>
        <ul class="border-t border-border">
          <li v-for="post in others" :key="post.postUid" class="border-b border-border">
            <NuxtLink :to="`/board/${post.board.id}/${post.postUid}`" class="flex items-baseline justify-between gap-4 py-2 hover:underline hover:underline-offset-4">
              <span class="truncate">{{ recoverChars(post.title) }}</span>
              <time class="folio-engrave shrink-0 text-sm text-muted-foreground">{{ date(post.submitted) }}</time>
            </NuxtLink>
          </li>
        </ul>
      </section>

      <FolioGalleryComments />

      <footer class="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-5">
        <Button variant="outline" size="sm" class="h-8 gap-1.5 bg-transparent text-xs" as-child>
          <NuxtLink :to="listUrl"><ListIcon class="size-3.5" /> {{ t("board.listShort") }}</NuxtLink>
        </Button>
        <div class="flex flex-wrap items-center justify-end gap-1.5">
          <Button v-if="canEditPost" variant="outline" size="sm" class="h-8 bg-transparent text-xs" as-child>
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
import { ListIcon, Maximize2Icon } from "lucide-vue-next"
import BoardImageDescription from "~/components/board/view/BoardImageDescription.vue"
import BoardPostDeleteButton from "~/components/board/view/BoardPostDeleteButton.vue"
import PostFollowUp from "~/components/board/view/PostFollowUp.vue"
import GalleryExposureScales from "~/components/gallery/ExposureScales.vue"
import GalleryPhotoHistogram from "~/components/gallery/PhotoHistogram.vue"
import PostEdited from "~/components/board/view/PostEdited.vue"
import PostFields from "~/components/board/view/PostFields.vue"
import PostPoll from "~/components/board/view/PostPoll.vue"
import ItemLinks from "~/components/item/ItemLinks.vue"
import PostReportButton from "~/components/moderation/PostReportButton.vue"
import { useNuboViewContext } from "~/providers/contexts/view"
import FolioGalleryComments from "./FolioGalleryComments.vue"

const { t } = useI18n()

const emit = defineEmits<{ openOriginal: [] }>()
const { canEditPost, canWrite, config, imgIdx, isLoggedIn, listUrl, setPostReaction, view } = useNuboViewContext()
const { sanitize } = useSanitize()
const currentImage = computed(() => view.value.images[imgIdx.value])
const camera = computed(() => formatCamera(currentImage.value?.exif))
const previewSrc = computed(() => (currentImage.value ? getPreviewImage(currentImage.value.thumbnail.small || currentImage.value.thumbnail.large) : ""))
const others = computed(() => view.value.writerPosts.filter((post) => post.postUid !== view.value.post.uid).slice(0, 4))
</script>
