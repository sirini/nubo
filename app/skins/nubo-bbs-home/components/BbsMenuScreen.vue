<template>
  <section class="bbs-screen" aria-labelledby="bbs-menu-title">
    <div class="mx-auto max-w-[84rem] px-4 py-10 sm:px-6 sm:py-14">
      <div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b-2 border-foreground pb-3">
        <h2 id="bbs-menu-title" class="bbs-pixel text-[22px] font-bold leading-snug sm:text-[33px]">{{ title }}</h2>
        <ClientOnly><time class="bbs-pixel text-[11px] text-muted-foreground">{{ today }}</time></ClientOnly>
      </div>

      <ol class="grid gap-x-12 py-4 md:grid-cols-2">
        <li v-for="(target, index) in targets" :key="target.to">
          <NuxtLink
            :to="target.to"
            class="group flex items-baseline gap-3 px-2 py-2 hover:bg-(--bbs-cursor) hover:text-(--bbs-cursor-on) focus-visible:bg-(--bbs-cursor) focus-visible:text-(--bbs-cursor-on) focus-visible:outline-none"
          >
            <span class="bbs-pixel w-8 shrink-0 text-right text-[22px] font-bold leading-none tabular-nums">{{ index + 1 }}.</span>
            <span class="shrink-0 text-lg font-semibold">{{ target.label }}</span>
            <span class="min-w-0 flex-1 truncate text-sm text-muted-foreground group-hover:text-(--bbs-cursor-on) group-focus-visible:text-(--bbs-cursor-on)">{{ target.info }}</span>
          </NuxtLink>
        </li>
      </ol>

      <form class="flex flex-wrap items-center gap-x-3 gap-y-2 border-t-2 border-foreground pt-4" @submit.prevent="run">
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
      </form>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useNuboLayoutContext } from "~/providers/contexts/layout"
import { parseBbsCommand } from "~/utils/bbsCommand"

defineProps<{ title: string }>()

const { t, locale } = useI18n()
const router = useRouter()
const { menus, search, searchKeyword, siteLinks } = useNuboLayoutContext()

const targets = computed(() => [
  ...menus.value
    .flatMap((group) => group.boards)
    .map((board) => ({
      to: `/board/${board.id}/page/1`,
      label: recoverChars(board.name),
      word: board.id,
      info: recoverChars(board.info),
    })),
  ...siteLinks.value.map((link) => ({ to: link.to, label: link.label, word: link.to.replace(/^\//, ""), info: "" })),
])

const line = ref("")
const message = ref("")
const run = async () => {
  const command = parseBbsCommand(line.value, targets.value)
  message.value = ""
  if (command.kind === "go") await router.push(command.to)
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
