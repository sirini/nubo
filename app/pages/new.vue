<template>
  <main class="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
    <header class="mb-5">
      <h1 class="nubo-page-title">{{ t("feed.title") }}</h1>
      <p class="mt-2 text-sm leading-6 text-muted-foreground">{{ t("feed.desc") }}</p>
    </header>
    <nav class="mb-2 flex gap-1.5 border-b border-border/70 pb-4" :aria-label="t('feed.kind')">
      <Button v-for="entry in kinds" :key="entry.kind" size="sm" class="h-8" :variant="kind === entry.kind ? 'default' : 'outline'" as-child>
        <NuxtLink :to="entry.to" :aria-current="kind === entry.kind ? 'page' : undefined">{{ entry.label }}</NuxtLink>
      </Button>
    </nav>
    <FeedList :kind="kind" :first="first" show-writer />
  </main>
</template>

<script setup lang="ts">
import FeedList from "~/components/feed/FeedList.vue"
import type { Resp } from "~/types/common"
import type { FeedKind, FeedList as Feed } from "~/types/feed"
import { emptyFeed } from "~/utils/feed"

const { t } = useI18n()
const route = useRoute()
const loadPage = usePageData()
const kind = computed<FeedKind>(() => (route.query.kind === "comments" ? "comments" : "posts"))
const kinds = computed(() => [
  { kind: "posts" as const, label: t("feed.posts"), to: "/new" },
  { kind: "comments" as const, label: t("feed.comments"), to: "/new?kind=comments" },
])
const first = shallowRef<Feed>(emptyFeed())
const load = async () => {
  const wanted = kind.value
  const response = await loadPage<Resp<Feed>>("/home/feed", { kind: wanted, userUid: 0, before: 0 })
  if (wanted === kind.value) first.value = response?.success ? response.result : emptyFeed()
}
await load()
watch(kind, load)

usePageSeo(() => ({ title: t("feed.title"), description: t("feed.desc"), image: "", path: "/new", type: "website" }))
</script>
