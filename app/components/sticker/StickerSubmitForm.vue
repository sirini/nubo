<template>
  <form class="space-y-5 rounded-xl border border-border/80 bg-card p-5" @submit.prevent="submit">
    <div class="space-y-1">
      <h2 class="font-semibold">{{ t("sticker.submitTitle") }}</h2>
      <p class="text-sm leading-6 text-muted-foreground">
        {{ t("sticker.submitDesc") }}
        <template v-if="rule.creatorPoint > 0">{{ t("sticker.submitReward", { point: rule.creatorPoint }) }}</template>
      </p>
    </div>
    <div class="grid gap-4 sm:grid-cols-2">
      <div class="space-y-1.5">
        <Label for="sticker-name">{{ t("sticker.name") }}</Label>
        <Input id="sticker-name" v-model="name" maxlength="20" :placeholder="t('sticker.namePlaceholder')" />
      </div>
      <div class="space-y-1.5">
        <Label for="sticker-description">{{ t("sticker.description") }}</Label>
        <Input id="sticker-description" v-model="description" maxlength="100" />
      </div>
    </div>
    <div class="space-y-2">
      <Label for="sticker-images">{{ t("sticker.images") }}</Label>
      <Input id="sticker-images" ref="input" type="file" multiple accept="image/png,image/jpeg,image/gif,image/webp" @change="add" />
      <p class="text-xs leading-5 text-muted-foreground">{{ t("sticker.imagesHint", { min: STICKER_MIN_COUNT, max: STICKER_MAX_COUNT }) }}</p>
      <ul v-if="images.length" class="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-2">
        <li v-for="(image, index) in images" :key="image.url" class="relative aspect-square rounded-md bg-surface p-1">
          <img :src="image.url" alt="" class="size-full object-contain" />
          <button
            type="button"
            class="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full border border-border bg-background text-muted-foreground hover:text-foreground"
            :aria-label="t('sticker.removeImage', { index: index + 1 })"
            @click="drop(index)"
          >
            <XIcon class="size-3.5" />
          </button>
        </li>
      </ul>
    </div>
    <label class="flex cursor-pointer items-start gap-2.5 text-sm leading-6">
      <Checkbox v-model="consent" class="mt-1" />
      <span>{{ t("sticker.consent") }}</span>
    </label>
    <div class="flex items-center justify-end gap-3">
      <p class="text-xs text-muted-foreground tabular-nums">{{ images.length }}/{{ STICKER_MAX_COUNT }}</p>
      <Button type="submit" :disabled="!ready || sending"><Spinner v-if="sending" />{{ t("sticker.submit") }}</Button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { XIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import { STICKER_MAX_BYTES, STICKER_MAX_COUNT, STICKER_MIN_COUNT, type StickerRule } from "~/types/sticker"

defineProps<{ rule: StickerRule }>()
const emit = defineEmits<{ sent: [] }>()
const { t } = useI18n()
const { submitPack } = useSticker()
const name = ref("")
const description = ref("")
const consent = ref(false)
const images = ref<{ file: File; url: string }[]>([])
const sending = ref(false)
const ready = computed(() => name.value.trim().length >= 2 && consent.value && images.value.length >= STICKER_MIN_COUNT)

const add = (event: Event) => {
  const input = event.target as HTMLInputElement
  const files = [...(input.files ?? [])]
  // 같은 파일을 지웠다가 다시 고를 수 있게 비운다.
  input.value = ""
  if (files.some((file) => file.size > STICKER_MAX_BYTES)) toast.error(t("apiError.stickerSize"))
  const accepted = files.filter((file) => file.size <= STICKER_MAX_BYTES)
  const room = STICKER_MAX_COUNT - images.value.length
  if (accepted.length > room) toast.error(t("sticker.tooMany", { max: STICKER_MAX_COUNT }))
  images.value.push(...accepted.slice(0, room).map((file) => ({ file, url: URL.createObjectURL(file) })))
}
const drop = (index: number) => {
  for (const removed of images.value.splice(index, 1)) URL.revokeObjectURL(removed.url)
}
const reset = () => {
  for (const image of images.value) URL.revokeObjectURL(image.url)
  images.value = []
  name.value = description.value = ""
  consent.value = false
}
onBeforeUnmount(reset)

const submit = async () => {
  if (!ready.value || sending.value) return
  sending.value = true
  try {
    const form = new FormData()
    form.append("name", name.value.trim())
    form.append("description", description.value.trim())
    form.append("consent", "true")
    for (const image of images.value) form.append("images[]", image.file)
    const response = await submitPack(form)
    if (!response.success) {
      toast.error(apiErrorText(response.error, t))
      return
    }
    toast.success(t("sticker.submitted"))
    reset()
    emit("sent")
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    sending.value = false
  }
}
</script>
