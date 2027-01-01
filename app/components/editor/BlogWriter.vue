<template>
  <!-- 블로그의 글쓰기. 제목과 본문만 두고, 나머지는 올리기 전에 한 번에 고른다. -->
  <section class="mx-auto max-w-3xl px-4 pb-16 pt-4 sm:px-6">
    <div class="flex items-start justify-between gap-3">
      <div class="flex min-w-0 flex-wrap items-center gap-2">
        <Button type="button" variant="ghost" size="sm" class="-ml-2" @click="cancel"><ArrowLeftIcon class="size-4" />{{ t("common.cancel") }}</Button>
        <DraftBox v-if="mode === 'write'" />
      </div>
      <Button type="button" size="sm" class="shrink-0" :disabled="isWriting" @click="openSheet">
        <LoaderCircleIcon v-if="isWriting" class="size-4 animate-spin" />{{ t(mode === "write" ? "publish.open" : "publish.openEdit") }}
      </Button>
    </div>

    <p class="nubo-meta mt-6">{{ recoverChars(config.name) }}</p>
    <textarea
      ref="titleBox"
      v-model="title"
      rows="1"
      maxlength="200"
      class="mt-1 block w-full resize-none overflow-hidden bg-transparent text-3xl font-bold leading-snug tracking-[-0.03em] text-foreground outline-none placeholder:text-muted-foreground/60 sm:text-4xl sm:leading-snug"
      :placeholder="t('publish.title')"
      :aria-label="t('board.titleLabel')"
      @keydown.enter="toBody"
    ></textarea>

    <NuboTiptapEditor v-model="content" blocks class="mt-3" :config="config" />

    <!-- 긴 글을 다 쓰고 맨 위로 돌아가지 않아도 되게 한다. -->
    <div class="mt-4 flex justify-end">
      <Button type="button" :disabled="isWriting" @click="openSheet">{{ t(mode === "write" ? "publish.open" : "publish.openEdit") }}</Button>
    </div>

    <PublishSheet v-model:open="sheetOpen" :mode="mode" @submit="submit" />
  </section>
</template>

<script setup lang="ts">
import { ArrowLeftIcon, LoaderCircleIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import DraftBox from "~/components/editor/DraftBox.vue"
import NuboTiptapEditor from "~/components/editor/NuboTiptapEditor.vue"
import PublishSheet from "~/components/editor/PublishSheet.vue"
import { useNuboEditorContext } from "~/providers/contexts/editor"
import { useNuboWriteContext } from "~/providers/contexts/write"

const props = defineProps<{ mode: "write" | "modify" }>()
const { t } = useI18n()
const edit = useEditorStore()
const { config, content } = useNuboEditorContext()
const { addTag, cancelEditPost, cancelNewPost, isWriting, modifyExistPost, title, writeNewPost } = useNuboWriteContext()

const sheetOpen = ref(false)
const titleBox = ref<HTMLTextAreaElement | null>(null)

// 제목이 길면 칸이 아래로 늘어난다.
const fitTitle = () => {
  const box = titleBox.value
  if (!box) return
  box.style.height = "auto"
  box.style.height = `${box.scrollHeight}px`
}
watch(title, (value) => {
  // 붙여 넣은 제목의 줄바꿈은 띄어쓰기로 바꾼다.
  if (/[\r\n]/.test(value)) title.value = value.replace(/\s*[\r\n]+\s*/g, " ")
  void nextTick(fitTitle)
})
useEventListener("resize", fitTitle)
onMounted(() => {
  fitTitle()
  if (!title.value) titleBox.value?.focus({ preventScroll: true })
})

const toBody = (event: KeyboardEvent) => {
  event.preventDefault()
  if (!event.isComposing && event.keyCode !== 229) edit.editor?.commands.focus("start")
}
const openSheet = () => {
  const problem = title.value.trim().length < 2 ? t("publish.needTitle") : edit.hasMeaningfulContent(content.value) ? "" : t("publish.needContent")
  if (problem) return void toast(`⚠️ ${problem}`)
  sheetOpen.value = true
}
const submit = (publishAt: number) => {
  if (isWriting.value) return
  addTag()
  if (publishAt) return edit.schedulePost(publishAt)
  return props.mode === "write" ? writeNewPost() : modifyExistPost()
}
const cancel = () => (props.mode === "write" ? cancelNewPost() : cancelEditPost())
</script>
