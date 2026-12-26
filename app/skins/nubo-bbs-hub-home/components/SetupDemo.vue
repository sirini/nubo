<template>
  <div>
    <div class="grid gap-4 lg:grid-cols-[18.5rem_minmax(0,1fr)]">
      <form class="border-2 border-foreground p-4 sm:p-5" :aria-label="t('bbsHub.demoTitle')" @submit.prevent>
        <p class="bbs-pixel text-[11px] font-bold text-(--bbs-cursor)">● {{ t("bbsHub.demoTitle") }}</p>

        <label for="demo-name" class="mt-5 block text-sm font-semibold">1. {{ t("bbsHub.demoName") }}</label>
        <input
          id="demo-name"
          v-model="name"
          type="text"
          maxlength="16"
          autocomplete="off"
          spellcheck="false"
          class="mt-1.5 h-10 w-full border-b-2 border-(--bbs-line) bg-transparent text-lg font-semibold caret-(--bbs-cursor) outline-none focus:border-(--bbs-cursor)"
        />

        <fieldset class="mt-5">
          <legend class="text-sm font-semibold">2. {{ t("bbsHub.demoBoards") }}</legend>
          <div class="mt-1.5 grid grid-cols-2 gap-x-2">
            <label v-for="board in BOARDS" :key="board.key" class="demo-option">
              <input v-model="boards" type="checkbox" :value="board.key" class="sr-only" :disabled="boards.length === 1 && boards.includes(board.key)" />
              <span class="bbs-pixel text-[11px]" aria-hidden="true">[{{ boards.includes(board.key) ? "x" : " " }}]</span>
              {{ t(board.name) }}
            </label>
          </div>
        </fieldset>

        <fieldset class="mt-5">
          <legend class="text-sm font-semibold">3. {{ t("bbsHub.demoSkin") }}</legend>
          <div class="mt-1.5 grid grid-cols-2 gap-x-2">
            <label v-for="item in SKINS" :key="item.key" class="demo-option">
              <input v-model="skin" type="radio" name="demo-skin" :value="item.key" class="sr-only" />
              <span class="bbs-pixel text-[11px]" aria-hidden="true">({{ skin === item.key ? "•" : " " }})</span>
              {{ t(item.name) }}
            </label>
          </div>
        </fieldset>
      </form>

      <SetupPreview :name="name.trim() || t('bbsHub.demoNameDefault')" :boards="shown" :skin="skin" />
    </div>
    <p class="mt-3 max-w-[52em] break-keep text-sm leading-6 text-muted-foreground">{{ t("bbsHub.demoNote") }}</p>
  </div>
</template>

<script setup lang="ts">
import type { MessageKey } from "~/locales"
import SetupPreview from "./SetupPreview.vue"

export type DemoBoard = { key: string; name: MessageKey; sample?: MessageKey }
const BOARDS: DemoBoard[] = [
  { key: "talk", name: "hub.blockTalk" },
  { key: "photo", name: "hub.blockPhoto" },
  { key: "blog", name: "hub.blockBlog" },
  { key: "trade", name: "hub.blockTrade", sample: "hub.sampleTrade" },
  { key: "deal", name: "hub.blockDeal", sample: "hub.sampleDeal" },
  { key: "news", name: "bbsHub.blockNews" },
]
const SKINS: { key: string; name: MessageKey }[] = [
  { key: "minimal", name: "bbsHub.skinMinimal" },
  { key: "block", name: "bbsHub.skinBlock" },
  { key: "exhibit", name: "bbsHub.skinExhibit" },
  { key: "folio", name: "bbsHub.skinFolio" },
  { key: "bbs", name: "bbsHub.skinBbs" },
]

const { t } = useI18n()
const name = ref(t("bbsHub.demoNameDefault"))
const boards = ref(["talk", "photo", "trade"])
const skin = ref("minimal")
// 고른 순서가 아니라 목록의 순서대로 보여 준다.
const shown = computed(() => BOARDS.filter((board) => boards.value.includes(board.key)))
</script>

<style scoped>
.demo-option {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  padding: 0.3rem 0.375rem;
  font-size: 0.9375rem;
  cursor: pointer;
}
.demo-option:hover,
.demo-option:has(:focus-visible) {
  background: var(--bbs-cursor);
  color: var(--bbs-cursor-on);
}
</style>
