<template>
  <main class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
    <NuxtLink to="/item" class="mb-5 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
      <ArrowLeftIcon class="size-3.5" /> {{ t("item.listTitle") }}
    </NuxtLink>

    <template v-if="result">
      <header class="grid gap-6 rounded-xl border border-border/80 bg-card p-5 sm:grid-cols-[14rem_1fr] sm:p-7">
        <ItemThumb :image="result.item.image" class="aspect-square w-full max-w-56" />
        <div class="min-w-0">
          <p class="text-sm text-muted-foreground">
            <NuxtLink :to="{ path: '/item', query: { kind: result.item.kind.uid } }" class="hover:underline">{{ recoverChars(result.item.kind.name) }}</NuxtLink>
          </p>
          <h1 class="nubo-page-title mt-1">{{ title }}</h1>
          <p v-if="result.item.summary" class="mt-3 whitespace-pre-line text-sm leading-6 text-muted-foreground">{{ recoverChars(result.item.summary) }}</p>
          <dl v-if="result.item.attributes?.length" class="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-sm">
            <template v-for="attribute in result.item.attributes" :key="attribute.name">
              <dt class="text-muted-foreground">{{ recoverChars(attribute.name) }}</dt>
              <dd>{{ recoverChars(attribute.value) }}</dd>
            </template>
          </dl>
          <a
            v-if="result.item.officialUrl"
            :href="result.item.officialUrl"
            target="_blank"
            rel="nofollow noopener"
            class="mt-4 inline-flex items-center gap-1.5 text-sm underline underline-offset-4 hover:text-muted-foreground"
          >
            {{ t("item.officialPage") }} <ExternalLinkIcon class="size-3.5" />
          </a>
        </div>
      </header>

      <div v-if="prices.length" class="mt-4 grid gap-4 sm:grid-cols-2">
        <section v-for="price in prices" :key="price.label" class="rounded-xl border border-border/80 bg-card p-5">
          <h2 class="text-sm font-semibold">{{ price.label }}</h2>
          <p class="mt-2 text-xl font-semibold tabular-nums">{{ formatMoney(Math.round(price.summary.avg), price.summary.currency, locale) }}</p>
          <p class="mt-1 text-xs leading-5 text-muted-foreground">
            {{ t("item.priceRange", {
              min: formatMoney(price.summary.min, price.summary.currency, locale),
              max: formatMoney(price.summary.max, price.summary.currency, locale),
              count: price.summary.count,
            }) }}
          </p>
        </section>
      </div>

      <ItemReviews :key="result.item.uid" class="mt-10" :item="result.item" />

      <section v-if="result.photos?.length" class="mt-10">
        <h2 class="nubo-section-title mb-3">{{ t("item.photos") }}</h2>
        <ul class="grid grid-cols-3 gap-2 sm:grid-cols-6">
          <li v-for="photo in result.photos" :key="photo.path">
            <NuxtLink :to="`/board/${photo.boardId}/${photo.postUid}`" class="block aspect-square overflow-hidden rounded-lg border border-border/70 bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <img :src="photo.path" :alt="recoverChars(photo.title)" loading="lazy" class="size-full object-cover" />
            </NuxtLink>
          </li>
        </ul>
      </section>

      <div class="mt-10 space-y-10">
        <ItemPosts v-for="section in sections" :key="`${result.item.uid}-${section}`" :item-uid="result.item.uid" :section="section" :total="result.counts[section] ?? 0" />
        <p v-if="!hasPosts" class="rounded-xl border border-dashed border-border/80 py-14 text-center text-sm leading-6 text-muted-foreground">{{ t("item.noPosts") }}</p>
      </div>
      <SuggestionBox
        :key="result.item.slug" class="mt-10" :target="`/item/${result.item.slug}`" :name="itemTitle(result.item)"
        :heading="t('suggestion.itemTitle')" :desc="t('suggestion.itemDesc')" :kinds="[SUGGESTION_KIND.FIX]"
      />
    </template>
    <p v-else class="rounded-xl border border-dashed border-border/80 py-20 text-center text-sm text-muted-foreground">{{ t("apiError.itemMissing") }}</p>
  </main>
</template>

<script setup lang="ts">
import { ArrowLeftIcon, ExternalLinkIcon } from "lucide-vue-next"
import ItemPosts from "~/components/item/ItemPosts.vue"
import ItemReviews from "~/components/item/ItemReviews.vue"
import ItemThumb from "~/components/item/ItemThumb.vue"
import SuggestionBox from "~/components/suggestion/SuggestionBox.vue"
import type { Resp } from "~/types/common"
import type { ItemSection, ItemViewResult } from "~/types/item"
import { SUGGESTION_KIND } from "~/types/suggestion"
import { itemTitle } from "~/utils/item"
import { formatMoney } from "~/utils/trade"

const { t, locale } = useI18n()
const route = useRoute()
const config = useRuntimeConfig()
const slug = String(route.params.slug || "")
const sections: ItemSection[] = ["deal", "trade", "talk"]
const { data } = await useFetch<Resp<ItemViewResult>>("/item/view", {
  key: `item-view-${slug}`,
  baseURL: config.public.apiBase,
  query: { slug },
})
const result = computed(() => (data.value?.success && data.value.result?.item ? data.value.result : null))

// 다른 아이템으로 합쳐진 예전 주소는 새 주소로 영구 이동한다.
if (data.value?.success && data.value.result?.redirect) {
  await navigateTo(`/item/${data.value.result.redirect}`, { redirectCode: 301, replace: true })
} else if (!result.value && import.meta.server) {
  const event = useRequestEvent()
  if (event) setResponseStatus(event, 404)
}

const title = computed(() => (result.value ? itemTitle(result.value.item) : ""))
const hasPosts = computed(() => sections.some((section) => (result.value?.counts[section] ?? 0) > 0))
const prices = computed(() =>
  [
    { label: t("item.usedPrice"), summary: result.value?.used },
    { label: t("item.dealPrice"), summary: result.value?.deal },
  ].flatMap(({ label, summary }) => (summary && summary.count > 0 ? [{ label, summary }] : [])),
)

usePageSeo(() =>
  result.value && !result.value.redirect
    ? {
        title: title.value,
        description: summarizeHtml(result.value.item.summary) || t("item.seoDesc", { name: title.value }),
        image: result.value.item.image,
        path: `/item/${encodeURIComponent(result.value.item.slug)}`,
        type: "website",
        parents: [{ name: t("item.listTitle"), path: "/item" }],
      }
    : null,
)
</script>
