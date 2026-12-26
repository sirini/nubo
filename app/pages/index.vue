<template>
  <component :is="selectedSkin" />
</template>

<script setup lang="ts">
import "vue-sonner/style.css"
import { nuboHomeKey } from "~/providers/contexts/home"
import { useHomeProvider } from "~/providers/home"
import { SEARCH, type Search } from "~/types/board"
import { siteInfo } from "~/utils/siteSeo"

const { settings } = useSkins()
const home = useHomeStore()
const modules = import.meta.glob("~/skins/*/Home.vue")
const selectedSkin = getSkin(modules, () => settings.value.home, "nubo-minimal-home")

home.option = SEARCH.TITLE as Search
home.keyword = ""
// SSR에서 직렬화한 피드를 hydration 도중 다시 비우거나 재요청하지 않습니다.
if (!useNuxtApp().isHydrating || !home.initialized) {
  await home.getInitLatestPosts({ reset: true })
}

// 스킨이 usePageSeo를 직접 부르면 그 값이 이 기본값을 덮어쓴다.
const { t } = useI18n()
const site = siteInfo(useRuntimeConfig().public)
const boardNames = computed(() => home.menus.flatMap((group) => group.boards.map((board) => recoverChars(board.name))).join(", "))
usePageSeo(() => ({
  title: site.tagline || site.title,
  description: site.description || (boardNames.value ? t("home.seoDesc", { title: site.title, boards: boardNames.value }) : ""),
  image: "",
  path: "/",
  type: "website",
}))

provide(nuboHomeKey, useHomeProvider())
</script>
