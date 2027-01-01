<template>
  <Sheet v-model:open="open">
    <SheetContent class="flex w-full flex-col gap-0 p-0 sm:max-w-lg">
      <SheetHeader class="border-b border-border">
        <SheetTitle>{{ t(mode === "write" ? "publish.sheet" : "publish.sheetEdit") }}</SheetTitle>
        <SheetDescription>{{ t("publish.desc") }}</SheetDescription>
      </SheetHeader>

      <div class="min-h-0 flex-1 space-y-7 overflow-y-auto p-4">
        <section v-if="silent.length" class="space-y-3 rounded-lg border border-border p-3">
          <div>
            <h3 class="text-sm font-semibold">{{ t("publish.altTitle", { count: silent.length }) }}</h3>
            <p class="mt-1 text-xs leading-5 text-muted-foreground">{{ t("publish.altHint") }}</p>
          </div>
          <div v-for="(src, index) in silent" :key="src" class="flex items-center gap-3">
            <img :src="smallBodyPhoto(src)" alt="" class="size-12 shrink-0 rounded-md object-cover" />
            <Input v-model="alts[src]" maxlength="200" :aria-label="t('publish.altLabel', { index: index + 1 })" :placeholder="t('photoLibrary.altHint')" />
          </div>
        </section>

        <div v-if="config.useCategory" class="space-y-2">
          <Label :class="LABEL">{{ t("board.category") }}</Label>
          <CommonVSelect v-model="categoryUid" class="w-full" :options="categoryOptions" :placeholder="t('board.selectCategory')" />
        </div>

        <template v-if="!config.anonymous">
          <div class="space-y-2">
            <Label :for="`${id}-summary`" :class="LABEL">{{ t("publish.summary") }}</Label>
            <Textarea :id="`${id}-summary`" v-model="edit.summary" rows="3" maxlength="200" :placeholder="excerpt" />
            <p class="text-xs leading-5 text-muted-foreground">{{ t("publish.summaryHint") }}</p>
          </div>

          <div v-if="photos.length" class="space-y-2">
            <p :class="LABEL">{{ t("publish.cover") }}</p>
            <div class="grid grid-cols-4 gap-2" role="radiogroup" :aria-label="t('publish.cover')">
              <button type="button" role="radio" :aria-checked="!edit.cover" :class="[COVER, !edit.cover && PICKED]" @click="edit.cover = ''">{{ t("publish.coverAuto") }}</button>
              <button
                v-for="(src, index) in photos"
                :key="src"
                type="button"
                role="radio"
                :aria-checked="edit.cover === src"
                :aria-label="src === ownCover ? t('publish.coverNow') : t('publish.coverPhoto', { index: index + (ownCover ? 0 : 1) })"
                :class="[COVER, edit.cover === src && PICKED]"
                @click="edit.cover = src"
              >
                <img :src="smallBodyPhoto(src)" alt="" loading="lazy" class="size-full object-cover" />
              </button>
            </div>
            <p class="text-xs leading-5 text-muted-foreground">{{ t("publish.coverHint") }}</p>
          </div>
        </template>

        <PostTags />
        <PostOptions />
        <PostAttachments :mode="mode" />
        <PostExtrasEditor />
        <ItemPicker />

        <div v-if="mode === 'write' && !config.anonymous" class="space-y-2.5">
          <label class="inline-flex cursor-pointer items-center gap-2 text-sm"><Checkbox v-model="later" />{{ t("publish.later") }}</label>
          <template v-if="later">
            <Input v-model="when" type="datetime-local" :min="local(now)" :max="local(now + YEAR)" :aria-label="t('publish.when')" />
            <p class="text-xs leading-5 text-muted-foreground">{{ t(attaches.length ? "publish.noFiles" : "publish.laterHint") }}</p>
          </template>
        </div>
      </div>

      <SheetFooter class="border-t border-border">
        <Button type="button" :disabled="isWriting || (later && (!publishAt || attaches.length > 0))" @click="submit">
          <LoaderCircleIcon v-if="isWriting" class="size-4 animate-spin" />
          {{ later ? (publishAt ? t("publish.at", { time: dateMinute(publishAt) }) : t("publish.chooseTime")) : t(mode === "write" ? "publish.now" : "board.update") }}
        </Button>
      </SheetFooter>
    </SheetContent>
  </Sheet>
