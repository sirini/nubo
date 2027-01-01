<template>
  <section class="bbs-desk border-b-2 border-foreground" aria-labelledby="bbs-menu-title">
    <div class="mx-auto max-w-[84rem] px-4 py-8 sm:px-6 sm:py-12">
      <div class="bbs-window">
        <div class="bbs-titlebar">
          <h2 id="bbs-menu-title" class="bbs-pixel break-keep text-center text-[22px] font-bold leading-snug">{{ title }}</h2>
        </div>

        <ol class="grid grid-cols-[minmax(0,1fr)] gap-x-8 p-3 sm:p-5 md:grid-cols-[repeat(2,minmax(0,1fr))]">
          <li v-for="(target, index) in targets" :key="target.to">
            <NuxtLink
              :to="target.to"
              class="bbs-row flex items-center gap-3 px-2 py-2.5"
            >
              <span class="bbs-pixel w-8 shrink-0 text-right text-[22px] font-bold leading-none tabular-nums">{{ index + 1 }}.</span>
              <PixelIcon :name="target.icon" class="size-8!" />
              <span class="min-w-0 truncate text-lg font-semibold sm:shrink-0">{{ target.label }}</span>
              <span class="hidden min-w-0 flex-1 truncate text-sm text-muted-foreground sm:block">{{ target.info }}</span>
            </NuxtLink>
          </li>
        </ol>

        <form class="flex flex-wrap items-center gap-x-3 gap-y-2 border-t-2 border-foreground px-5 py-4" @submit.prevent="run">
          <label for="bbs-menu-prompt" class="bbs-pixel text-[22px] font-bold leading-none">{{ t("bbsSkin.prompt") }}&gt;</label>
          <input
            id="bbs-menu-prompt"
            v-model="line"
            type="text"
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
            class="h-10 w-40 border-b-2 border-(--bbs-line) bg-transparent text-lg caret-(--bbs-cursor) outline-none focus:border-(--bbs-cursor)"
            :aria-describedby="'bbs-menu-hint'"
          />
          <p id="bbs-menu-hint" class="text-sm text-muted-foreground" role="status">{{ message || t("bbsSkin.menuHint") }}</p>
          <ClientOnly><time class="bbs-pixel ml-auto hidden text-[11px] text-muted-foreground lg:block">{{ today }}</time></ClientOnly>
        </form>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useNuboLayoutContext } from "~/providers/contexts/layout"
import PixelIcon from "~/components/pixel/PixelIcon.vue"
import { parseBbsCommand } from "~/utils/bbsCommand"
import { boardIcon, linkIcon } from "~/utils/pixelIcons"

defineProps<{ title: string }>()

const { t, locale } = useI18n()
const { menus, search, searchKeyword, siteLinks } = useNuboLayoutContext()

const targets = computed(() => [
  ...menus.value
    .flatMap((group) => group.boards)
    .map((board) => ({
      to: `/board/${board.id}/page/1`,
      label: recoverChars(board.name),
      word: board.id,
      info: recoverChars(board.info),
      icon: boardIcon(board.type),
    })),
  ...siteLinks.value.map((link) => ({ to: link.to, label: link.label, word: link.to.replace(/^\//, ""), info: "", icon: linkIcon(link.to) })),
])

const line = ref("")
const message = ref("")
const run = async () => {
  const command = parseBbsCommand(line.value, targets.value)
  message.value = ""
  if (command.kind === "go") await navigateTo(command.to, { external: /^https?:/.test(command.to) })
  else if (command.kind === "search") {
    searchKeyword.value = command.keyword
    search(new Event("submit"))
  } else {
    message.value = command.kind === "unknown" ? t("bbsSkin.commandUnknown", { word: command.word }) : t("bbsSkin.commandEmpty")
  }
}

const today = ref("")
onMounted(() => {
  today.value = new Intl.DateTimeFormat(locale.value, { dateStyle: "full" }).format(new Date())
})
</script>
