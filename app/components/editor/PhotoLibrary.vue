<template>
  <div class="space-y-3">
    <div class="relative">
      <SearchIcon class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        v-model="keyword"
        type="search"
        class="pl-9"
        :placeholder="t('photoLibrary.search')"
        :aria-label="t('photoLibrary.search')"
        @keydown.enter.prevent="load(true)"
      />
    </div>

    <div class="-mx-1 max-h-[38dvh] space-y-3 overflow-y-auto px-1 py-1">
    <ul v-if="photos.length" class="grid grid-cols-3 gap-2 sm:grid-cols-5">
      <li v-for="photo in photos" :key="photo.uid">
        <button
          type="button"
          class="relative block aspect-square w-full cursor-pointer overflow-hidden rounded-lg border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          :class="order(photo) ? 'border-primary ring-2 ring-primary' : 'border-border'"
          :aria-pressed="order(photo) > 0"
          :aria-label="label(photo)"
          :title="label(photo)"
          @click="pick(photo)"
        >
          <img :src="smallBodyPhoto(photo.path)" alt="" loading="lazy" decoding="async" class="size-full object-cover" />
          <span
            v-if="order(photo)"
            class="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground tabular-nums"
            >{{ order(photo) }}</span
          >
        </button>
      </li>
    </ul>
    <div v-else-if="loading" class="flex justify-center py-10"><Spinner /></div>
    <p v-else-if="!failed" class="py-10 text-center text-sm text-muted-foreground">
      {{ total ? t("photoLibrary.notFound") : t("photoLibrary.empty") }}
    </p>

    <p v-if="failed" role="alert" class="text-center text-sm text-destructive">{{ t("photoLibrary.loadFailed") }}</p>
    <Button v-if="more || failed" type="button" variant="outline" size="sm" class="w-full cursor-pointer" :disabled="loading" @click="load(!photos.length)">
      <Spinner v-if="loading" />{{ failed ? t("photoLibrary.retry") : t("photoLibrary.more", { shown: photos.length, total }) }}
    </Button>

    </div>

    <section v-if="current" class="space-y-3 rounded-lg border border-border p-3">
      <div class="flex items-start gap-3">
        <img :src="smallBodyPhoto(current.path)" alt="" class="size-14 shrink-0 rounded-md object-cover" />
        <p class="min-w-0 flex-1 text-xs leading-5 text-muted-foreground">
          {{ date(current.created) }} · {{ recoverChars(current.boardName) || t("photoLibrary.sitePage") }}
          <template v-if="current.width"><br />{{ current.width }} × {{ current.height }}</template>
        </p>
        <Button type="button" variant="ghost" size="sm" class="cursor-pointer text-destructive hover:text-destructive" :disabled="asking" @click="askRemove(current)">
          <Trash2Icon class="size-4" />{{ t("photoLibrary.remove") }}
        </Button>
      </div>
      <div class="grid gap-3 sm:grid-cols-2">
        <div class="space-y-1.5">
          <Label :for="`${id}-alt`" class="text-xs">{{ t("photoLibrary.alt") }}</Label>
          <Input :id="`${id}-alt`" v-model="draft.alt" maxlength="200" :placeholder="t('photoLibrary.altHint')" @change="saveText(current, draft)" />
        </div>
        <div class="space-y-1.5">
          <Label :for="`${id}-name`" class="text-xs">{{ t("photoLibrary.name") }}</Label>
          <Input :id="`${id}-name`" v-model="draft.name" maxlength="200" :placeholder="t('photoLibrary.nameHint')" @change="saveText(current, draft)" />
        </div>
      </div>
    </section>

    <div v-if="picked.length" class="sticky bottom-0 flex flex-wrap items-center justify-between gap-2 border-t border-border bg-background pt-3">
      <label v-if="picked.length > 1" class="inline-flex cursor-pointer items-center gap-2 text-sm">
        <Checkbox v-model="row" />{{ t("photoLibrary.row") }}
      </label>
      <Button type="button" class="ml-auto cursor-pointer" @click="insert">{{ t("photoLibrary.insert", { count: picked.length }) }}</Button>
    </div>

    <CommonVConfirmDialog
      v-model="confirming"
      variant="destructive"
      :title="t('photoLibrary.removeTitle')"
      :desc="removeWarning"
      :confirm-text="t('photoLibrary.remove')"
      :cancel-text="t('common.cancel')"
      @confirm="target && remove(target)"
    />
  </div>
</template>

<script setup lang="ts">
import { SearchIcon, Trash2Icon } from "lucide-vue-next"
import type { Photo } from "~/types/photo"
import type { BodyPhoto } from "~/utils/photoPixels"

const emit = defineEmits<{ insert: [photos: BodyPhoto[], row: boolean] }>()

const { t } = useI18n()
const id = useId()
const { photos, total, more, loading, failed, keyword, picked, current, load, order, toggle, saveText, usage, remove } = usePhotoLibrary()
const draft = reactive({ name: "", alt: "" })
const row = ref(false)

const label = (photo: Photo) => photo.alt || photo.name || t("photoLibrary.untitled", { date: date(photo.created) })

watch(
  () => current.value?.uid,
  () => Object.assign(draft, { name: current.value?.name ?? "", alt: current.value?.alt ?? "" }),
)
watchDebounced(keyword, () => load(true), { debounce: 300 })
onMounted(() => load(true))

// 적던 글은 다른 사진을 고르거나 넣기 전에 저장한다.
const keepText = () => current.value && saveText(current.value, draft)
const pick = (photo: Photo) => {
  void keepText()
  toggle(photos.value.find(({ uid }) => uid === photo.uid) ?? photo)
}
const insert = () => {
  void keepText()
  emit(
    "insert",
    picked.value.map(({ path, alt, width, height }) => ({ src: path, alt, pixels: width && height ? { width, height } : undefined })),
    row.value && picked.value.length > 1,
  )
}

const confirming = ref(false)
const asking = ref(false)
const target = ref<Photo>()
const removeWarning = ref("")
const askRemove = async (photo: Photo) => {
  asking.value = true
  const used = await usage(photo.uid)
  asking.value = false
  target.value = photo
  const places = [
    ...(used?.posts.length ? [t("photoLibrary.usedPosts", { titles: used.posts.slice(0, 3).map(({ title }) => recoverChars(title)).join(", "), count: used.posts.length })] : []),
    ...(used?.drafts ? [t("photoLibrary.usedDrafts", { count: used.drafts })] : []),
  ]
  removeWarning.value = !used
    ? t("photoLibrary.usageUnknown")
    : places.length
      ? `${places.join(" ")} ${t("photoLibrary.willBreak")}`
      : t("photoLibrary.unused")
  confirming.value = true
}
</script>
