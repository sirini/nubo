<template>
  <section class="mx-auto max-w-3xl px-4 py-10 sm:px-6">
    <header class="mb-8 border-b border-border/70 pb-6">
      <p class="nubo-kicker">
        {{ mode === "write" ? "New photograph" : "Edit photograph" }}
      </p>
      <h1 class="nubo-page-title mt-2">
        {{ mode === "write" ? t("board.uploadPhotoTitle") : t("board.editPhotoTitle") }}
      </h1>
      <p class="mt-2 text-sm text-muted-foreground">
        {{ recoverChars(config.name) }}
      </p>
    </header>

    <form class="space-y-7" @submit.prevent="submit">
      <div class="grid gap-4 sm:grid-cols-2">
        <div v-if="config.useCategory" class="space-y-2">
          <Label class="text-xs font-medium text-muted-foreground">{{ t("board.category") }}</Label>
          <CommonVSelect v-model="categoryUid" :options="categoryOptions" :placeholder="t('board.selectCategory')" />
        </div>
        <div class="flex items-end gap-5 pb-1.5 text-sm">
          <label class="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
            <Checkbox v-model="isSecret" /> {{ t("board.secret") }}
          </label>
          <label
            v-if="isAdmin"
            class="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground"
          >
            <Checkbox v-model="isNotice" /> {{ t("board.notice") }}
          </label>
        </div>
      </div>

      <div class="space-y-2">
        <Label for="minimal-gallery-title" class="text-xs font-medium text-muted-foreground">
          {{ t("board.titleLabel") }}
        </Label>
        <Input
          id="minimal-gallery-title"
          v-model="title"
          class="h-11 text-base"
          maxlength="200"
          :placeholder="t('board.photoTitlePlaceholder')"
          required
        />
      </div>

      <div class="space-y-2.5">
        <Label class="text-xs font-medium text-muted-foreground">{{ t("board.photoFiles") }}</Label>
        <div
          class="rounded-xl border border-dashed border-border/90 bg-surface/60 p-6 text-center transition-colors hover:border-foreground/30"
        >
          <ImageUpIcon class="mx-auto size-6 text-muted-foreground" />
          <p class="mt-2.5 text-xs text-muted-foreground">
            {{ t("board.photoFilesHint") }}
          </p>
          <input
            class="mt-4 block w-full cursor-pointer text-xs text-muted-foreground file:mr-3 file:rounded-md file:border file:border-border file:bg-background file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-foreground hover:file:bg-accent"
            type="file"
            accept="image/*"
            multiple
            @change="changeFileList"
          />
        </div>
      </div>

      <ul v-if="attaches.length" class="grid gap-2 sm:grid-cols-2">
        <li
          v-for="(file, index) in attaches"
          :key="getPreviewThumbnail(file.name, file) || `${file.name}-${index}`"
          class="flex items-center justify-between rounded-lg border border-border/70 bg-card px-3 py-2 text-xs"
        >
          <MinimalGalleryPhotoPreview :name="file.name" :src="getPreviewThumbnail(file.name, file)">
            <span class="block truncate font-medium">{{ file.name }}</span>
          </MinimalGalleryPhotoPreview>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            class="size-7 shrink-0"
            :aria-label="t('board.removeSelectedFile')"
            @click="removeFromList(index)"
          >
            <XIcon class="size-3.5" />
          </Button>
        </li>
      </ul>

      <div v-if="mode === 'modify' && files.length" class="space-y-3">
        <div>
          <h2 class="text-xs font-medium text-muted-foreground">{{ t("board.existingPhotos") }}</h2>
          <p class="mt-1 text-xs text-muted-foreground/80">
            {{ t("board.existingPhotosHint") }}
          </p>
        </div>
        <ul class="grid gap-2.5 sm:grid-cols-2">
          <li
            v-for="(file, index) in files"
            :key="file.uid"
            class="flex min-w-0 items-center gap-3 rounded-lg border border-border/70 bg-surface/60 p-2"
          >
            <MinimalGalleryPhotoPreview
              :name="recoverChars(file.name)"
              :src="getUploadedThumbnail(file.uid)"
            >
              <span class="flex items-center gap-3">
                <img
                  v-if="getUploadedThumbnail(file.uid)"
                  :src="getUploadedThumbnail(file.uid)"
                  alt=""
                  class="size-14 shrink-0 rounded-md object-cover"
                />
                <span
                  v-else
                  class="flex size-14 shrink-0 items-center justify-center rounded-md bg-muted text-xs text-muted-foreground"
                >
                  {{ t("board.photoLabel") }}
                </span>
                <span class="min-w-0">
                  <span class="block truncate text-xs font-medium">{{
                    recoverChars(file.name)
                  }}</span>
                  <span class="nubo-meta mt-0.5 block">{{ num(file.size) }}B</span>
                </span>
              </span>
            </MinimalGalleryPhotoPreview>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              class="size-7 shrink-0 text-destructive"
              :aria-label="t('board.deletePhotoAria', { name: recoverChars(file.name) })"
              @click="confirmRemoveFile(file.uid, index)"
            >
              <Trash2Icon class="size-3.5" />
            </Button>
          </li>
        </ul>
      </div>

      <div class="space-y-2">
        <Label class="text-xs font-medium text-muted-foreground">{{ t("board.storyLabel") }}</Label>
        <NuboTiptapEditor v-model="content" :config="config" />
      </div>

      <div class="space-y-2.5">
        <Label for="minimal-gallery-tag" class="text-xs font-medium text-muted-foreground">
          {{ t("board.tags") }}
        </Label>
        <div class="flex gap-2">
          <Input
            id="minimal-gallery-tag"
            v-model="tag"
            :placeholder="t('board.tagPlaceholder')"
            enterkeyhint="done"
            @keydown="handleTagKeydown"
            @beforeinput="handleTagBeforeInput"
            @paste="handleTagPaste"
          />
          <Button type="button" variant="outline" @click="addTag">{{ t("board.addTag") }}</Button>
        </div>
        <div v-if="tags.length" class="flex flex-wrap gap-1.5">
          <Badge
            v-for="(item, index) in tags"
            :key="`${item}-${index}`"
            variant="secondary"
            class="gap-1 font-normal"
          >
            #{{ item }}
            <button
              type="button"
              class="cursor-pointer"
              :aria-label="t('board.removeTagAria', { tag: item })"
              @click="removeTag(index)"
            >
              <XIcon class="size-3" />
            </button>
          </Badge>
        </div>
      </div>

      <ItemPicker />

      <footer class="flex items-center justify-between border-t border-border/70 pt-6">
        <Button type="button" variant="ghost" @click="cancel">{{ t("common.cancel") }}</Button>
        <Button type="submit" class="min-w-28" :disabled="isWriting">
          <LoaderCircleIcon v-if="isWriting" class="size-4 animate-spin" />
          {{ mode === "write" ? t("board.publish") : t("board.update") }}
        </Button>
      </footer>
    </form>

    <CommonVConfirmDialog
      v-model="isConfirmDialog"
      :title="t('board.deletePhotoTitle')"
      :desc="t('board.deletePhotoDesc')"
      :cancel-text="t('board.keepFile')"
      :confirm-text="t('board.confirmDelete')"
      variant="destructive"
      @confirm="removeAttachedFile()"
    />
  </section>
