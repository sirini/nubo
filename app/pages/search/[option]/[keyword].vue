<template>
  <component :is="selectedSkin" />
</template>

<script setup lang="ts">
import "vue-sonner/style.css"
import { nuboHomeKey } from "~/providers/contexts/home"
import { useHomeProvider } from "~/providers/home"
import type { Search } from "~/types/board"
import { SEARCH } from "~/types/board"

const route = useRoute()
const { settings } = useSkins()
const home = useHomeStore()

const modules = import.meta.glob("~/skins/*/Home.vue")
const selectedSkin = getSkin(modules, () => settings.value.home, "nubo-minimal-home")

const option = computed(() => route.params.option as string)
const keyword = computed(() => route.params.keyword as string)

home.option = (home.options[option.value] || SEARCH.TITLE) as Search
home.keyword = keyword.value

if (!useNuxtApp().isHydrating || !home.initialized) {
  await home.getInitLatestPosts({ reset: true })
}

const event = useRequestEvent()
// 덜 찾은 화면은 다른 방문자에게 다시 보내지 않는다.
if (event && home.isSearching) event.context.unfinishedPage = true

const search = new AbortController()
onMounted(() => void home.continueSearch(search.signal))
onBeforeUnmount(() => search.abort())

provide(nuboHomeKey, useHomeProvider())
</script>