</template>

<script setup lang="ts">
import { LoaderCircleIcon } from "lucide-vue-next"
import PostAttachments from "~/components/editor/PostAttachments.vue"
import PostExtrasEditor from "~/components/editor/PostExtrasEditor.vue"
import PostOptions from "~/components/editor/PostOptions.vue"
import PostTags from "~/components/editor/PostTags.vue"
import ItemPicker from "~/components/item/ItemPicker.vue"
import { useNuboEditorContext } from "~/providers/contexts/editor"
import { useNuboWriteContext } from "~/providers/contexts/write"
import { smallBodyPhoto } from "~/utils/bodyPhoto"
import { bodyPhotos, isOwnCover } from "~/utils/postMeta"

const LABEL = "text-xs font-medium text-muted-foreground"
const COVER = "aspect-4/3 cursor-pointer overflow-hidden rounded-md border border-border text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
const PICKED = "border-primary ring-2 ring-primary"
const YEAR = 365 * 24 * 60 * 60 * 1000

defineProps<{ mode: "write" | "modify" }>()
const open = defineModel<boolean>("open", { required: true })
const emit = defineEmits<{ submit: [publishAt: number] }>()

const { t } = useI18n()
const id = useId()
const edit = useEditorStore()
const { config, content } = useNuboEditorContext()
const { attaches, categories, categoryUid, isWriting } = useNuboWriteContext()

const categoryOptions = computed(() => [
  { label: t("board.selectCategory"), value: 0 },
  ...categories.value.map(({ uid, name }) => ({ label: recoverChars(name), value: uid })),
])
// 옮겨 온 글의 표지는 본문에 없으므로 따로 보여 준다.
const ownCover = ref("")
const photos = computed(() => [...(ownCover.value ? [ownCover.value] : []), ...bodyPhotos(content.value)])
const excerpt = computed(() => summarizeHtml(content.value, 120))

// 대체 텍스트가 없는 본문 사진
const silent = ref<string[]>([])
const alts = reactive<Record<string, string>>({})
const findSilent = () => {
  const found = new Set<string>()
  edit.editor?.state.doc.descendants((node) => {
    if (node.type.name === "image" && !node.attrs.alt && node.attrs.src) found.add(node.attrs.src)
  })
  return [...found]
}
const saveAlts = () => {
  edit.editor?.commands.command(({ tr }) => {
    tr.doc.descendants((node, pos) => {
      const alt = node.type.name === "image" && !node.attrs.alt && alts[node.attrs.src]?.trim()
      if (alt) tr.setNodeAttribute(pos, "alt", alt)
    })
    return true
  })
}

// datetime-local은 시간대가 없는 지역 시각을 쓴다.
const local = (time: number) => new Date(time - new Date(time).getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
const now = ref(Date.now())
const later = ref(false)
const when = ref("")
const publishAt = computed(() => {
  const time = new Date(when.value).getTime()
  return time > now.value && time < now.value + YEAR ? time : 0
})

watch(open, (value) => {
  if (!value) return void saveAlts()
  now.value = Date.now()
  silent.value = findSilent()
  if (isOwnCover(edit.cover)) ownCover.value = edit.cover
  later.value = edit.draftPublishAt > now.value
  when.value = local(later.value ? edit.draftPublishAt : now.value + 24 * 60 * 60 * 1000)
})

const submit = async () => {
  saveAlts()
  await nextTick()
  emit("submit", later.value ? publishAt.value : 0)
}
</script>
