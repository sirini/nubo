<template>
  <section class="mx-auto max-w-3xl px-4 py-10 sm:px-6">
    <header class="mb-8 border-b border-border/70 pb-6">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <h1 class="nubo-page-title">{{ heading }}</h1>
        <DraftBox v-if="mode === 'write'" />
      </div>
      <p class="mt-2 text-sm text-muted-foreground">{{ recoverChars(config.name) }}</p>
    </header>

    <form class="space-y-7" @submit.prevent="submit">
      <!-- 제목보다 먼저 채우면 좋은 항목 (예: 구매 링크) -->
      <slot name="lead"></slot>

      <div class="grid gap-4 sm:grid-cols-2">
        <div v-if="config.useCategory" class="space-y-2">
          <Label class="text-xs font-medium text-muted-foreground">{{ t("board.category") }}</Label>
          <CommonVSelect v-model="categoryUid" :options="categoryOptions" :placeholder="t('board.selectCategory')" />
        </div>
        <PostOptions />
      </div>

      <div class="space-y-2">
        <Label for="post-editor-title" class="text-xs font-medium text-muted-foreground">
          {{ t("board.titleLabel") }}
        </Label>
        <Input
          id="post-editor-title"
          v-model="title"
          class="h-11 text-base"
          maxlength="200"
          :placeholder="t('board.titlePlaceholder')"
          required
        />
      </div>

      <!-- 게시판 종류마다 필요한 항목 (예: 거래 정보) -->
      <slot></slot>

      <div class="space-y-2">
        <Label class="text-xs font-medium text-muted-foreground">{{ t("board.contentLabel") }}</Label>
        <NuboTiptapEditor v-model="content" :config="config" />
      </div>

      <PostAttachments :mode="mode" />
      <PostTags />

      <PostExtrasEditor />
      <ItemPicker />

      <footer class="flex items-center justify-between border-t border-border/70 pt-6">
        <Button type="button" variant="ghost" @click="cancel">{{ t("common.cancel") }}</Button>
        <Button type="submit" class="min-w-28" :disabled="isWriting">
          <LoaderCircleIcon v-if="isWriting" class="size-4 animate-spin" />
          {{ mode === "write" ? t("board.publish") : t("board.update") }}
        </Button>
      </footer>
    </form>
  </section>
</template>

<script setup lang="ts">
import { LoaderCircleIcon } from "lucide-vue-next"
import DraftBox from "~/components/editor/DraftBox.vue"
import NuboTiptapEditor from "~/components/editor/NuboTiptapEditor.vue"
import PostAttachments from "~/components/editor/PostAttachments.vue"
import PostExtrasEditor from "~/components/editor/PostExtrasEditor.vue"
import PostOptions from "~/components/editor/PostOptions.vue"
import PostTags from "~/components/editor/PostTags.vue"
import ItemPicker from "~/components/item/ItemPicker.vue"
import { useNuboEditorContext } from "~/providers/contexts/editor"
import { useNuboWriteContext } from "~/providers/contexts/write"

const props = defineProps<{ mode: "write" | "modify"; heading: string }>()
const { t } = useI18n()
const { config, content } = useNuboEditorContext()
const {
  addTag,
  cancelEditPost,
  cancelNewPost,
  categories,
  categoryUid,
  isWriting,
  modifyExistPost,
  title,
  writeNewPost,
} = useNuboWriteContext()

const categoryOptions = computed(() => [
  { label: t("board.selectCategory"), value: 0 },
  ...categories.value.map((category) => ({
    label: recoverChars(category.name),
    value: category.uid,
  })),
])

const submit = () => {
  if (isWriting.value) return
  addTag()
  return props.mode === "write" ? writeNewPost() : modifyExistPost()
}
const cancel = () => (props.mode === "write" ? cancelNewPost() : cancelEditPost())
</script>
