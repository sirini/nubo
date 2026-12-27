<template>
  <main class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
    <header class="mb-6">
      <h1 class="nubo-page-title">{{ t("item.listTitle") }}</h1>
      <p class="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{{ t("item.listDesc") }}</p>
    </header>

    <form class="mb-4 flex max-w-lg gap-2" @submit.prevent="search">
      <Input v-model="keyword" type="search" class="h-9" :aria-label="t('item.search')" :placeholder="t('item.search')" />
      <Button type="submit" variant="outline" size="icon" class="size-9 shrink-0" :aria-label="t('common.search')"><SearchIcon class="size-4" /></Button>
    </form>
    <nav v-if="kinds.length > 1" class="mb-6 flex flex-wrap gap-1.5" :aria-label="t('item.kind')">
      <Button size="sm" class="h-8" :variant="kind === 0 ? 'default' : 'outline'" as-child>
        <NuxtLink :to="linkTo(0, 1)">{{ t("item.allKinds") }}</NuxtLink>
      </Button>
      <Button v-for="entry in kinds" :key="entry.uid" size="sm" class="h-8 gap-1.5" :variant="kind === entry.uid ? 'default' : 'outline'" as-child>
        <NuxtLink :to="linkTo(entry.uid, 1)">{{ recoverChars(entry.name) }} <span class="tabular-nums opacity-70">{{ entry.itemCount }}</span></NuxtLink>
      </Button>
    </nav>

    <ul v-if="items.length" class="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 lg:grid-cols-4">
      <li v-for="item in items" :key="item.uid">
        <NuxtLink :to="`/item/${item.slug}`" class="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background">
          <ItemThumb :image="item.image" class="aspect-square w-full rounded-xl" />
          <h2 class="mt-3 line-clamp-2 break-keep text-sm font-medium leading-5 group-hover:underline">{{ itemTitle(item) }}</h2>
          <p class="nubo-meta mt-1">{{ recoverChars(item.kind.name) }} · {{ t("item.postCount", { count: item.postCount }) }}</p>
        </NuxtLink>
      </li>
    </ul>
    <p v-else class="rounded-xl border border-dashed border-border/80 py-16 text-center text-sm text-muted-foreground">{{ t("item.empty") }}</p>

    <nav v-if="pageCount > 1" class="mt-8 flex items-center justify-center gap-2" :aria-label="t('board.pagination')">
      <Button v-if="page > 1" variant="outline" size="sm" class="h-8" as-child><NuxtLink :to="linkTo(kind, page - 1)">{{ t("board.prevPage") }}</NuxtLink></Button>
      <span class="nubo-meta">{{ page }} / {{ pageCount }}</span>
      <Button v-if="page < pageCount" variant="outline" size="sm" class="h-8" as-child><NuxtLink :to="linkTo(kind, page + 1)">{{ t("board.nextPage") }}</NuxtLink></Button>
    </nav>
  </main>
</template>

<script setup lang="ts">
import { SearchIcon } from "lucide-vue-next"
import ItemThumb from "~/components/item/ItemThumb.vue"
import type { Resp } from "~/types/common"
import type { ItemListResult } from "~/types/item"
import { itemTitle } from "~/utils/item"

const LIMIT = 24
const { t } = useI18n()
const route = useRoute()
const config = useRuntimeConfig()
const { kinds, loadKinds } = useItemKinds()

const whole = (value: unknown) => (/^\d{1,9}$/.test(String(value ?? "")) ? Number(value) : 0)
const kind = computed(() => whole(route.query.kind))
const page = computed(() => Math.max(1, whole(route.query.page)))
const searched = computed(() => String(route.query.keyword ?? "").slice(0, 100))
const keyword = ref(searched.value)
watch(searched, (value) => (keyword.value = value))

const [{ data }] = await Promise.all([
  useFetch<Resp<ItemListResult>>("/item/list", {
    baseURL: config.public.apiBase,
    query: computed(() => ({ kind: kind.value, keyword: searched.value, page: page.value, limit: LIMIT })),
  }),
  loadKinds(),
])
// 아이템 기능을 끈 사이트에서는 이 주소가 없다.
if (data.value && !data.value.success) throw createError({ statusCode: 404, statusMessage: "Not Found", fatal: true })
const items = computed(() => (data.value?.success ? (data.value.result?.items ?? []) : []))
const pageCount = computed(() => Math.max(1, Math.ceil((data.value?.result?.total ?? 0) / LIMIT)))

const linkTo = (nextKind: number, nextPage: number, nextKeyword = searched.value) => ({
  path: "/item",
  query: {
    ...(nextKind ? { kind: nextKind } : {}),
    ...(nextKeyword ? { keyword: nextKeyword } : {}),
    ...(nextPage > 1 ? { page: nextPage } : {}),
  },
})
const search = () => navigateTo(linkTo(kind.value, 1, keyword.value.trim()))

usePageSeo(() => ({
  title: t("item.listTitle"),
  description: t("item.listDesc"),
  image: "",
  path: "/item",
  type: "website",
}))
</script>
