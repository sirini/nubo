<template>
  <section class="mx-auto max-w-3xl px-4 py-10 sm:px-6">
    <header class="mb-8 border-b border-border/70 pb-6">
      <p class="nubo-kicker">{{ mode === "write" ? "New post" : "Edit post" }}</p>
      <h1 class="nubo-page-title mt-2">
        {{ mode === "write" ? "새 글 쓰기" : "글 수정" }}
      </h1>
      <p class="mt-2 text-sm text-muted-foreground">{{ recoverChars(config.name) }}</p>
    </header>

    <form class="space-y-7" @submit.prevent="submit">
      <div class="grid gap-4 sm:grid-cols-2">
        <div v-if="config.useCategory" class="space-y-2">
          <Label class="text-xs font-medium text-muted-foreground">분류</Label>
          <CommonVSelect v-model="categoryUid" :options="categoryOptions" placeholder="분류 선택" />
        </div>
        <div class="flex items-end gap-5 pb-1.5">
          <label class="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
            <Checkbox v-model="isSecret" /> 비밀글
          </label>
          <label
            v-if="isAdmin"
            class="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground"
          >
            <Checkbox v-model="isNotice" /> 공지
          </label>
        </div>
      </div>

      <div class="space-y-2">
        <Label for="minimal-blog-title" class="text-xs font-medium text-muted-foreground">
          제목
        </Label>
        <Input
          id="minimal-blog-title"
          v-model="title"
          class="h-12 text-lg font-medium"
          maxlength="200"
          placeholder="글의 제목을 입력하세요"
          required
        />
      </div>

      <div class="space-y-2">
        <Label class="text-xs font-medium text-muted-foreground">본문</Label>
        <NuboTiptapEditor v-model="content" :config="config" />
      </div>

      <div class="space-y-2.5">
        <Label class="text-xs font-medium text-muted-foreground">첨부 파일</Label>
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
              aria-label="첨부 제거"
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
              aria-label="기존 첨부 삭제"
              @click="confirmRemoveFile(file.uid, index)"
            >
              <Trash2Icon class="size-3.5" />
            </Button>
          </li>
        </ul>
      </div>

      <div class="space-y-2.5">
        <Label for="minimal-blog-tag" class="text-xs font-medium text-muted-foreground">태그</Label>
        <div class="flex gap-2">
          <Input
            id="minimal-blog-tag"
            v-model="tag"
            placeholder="쉼표, 스페이스 또는 Enter로 태그 추가"
            enterkeyhint="done"
            @keydown="handleTagKeydown"
            @beforeinput="handleTagBeforeInput"
            @paste="handleTagPaste"
          />
          <Button type="button" variant="outline" @click="addTag">추가</Button>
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
              :aria-label="`${item} 태그 삭제`"
              @click="removeTag(index)"
            >
              <XIcon class="size-3" />
            </button>
          </Badge>
        </div>
      </div>

      <footer class="flex items-center justify-between border-t border-border/70 pt-6">
        <Button type="button" variant="ghost" @click="cancel">취소</Button>
        <Button type="submit" class="min-w-28" :disabled="isWriting">
          <LoaderCircleIcon v-if="isWriting" class="size-4 animate-spin" />
          {{ mode === "write" ? "발행하기" : "수정하기" }}
        </Button>
      </footer>
    </form>

    <CommonVConfirmDialog
      v-model="isConfirmDialog"
      title="첨부 파일 삭제"
      desc="선택한 파일을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다."
      cancel-text="그대로 두기"
      confirm-text="삭제하기"
      variant="destructive"
      @confirm="removeAttachedFile()"
    />
  </section>
</template>

<script setup lang="ts">
import { LoaderCircleIcon, Trash2Icon, XIcon } from "lucide-vue-next"
import NuboTiptapEditor from "~/components/editor/NuboTiptapEditor.vue"
import { useNuboEditorContext } from "~/providers/contexts/editor"
import { useNuboWriteContext } from "~/providers/contexts/write"

const props = defineProps<{ mode: "write" | "modify" }>()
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
  { label: "분류 선택", value: 0 },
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
