<template>
  <nav class="flex items-center gap-0.5" :aria-label="t('board.pagination')">
    <NuxtLink v-if="page > 1" :to="setPagingUrl(page - 1)" :class="item" :aria-label="t('board.prevPage')" rel="prev"><ChevronLeftIcon class="size-4" /></NuxtLink>
    <template v-if="(numbers[0] ?? 1) > 1">
      <NuxtLink :to="setPagingUrl(1)" :class="[item, 'hidden sm:inline-flex']">1</NuxtLink>
      <span v-if="(numbers[0] ?? 1) > 2" class="hidden px-1 text-muted-foreground sm:inline" aria-hidden="true">…</span>
    </template>
    <NuxtLink
      v-for="number in numbers"
      :key="number"
      :to="setPagingUrl(number)"
      :class="[item, number === page && 'bg-foreground font-semibold text-background hover:bg-foreground hover:text-background']"
      :aria-current="number === page ? 'page' : undefined"
      :aria-label="t('board.pageNumber', { page: number })"
    >{{ number }}</NuxtLink>
    <template v-if="last < pageCount">
      <span v-if="last < pageCount - 1" class="hidden px-1 text-muted-foreground sm:inline" aria-hidden="true">…</span>
      <NuxtLink :to="setPagingUrl(pageCount)" :class="[item, 'hidden sm:inline-flex']" :aria-label="t('board.pageNumber', { page: pageCount })">{{ pageCount }}</NuxtLink>
    </template>
    <NuxtLink v-if="page < pageCount" :to="setPagingUrl(page + 1)" :class="item" :aria-label="t('board.nextPage')" rel="next"><ChevronRightIcon class="size-4" /></NuxtLink>
  </nav>
</template>

<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-vue-next"
import { useNuboListContext } from "~/providers/contexts/list"

const { t } = useI18n()
const { page, pageCount, setPagingUrl } = useNuboListContext()
const numbers = computed(() => pageNumbers(page.value, pageCount.value))
const last = computed(() => numbers.value.at(-1) ?? 1)
const item =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-md px-1.5 text-sm tabular-nums text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
</script>
