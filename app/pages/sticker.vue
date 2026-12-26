<template>
  <main class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
    <header class="mb-6">
      <h1 class="nubo-page-title">{{ t("sticker.title") }}</h1>
      <p class="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        {{ t("sticker.pageDesc") }}
        <template v-if="list?.enabled && list.price > 0">{{ t("sticker.priceDesc", { point: list.price }) }}</template>
      </p>
    </header>

    <p v-if="!list?.enabled" class="rounded-xl border border-dashed border-border/80 py-16 text-center text-sm text-muted-foreground">{{ t("apiError.stickerDisabled") }}</p>
    <template v-else>
      <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
        <nav class="flex gap-1.5" :aria-label="t('sticker.sort')">
          <Button v-for="option in sorts" :key="option.value" size="sm" class="h-8" :variant="sort === option.value ? 'default' : 'outline'" as-child>
            <NuxtLink :to="linkTo(option.value, 1)">{{ t(option.label) }}</NuxtLink>
          </Button>
        </nav>
        <Button v-if="auth.isLoggedIn" type="button" size="sm" class="h-8" :variant="making ? 'secondary' : 'outline'" :disabled="!canMake" @click="making = !making">
          {{ canMake ? t("sticker.make") : t("sticker.makeLevel", { level: list.minLevel }) }}
        </Button>
      </div>

      <StickerSubmitForm v-if="making && canMake" class="mb-8" :rule="list" @sent="reload" />

      <section v-if="made.length" class="mb-10" aria-labelledby="sticker-made">
        <h2 id="sticker-made" class="nubo-section-title mb-3">{{ t("sticker.made") }}</h2>
        <ul class="grid gap-3 md:grid-cols-2">
          <li v-for="pack in made" :key="pack.uid">
            <StickerPackCard :pack="pack">
              <template #action><Badge :variant="pack.status === STICKER_STATUS.APPROVED ? 'default' : 'secondary'">{{ t(statusKeys[pack.status]) }}</Badge></template>
              <template v-if="pack.status !== STICKER_STATUS.APPROVED" #footer>
                <p v-if="pack.reason" class="text-sm text-muted-foreground">{{ t("restriction.reason", { reason: recoverChars(pack.reason) }) }}</p>
                <Button type="button" size="sm" variant="ghost" class="ml-auto h-7 text-xs text-destructive" @click="cancel(pack.uid)">{{ t("common.delete") }}</Button>
              </template>
            </StickerPackCard>
          </li>
        </ul>
      </section>

      <ul v-if="list.items.length" class="grid gap-3 md:grid-cols-2">
        <li v-for="pack in list.items" :key="pack.uid">
          <StickerPackCard :pack="pack">
            <template #action>
              <Badge v-if="pack.builtIn" variant="secondary" class="shrink-0">{{ t("sticker.builtIn") }}</Badge>
              <span v-else-if="owned.has(pack.uid)" class="flex shrink-0 items-center gap-1 text-xs font-medium text-primary"><CheckIcon class="size-3.5" />{{ t("sticker.owned") }}</span>
              <Button v-else type="button" size="sm" class="h-8 shrink-0" :disabled="store.saving" @click="acquire(pack)">
                {{ list.price > 0 ? t("sticker.acquirePoint", { point: list.price }) : t("sticker.acquire") }}
              </Button>
            </template>
            <template v-if="auth.isLoggedIn && pack.writer.uid !== auth.user.uid && pack.writer.uid > 0" #footer>
              <ReportButton class="ml-auto" :target-type="REPORT_TARGET.STICKER" :target-uid="pack.uid" :owner-uid="pack.writer.uid" />
            </template>
          </StickerPackCard>
        </li>
      </ul>
      <p v-else class="rounded-xl border border-dashed border-border/80 py-16 text-center text-sm text-muted-foreground">{{ t("sticker.empty") }}</p>

      <nav v-if="pageCount > 1" class="mt-8 flex items-center justify-center gap-2" :aria-label="t('board.pagination')">
        <Button v-if="page > 1" variant="outline" size="sm" class="h-8" as-child><NuxtLink :to="linkTo(sort, page - 1)">{{ t("board.prevPage") }}</NuxtLink></Button>
        <span class="nubo-meta">{{ page }} / {{ pageCount }}</span>
        <Button v-if="page < pageCount" variant="outline" size="sm" class="h-8" as-child><NuxtLink :to="linkTo(sort, page + 1)">{{ t("board.nextPage") }}</NuxtLink></Button>
      </nav>
    </template>
  </main>
</template>

<script setup lang="ts">
import { CheckIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import ReportButton from "~/components/moderation/ReportButton.vue"
import StickerPackCard from "~/components/sticker/StickerPackCard.vue"
import StickerSubmitForm from "~/components/sticker/StickerSubmitForm.vue"
import type { MessageKey } from "~/locales"
import type { Resp } from "~/types/common"
import { REPORT_TARGET } from "~/types/moderation"
import { STICKER_STATUS, type StickerListResult, type StickerPack, type StickerStatus } from "~/types/sticker"

const LIMIT = 12
const { t } = useI18n()
const route = useRoute()
const config = useRuntimeConfig()
const auth = useAuthStore()
const store = useStickerStore()
const { cancelPack } = useSticker()
const making = ref(false)

const sorts = [
  { value: "popular", label: "sticker.sortPopular" },
  { value: "latest", label: "sticker.sortLatest" },
] as const
type Sort = (typeof sorts)[number]["value"]
const statusKeys: Record<StickerStatus, MessageKey> = {
  0: "sticker.status0",
  1: "sticker.status1",
  2: "sticker.status2",
  3: "sticker.status3",
}
const sort = computed<Sort>(() => (route.query.sort === "latest" ? "latest" : "popular"))
const page = computed(() => (/^[1-9]\d{0,5}$/.test(String(route.query.page ?? "")) ? Number(route.query.page) : 1))
const linkTo = (nextSort: Sort, nextPage: number) => ({
  path: "/sticker",
  query: { ...(nextSort === "latest" ? { sort: nextSort } : {}), ...(nextPage > 1 ? { page: nextPage } : {}) },
})

const { data, refresh } = await useFetch<Resp<StickerListResult>>("/sticker/list", {
  baseURL: config.public.apiBase,
  query: computed(() => ({ sort: sort.value, page: page.value })),
})
const list = computed(() => (data.value?.success ? data.value.result : null))
const pageCount = computed(() => Math.max(1, Math.ceil((list.value?.total ?? 0) / LIMIT)))
const canMake = computed(() => auth.user.uid === 1 || auth.user.level >= (list.value?.minLevel ?? 9))
const made = computed(() => store.mine?.made ?? [])
const owned = computed(() => new Set(store.packs.map((pack) => pack.uid)))

const reload = async () => {
  making.value = false
  await Promise.all([store.load(true), refresh()])
}
const acquire = async (pack: StickerPack) => {
  if (!auth.isLoggedIn) return navigateTo({ path: "/auth/login", query: { redirect: route.fullPath } })
  await store.acquire(pack)
}
const cancel = async (uid: number) => {
  try {
    const response = await cancelPack(uid)
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    await store.load(true)
  } catch (e) {
    toast.error(apiErrorText(e, t))
  }
}
onMounted(() => store.load())
watch(() => auth.user.uid, () => store.load())

usePageSeo(() => ({ title: t("sticker.title"), description: t("sticker.pageDesc"), image: "", path: "/sticker", type: "website" }))
</script>
