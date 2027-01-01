<template>
  <ScrollArea class="h-full">
    <div class="space-y-6 py-2 lg:px-1 lg:py-8">
      <!-- 작품 설명표 -->
      <div
        class="bg-(--placard,var(--card)) p-6 text-(--placard-foreground,var(--card-foreground)) shadow-[0_1px_2px_rgb(0_0_0/0.3)]"
      >
        <h1
          class="text-2xl font-medium leading-snug tracking-[-0.02em]"
          style="font-family: var(--font-display, inherit)"
        >
          {{ recoverChars(view.post.title) }}
        </h1>
        <div class="mt-3 flex items-center gap-2.5">
          <Avatar class="size-8">
            <AvatarImage :src="view.post.writer.profile" alt="" />
            <AvatarFallback class="text-xs">{{ recoverChars(view.post.writer.name).charAt(0) }}</AvatarFallback>
          </Avatar>
          <NuxtLink :to="`/user/${view.post.writer.uid}`" class="truncate font-semibold hover:underline">
            {{ recoverChars(view.post.writer.name) }}
          </NuxtLink>
          <UserMemo v-if="!config.anonymous" editable :user="view.post.writer" />
          <UserInlineBadges :badges="view.post.writer.badges" />
        </div>
        <dl
          class="mt-5 space-y-1 text-sm tabular-nums text-(--placard-muted,var(--muted-foreground))"
        >
          <div v-if="camera">
            <dt class="sr-only">{{ t("exhibitSkin.camera") }}</dt>
            <dd>{{ camera }}</dd>
          </div>
          <div v-if="shooting.length">
            <dt class="sr-only">{{ t("exhibitSkin.shooting") }}</dt>
            <dd class="flex flex-wrap gap-x-3">
              <span v-for="value in shooting" :key="value">{{ value }}</span>
            </dd>
          </div>
          <div class="flex flex-wrap gap-x-3">
            <dt class="sr-only">{{ t("board.colDate") }}</dt>
            <dd>{{ dateFull(view.post.submitted) }}<PostEdited :submitted="view.post.submitted" :modified="view.post.modified" /></dd>
            <dd>{{ t("board.views") }} {{ num(view.post.hit) }}</dd>
            <dd v-if="config.useCategory && view.post.category.name">
              {{ recoverChars(view.post.category.name) }}
            </dd>
          </div>
        </dl>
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
          class="bg-transparent"
          :disabled="!currentImage"
          @click="emit('openOriginal')"
        >
          <Maximize2Icon class="size-3.5" /> {{ t("gallery.viewOriginal") }}
        </Button>
      </div>

      <BoardImageDescription :description="currentImage?.description ?? ''" :written="currentImage?.written" />

      <PostFields />
      <div v-if="view.post.content" class="nubo text-base leading-8">
        <!-- eslint-disable-next-line vue/no-v-html -- 게시글 HTML은 provider에서 정제된 값을 사용합니다. -->
        <div v-html="sanitize(view.post.content)"></div>
      </div>

      <section v-if="view.tags.length" aria-labelledby="exhibit-gallery-tags-title">
        <h2
          id="exhibit-gallery-tags-title"
          class="nubo-kicker mb-2.5 flex items-center gap-1.5"
        >
          {{ t("board.tags") }}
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

      <ExhibitGalleryComments />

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
import { ListIcon, Maximize2Icon } from "lucide-vue-next"
import BoardImageDescription from "~/components/board/view/BoardImageDescription.vue"
import BoardPostDeleteButton from "~/components/board/view/BoardPostDeleteButton.vue"
import PostEdited from "~/components/board/view/PostEdited.vue"
import PostFields from "~/components/board/view/PostFields.vue"
import PostPoll from "~/components/board/view/PostPoll.vue"
import ItemLinks from "~/components/item/ItemLinks.vue"
import PostFollowUp from "~/components/board/view/PostFollowUp.vue"
import PostReportButton from "~/components/moderation/PostReportButton.vue"
import { useNuboViewContext } from "~/providers/contexts/view"
import ExhibitGalleryComments from "./ExhibitGalleryComments.vue"

const { t } = useI18n()

const emit = defineEmits<{ openOriginal: [] }>()
const { canEditPost, canWrite, config, imgIdx, isLoggedIn, listUrl, setPostReaction, view } = useNuboViewContext()
const { sanitize } = useSanitize()
const currentImage = computed(() => view.value.images[imgIdx.value])
const camera = computed(() => formatCamera(currentImage.value?.exif))
const shooting = computed(() => formatShooting(currentImage.value?.exif))
</script>
