<template>
  <div class="space-y-6 p-5 sm:p-6">
    <div class="space-y-1">
      <h2 class="text-base font-semibold tracking-[-0.02em]">{{ t("adminSticker.title") }}</h2>
      <p class="max-w-3xl text-xs leading-relaxed text-muted-foreground">
        {{ t("adminSticker.desc") }}
        <NuxtLink to="/sticker" class="font-medium text-foreground underline underline-offset-2">{{ t("adminSticker.upload") }}</NuxtLink>
      </p>
    </div>
    <div class="flex gap-1.5">
      <Button v-for="option in filters" :key="option.value" size="sm" :variant="status === option.value ? 'default' : 'outline'" @click="show(option.value)">{{ t(option.label) }}</Button>
    </div>

    <ul v-if="packs.length" class="grid gap-3 xl:grid-cols-2">
      <li v-for="pack in packs" :key="pack.uid">
        <StickerPackCard :pack="pack">
          <template #action><span class="nubo-meta shrink-0">{{ dateFull(pack.created) }}</span></template>
          <template #footer>
            <span class="ml-auto flex gap-1.5">
              <template v-if="status === STICKER_STATUS.PENDING">
                <Button size="sm" variant="outline" :disabled="busy" @click="ask(pack, STICKER_STATUS.REJECTED)">{{ t("adminSticker.reject") }}</Button>
                <Button size="sm" :disabled="busy" @click="review(pack.uid, STICKER_STATUS.APPROVED)">{{ t("adminSticker.approve") }}</Button>
              </template>
              <Button v-else size="sm" variant="outline" class="text-destructive" :disabled="busy" @click="ask(pack, STICKER_STATUS.REMOVED)">{{ t("adminSticker.remove") }}</Button>
            </span>
          </template>
        </StickerPackCard>
      </li>
    </ul>
    <p v-else-if="ready" class="py-12 text-center text-sm text-muted-foreground">{{ status === STICKER_STATUS.PENDING ? t("adminSticker.noPending") : t("sticker.empty") }}</p>
    <div v-if="pageCount > 1" class="flex items-center justify-center gap-3">
      <Button size="sm" variant="outline" :disabled="page <= 1" @click="load(page - 1)">{{ t("board.prevPage") }}</Button>
      <span class="nubo-meta">{{ page }} / {{ pageCount }}</span>
      <Button size="sm" variant="outline" :disabled="page >= pageCount" @click="load(page + 1)">{{ t("board.nextPage") }}</Button>
    </div>

    <Dialog v-model:open="asking">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{{ target?.status === STICKER_STATUS.REMOVED ? t("adminSticker.removeTitle") : t("adminSticker.rejectTitle") }}</DialogTitle>
          <DialogDescription>{{ target?.status === STICKER_STATUS.REMOVED ? t("adminSticker.removeDesc") : t("adminSticker.rejectDesc") }}</DialogDescription>
        </DialogHeader>
        <form class="space-y-4" @submit.prevent="target && review(target.uid, target.status, reason.trim())">
          <div class="space-y-1.5">
            <Label for="sticker-reason">{{ t("moderation.reason") }}</Label>
            <Input id="sticker-reason" v-model="reason" maxlength="100" :placeholder="t('moderation.reasonPlaceholder')" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" @click="target = null">{{ t("common.cancel") }}</Button>
            <Button type="submit" variant="destructive" :disabled="busy || reason.trim().length < 2">{{ target?.status === STICKER_STATUS.REMOVED ? t("adminSticker.remove") : t("adminSticker.reject") }}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import StickerPackCard from "~/components/sticker/StickerPackCard.vue"
import { STICKER_STATUS, type StickerPack, type StickerStatus } from "~/types/sticker"

defineOptions({ name: "NuboMinimalAdminSticker" })

const LIMIT = 12
const { t } = useI18n()
const { loadReviewPacks, reviewPack } = useSticker()
const filters = [
  { value: STICKER_STATUS.PENDING, label: "adminSticker.pending" },
  { value: STICKER_STATUS.APPROVED, label: "adminSticker.approved" },
] as const
const status = ref<StickerStatus>(STICKER_STATUS.PENDING)
const packs = ref<StickerPack[]>([])
const page = ref(1)
const total = ref(0)
const pageCount = computed(() => Math.max(1, Math.ceil(total.value / LIMIT)))
const ready = ref(false)
const busy = ref(false)
const reason = ref("")
const target = ref<{ uid: number; status: StickerStatus } | null>(null)
const asking = computed({ get: () => target.value !== null, set: (open: boolean) => { if (!open) target.value = null } })

const run = async (work: () => Promise<{ success: boolean; error: string }>) => {
  busy.value = true
  try {
    const response = await work()
    if (!response.success) toast.error(apiErrorText(response.error, t))
    return response.success
  } catch (e) {
    toast.error(apiErrorText(e, t))
    return false
  } finally {
    busy.value = false
  }
}
const load = async (next = 1) => {
  await run(async () => {
    const response = await loadReviewPacks({ status: status.value, page: next })
    if (response.success) {
      packs.value = response.result.items
      total.value = response.result.total
      page.value = next
    }
    return response
  })
  ready.value = true
}
const show = (next: StickerStatus) => { status.value = next; ready.value = false; packs.value = []; return load() }
const ask = (pack: StickerPack, next: StickerStatus) => { reason.value = ""; target.value = { uid: pack.uid, status: next } }
const review = async (uid: number, next: StickerStatus, why = "") => {
  if (!(await run(() => reviewPack(uid, next, why)))) return
  target.value = null
  toast.success(t("adminSticker.done"))
  await load()
}
onMounted(() => load())
</script>
