<template>
  <Dialog v-model:open="open">
    <DialogTrigger as-child>
      <button
        type="button"
        class="bbs-pixel inline-flex h-8 items-center gap-2 border border-border px-2.5 text-[11px] text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        :aria-label="t('bbsSkin.commandOpen')"
      >
        <span class="font-bold text-foreground">GO&gt;</span>
        <span class="hidden sm:inline">{{ t("bbsSkin.commandShort") }}</span>
        <kbd class="hidden font-[inherit] lg:inline">/</kbd>
      </button>
    </DialogTrigger>

    <DialogContent class="bbs-screen gap-0 overflow-hidden border-2 border-foreground p-0 sm:max-w-xl" @open-auto-focus.prevent="input?.focus()">
      <DialogHeader class="border-b border-border px-5 py-3 text-left">
        <DialogTitle class="bbs-pixel text-[22px] font-bold leading-snug">{{ t("bbsSkin.commandTitle") }}</DialogTitle>
        <DialogDescription class="text-sm text-muted-foreground">{{ t("bbsSkin.commandHelp") }}</DialogDescription>
      </DialogHeader>

      <ol class="max-h-[46dvh] overflow-y-auto py-2" :aria-label="t('nav.mainMenu')">
        <li v-for="(target, index) in targets" :key="target.to">
          <button
            type="button"
            tabindex="-1"
            class="flex w-full items-baseline gap-3 px-5 py-1.5 text-left focus-visible:outline-none"
            :class="index === cursor ? 'bg-(--bbs-cursor) text-(--bbs-cursor-on)' : ''"
            @mousemove="cursor = index"
            @click="go(target.to)"
          >
            <span class="bbs-pixel w-7 shrink-0 text-right text-[11px] tabular-nums">{{ index + 1 }}.</span>
            <span class="min-w-0 flex-1 truncate font-semibold">{{ target.label }}</span>
            <span class="bbs-pixel shrink-0 text-[11px] opacity-80">go {{ target.word }}</span>
          </button>
        </li>
      </ol>

      <form class="flex items-center gap-3 border-t border-border px-5 py-3" @submit.prevent="run">
        <label for="bbs-command" class="bbs-pixel shrink-0 text-[22px] font-bold leading-none">{{ t("bbsSkin.prompt") }}&gt;</label>
        <input
          id="bbs-command"
          ref="input"
          v-model="line"
          type="text"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          class="min-w-0 flex-1 bg-transparent py-1.5 text-lg caret-(--bbs-cursor) outline-none placeholder:text-muted-foreground"
          :placeholder="t('bbsSkin.commandPlaceholder')"
          @keydown.down.prevent="move(1)"
          @keydown.up.prevent="move(-1)"
        />
        <Button type="submit" size="sm">{{ t("bbsSkin.run") }}</Button>
      </form>
      <p v-if="message" class="border-t border-border px-5 py-2 text-sm" role="status">{{ message }}</p>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { useNuboLayoutContext } from "~/providers/contexts/layout"
import { parseBbsCommand } from "~/utils/bbsCommand"

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const { menus, search, searchKeyword, siteLinks } = useNuboLayoutContext()

const open = ref(false)
const line = ref("")
const cursor = ref(-1)
const message = ref("")
const input = ref<HTMLInputElement | null>(null)

// 번호와 go 낱말로 갈 수 있는 곳. 게시판이 먼저, 그 밖의 화면이 뒤에 온다.
const targets = computed(() => [
  ...menus.value
    .flatMap((group) => group.boards)
    .map((board) => ({ to: `/board/${board.id}/page/1`, label: recoverChars(board.name), word: board.id })),
  ...siteLinks.value.map((link) => ({ to: link.to, label: link.label, word: link.to.replace(/^\//, "") })),
])

const go = async (to: string) => {
  open.value = false
  await router.push(to)
}

const move = (step: number) => {
  const count = targets.value.length
  if (count) cursor.value = (cursor.value + step + count) % count
}

const run = async () => {
  message.value = ""
  const picked = targets.value[cursor.value]
  if (!line.value.trim() && picked) return go(picked.to)

  const boardId = route.path.startsWith("/board/") ? String(route.params.id || "") : ""
  const command = parseBbsCommand(line.value, targets.value, boardId)
  if (command.kind === "go") return go(command.to)
  if (command.kind === "search") {
    searchKeyword.value = command.keyword
    open.value = false
    search(new Event("submit"))
    return
  }
  message.value = command.kind === "unknown" ? t("bbsSkin.commandUnknown", { word: command.word }) : t("bbsSkin.commandEmpty")
}

watch(open, (value) => {
  if (!value) return
  line.value = ""
  cursor.value = -1
  message.value = ""
})

const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))

const onKeydown = (event: KeyboardEvent) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault()
    open.value = !open.value
  } else if (event.key === "/" && !open.value && !typing(event.target) && !event.metaKey && !event.ctrlKey && !event.altKey) {
    event.preventDefault()
    open.value = true
  }
}
onMounted(() => window.addEventListener("keydown", onKeydown))
onBeforeUnmount(() => window.removeEventListener("keydown", onKeydown))
</script>
