<template>
  <section class="mx-auto max-w-3xl px-4 py-10 sm:px-6">
    <header class="mb-8 border-b border-border/70 pb-6">
      <p class="nubo-kicker">{{ mode === "write" ? "New post" : "Edit post" }}</p>
      <h1 class="nubo-page-title mt-2">
        {{ mode === "write" ? t("board.newPostTitle") : t("board.editPostTitle") }}
      </h1>
      <p class="mt-2 text-sm text-muted-foreground">{{ recoverChars(config.name) }}</p>
    </header>

    <form class="space-y-7" @submit.prevent="submit">
      <div class="grid gap-4 sm:grid-cols-2">
        <div v-if="config.useCategory" class="space-y-2">
          <Label class="text-xs font-medium text-muted-foreground">{{ t("board.category") }}</Label>
          <CommonVSelect v-model="categoryUid" :options="categoryOptions" :placeholder="t('board.selectCategory')" />
        </div>
        <div class="flex items-end gap-5 pb-1.5">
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
        <Label for="minimal-blog-title" class="text-xs font-medium text-muted-foreground">
          {{ t("board.titleLabel") }}
        </Label>
        <Input
          id="minimal-blog-title"
          v-model="title"
          class="h-12 text-lg font-medium"
          maxlength="200"
          :placeholder="t('board.blogTitlePlaceholder')"
          required
        />
      </div>

      <div class="space-y-2">
        <Label class="text-xs font-medium text-muted-foreground">{{ t("board.contentLabel") }}</Label>
        <NuboTiptapEditor v-model="content" :config="config" />
      </div>

      <div class="space-y-2.5">
        <Label class="text-xs font-medium text-muted-foreground">{{ t("board.attachments") }}</Label>
        <div class="rounded-lg border border-dashed border-border/90 bg-surface/60 p-4">
          <input
            class="block w-full cursor-pointer text-xs text-muted-foreground file:mr-3 file:rounded-md file:border file:border-border file:bg-background file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-foreground hover:file:bg-accent"
            type="file"
            multiple
            @change="changeFileList"
          />
        </div>
        <ul v-if="attaches.length" class="space-y-1.5">
          <li
            v-for="(file, index) in attaches"
            :key="`${file.name}-${index}`"
            class="flex items-center justify-between rounded-md border border-border/70 px-3 py-1.5 text-xs"
          >
            <span class="truncate">{{ file.name }}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              class="size-7 shrink-0"
              :aria-label="t('board.removeAttachment')"
              @click="removeFromList(index)"
            >
              <XIcon class="size-3.5" />
            </Button>
          </li>
        </ul>
        <ul v-if="mode === 'modify' && files.length" class="space-y-1.5">
          <li
            v-for="(file, index) in files"
            :key="file.uid"
            class="flex items-center justify-between rounded-md border border-border/70 bg-surface/60 px-3 py-1.5 text-xs"
          >
            <span class="truncate">{{ recoverChars(file.name) }}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              class="size-7 shrink-0 text-destructive"
              :aria-label="t('board.deleteExistingAttachment')"
              @click="confirmRemoveFile(file.uid, index)"
            >
              <Trash2Icon class="size-3.5" />
            </Button>
          </li>
        </ul>
      </div>

      <div class="space-y-2.5">
        <Label for="minimal-blog-tag" class="text-xs font-medium text-muted-foreground">{{ t("board.tags") }}</Label>
        <div class="flex gap-2">
          <Input
            id="minimal-blog-tag"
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
          {{ mode === "write" ? t("board.publishBlog") : t("board.update") }}
        </Button>
      </footer>
    </form>

    <CommonVConfirmDialog
      v-model="isConfirmDialog"
      :title="t('board.deleteAttachmentTitle')"
      :desc="t('board.deleteAttachmentDesc')"
      :cancel-text="t('board.keepFile')"
      :confirm-text="t('board.confirmDelete')"
      variant="destructive"
      @confirm="removeAttachedFile()"
    />
  </section>
</template>

<script setup lang="ts">
import { LoaderCircleIcon, Trash2Icon, XIcon } from "lucide-vue-next"
import NuboTiptapEditor from "~/components/editor/NuboTiptapEditor.vue"
import ItemPicker from "~/components/item/ItemPicker.vue"
import { useNuboEditorContext } from "~/providers/contexts/editor"
import { useNuboWriteContext } from "~/providers/contexts/write"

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
