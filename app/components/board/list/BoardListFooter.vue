<template>
  <footer class="mt-8 flex flex-col items-center justify-between gap-5 sm:flex-row">
    <nav class="flex items-center gap-2" :aria-label="t('board.pagination')">
      <Button v-if="page > 1" variant="outline" size="sm" class="h-8 gap-1" as-child>
        <NuxtLink :to="setPagingUrl(page - 1)"><ChevronLeftIcon class="size-4" /> {{ t("board.prevPage") }}</NuxtLink>
      </Button>
      <span class="nubo-meta min-w-16 text-center">{{ page }} / {{ pageCount }}</span>
      <Button v-if="page < pageCount" variant="outline" size="sm" class="h-8 gap-1" as-child>
        <NuxtLink :to="setPagingUrl(page + 1)">{{ t("board.nextPage") }} <ChevronRightIcon class="size-4" /></NuxtLink>
      </Button>
    </nav>

    <form class="flex w-full max-w-md items-center gap-2" @submit.prevent="searchPost">
      <CommonVSelect v-model="option" :options="searchOptions" :placeholder="t('board.searchCriteria')" class="w-28 shrink-0" />
      <Input
        v-model="keyword"
        type="search"
        :aria-label="t('board.searchAriaBoard')"
        :placeholder="t('board.searchPlaceholder')"
        class="h-9"
      />
      <Button type="submit" variant="outline" size="icon" class="size-9 shrink-0" :aria-label="t('common.search')">
        <SearchIcon class="size-4" />
      </Button>
    </form>
  </footer>
</template>

<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon, SearchIcon } from "lucide-vue-next"
import { useNuboListContext } from "~/providers/contexts/list"
import { SEARCH } from "~/types/board"

const { t } = useI18n()
const { config, keyword, option, page, searchPost, setPagingUrl, totalPostCount } = useNuboListContext()
const pageCount = computed(() =>
  Math.max(1, Math.ceil(totalPostCount.value / Math.max(1, config.value.rowCount))),
)
const searchOptions = computed(() => [
  { label: t("search.optionTitle"), value: SEARCH.TITLE },
  { label: t("search.optionContent"), value: SEARCH.CONTENT },
  { label: t("search.optionWriter"), value: SEARCH.WRITER },
  { label: t("search.optionTag"), value: SEARCH.TAG },
])
</script>
