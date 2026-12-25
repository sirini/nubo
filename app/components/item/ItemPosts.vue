<template>
  <section v-if="total > 0 && posts.length" :aria-labelledby="`item-section-${section}`">
    <h2 :id="`item-section-${section}`" class="nubo-section-title mb-3">
      {{ t(titles[section]) }} <span class="nubo-meta ml-1">{{ num(total) }}</span>
    </h2>
    <div class="divide-y divide-border/70 overflow-hidden rounded-xl border border-border/80 bg-card">
      <ItemPostCard v-for="post in posts" :key="post.uid" :post="post" />
    </div>
    <div v-if="posts.length < total && !finished" class="mt-3 text-center">
      <Button variant="outline" size="sm" :disabled="loading" @click="more"><Spinner v-if="loading" />{{ t("item.more") }}</Button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import type { MessageKey } from "~/locales"
import type { Resp } from "~/types/common"
import type { HomePostItem } from "~/types/home"
import type { ItemSection } from "~/types/item"
import ItemPostCard from "./ItemPostCard.vue"

const BUNCH = 10
const props = defineProps<{ itemUid: number; section: ItemSection; total: number }>()
const { t } = useI18n()
const config = useRuntimeConfig()
const titles: Record<ItemSection, MessageKey> = {
  talk: "item.sectionTalk",
  trade: "item.sectionTrade",
  deal: "item.sectionDeal",
}
const loading = ref(false)
const finished = ref(false)
const added = ref<HomePostItem[]>([])
const { data } = await useFetch<Resp<HomePostItem[]>>("/item/posts", {
  key: `item-posts-${props.itemUid}-${props.section}`,
  baseURL: config.public.apiBase,
  query: { itemUid: props.itemUid, section: props.section, sinceUid: 0, bunch: BUNCH },
  immediate: props.total > 0,
})
const posts = computed(() => [...(data.value?.result ?? []), ...added.value])

const more = async () => {
  const last = posts.value.at(-1)
  if (!last) return
  loading.value = true
  try {
    const response = await useItem().loadItemPosts(props.itemUid, props.section, last.uid, BUNCH)
    if (!response.success) {
      toast.error(apiErrorText(response.error, t))
      return
    }
    added.value.push(...response.result)
    finished.value = response.result.length < BUNCH
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    loading.value = false
  }
}
</script>
