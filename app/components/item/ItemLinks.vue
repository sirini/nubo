<template>
  <section v-if="view.items?.length" class="my-6" :aria-label="t('item.linksTitle')">
    <h2 class="nubo-section-title mb-3">{{ t("item.linksTitle") }}</h2>
    <div class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-2">
      <NuxtLink
        v-for="item in view.items"
        :key="item.uid"
        :to="`/item/${item.slug}`"
        class="flex items-center gap-3 rounded-xl border border-border/80 bg-card p-3 transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ItemThumb :image="item.image" class="size-12" />
        <span class="min-w-0">
          <span class="block truncate text-sm font-medium text-foreground">{{ itemTitle(item) }}</span>
          <span class="mt-0.5 block text-xs text-muted-foreground">{{ t("item.linksHint") }}</span>
        </span>
      </NuxtLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useNuboViewContext } from "~/providers/contexts/view"
import { itemTitle } from "~/utils/item"
import ItemThumb from "./ItemThumb.vue"

const { t } = useI18n()
const { view } = useNuboViewContext()
</script>