</template>

<script setup lang="ts">
import { ImageUpIcon, LoaderCircleIcon, Trash2Icon, XIcon } from "lucide-vue-next"
import NuboTiptapEditor from "~/components/editor/NuboTiptapEditor.vue"
import ItemPicker from "~/components/item/ItemPicker.vue"
import { useNuboEditorContext } from "~/providers/contexts/editor"
import { useNuboWriteContext } from "~/providers/contexts/write"
import MinimalGalleryPhotoPreview from "./MinimalGalleryPhotoPreview.vue"

const props = defineProps<{ mode: "write" | "modify" }>()
const { t } = useI18n()
const { config, content } = useNuboEditorContext()
const {
  addTag,
  attaches,
  cancelEditPost,
  cancelNewPost,
  categories,
  categoryUid,
  changeFileList,
  confirmRemoveFile,
  files,
  getPreviewThumbnail,
  getUploadedThumbnail,
  isAdmin,
  isConfirmDialog,
  isNotice,
  isSecret,
  isWriting,
  modifyExistPost,
  removeAttachedFile,
  removeFromList,
  removeTag,
  tag,
  tags,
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

const handleTagKeydown = (event: KeyboardEvent) => {
  if (event.isComposing || event.keyCode === 229) return
  if (event.key === "Enter" || event.key === "," || event.key === " ") {
    event.preventDefault()
    addTag()
  }
}

const handleTagBeforeInput = (event: InputEvent) => {
  if (event.isComposing || event.inputType !== "insertText") return
  if (event.data === "," || event.data === " ") {
    event.preventDefault()
    addTag()
  }
}

const handleTagPaste = (event: ClipboardEvent) => {
  const pasted = event.clipboardData?.getData("text/plain")
  if (!pasted || !/[,\s]/.test(pasted)) return
  event.preventDefault()
  const input = event.target as HTMLInputElement
  const start = input.selectionStart ?? input.value.length
  const end = input.selectionEnd ?? start
  tag.value = input.value.slice(0, start) + pasted + input.value.slice(end)
  addTag()
}

const submit = () => {
  if (isWriting.value) return
  addTag()
  return props.mode === "write" ? writeNewPost() : modifyExistPost()
}
const cancel = () => (props.mode === "write" ? cancelNewPost() : cancelEditPost())
</script>
