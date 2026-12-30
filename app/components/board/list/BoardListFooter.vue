<template>
  <footer class="flex flex-col items-center justify-between gap-5 sm:flex-row">
    <BoardPager />
    <form class="flex w-full max-w-md items-center gap-2" @submit.prevent="searchPost">
      <CommonVSelect v-model="option" :options="searchOptions" :placeholder="t('board.searchCriteria')" class="w-32 shrink-0" />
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
import { SearchIcon } from "lucide-vue-next"
import { useNuboListContext } from "~/providers/contexts/list"
import { SEARCH } from "~/types/board"
import BoardPager from "./BoardPager.vue"

// 쪽 이동과 검색. photos는 사진 게시판이면 사진 설명 검색을 더한다.
const props = defineProps<{ photos?: boolean }>()
const { t } = useI18n()
const { keyword, option, searchPost } = useNuboListContext()
const searchOptions = computed(() => [
  { label: t("search.optionTitle"), value: SEARCH.TITLE },
  { label: t("search.optionAll"), value: SEARCH.TITLE_CONTENT },
  { label: t("search.optionContent"), value: SEARCH.CONTENT },
  { label: t("search.optionComment"), value: SEARCH.COMMENT },
  { label: t("search.optionWriter"), value: SEARCH.WRITER },
  { label: t("search.optionTag"), value: SEARCH.TAG },
  ...(props.photos ? [{ label: t("search.optionImage"), value: SEARCH.IMAGEDESC }] : []),
])
</script>
