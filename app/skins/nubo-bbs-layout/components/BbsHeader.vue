<template>
  <header class="sticky top-0 z-50 border-b-2 border-foreground bg-card text-card-foreground">
    <div class="mx-auto flex h-14 max-w-[84rem] items-center justify-between gap-4 px-4 sm:px-6">
      <div class="flex min-w-0 items-center gap-2 sm:gap-5">
        <div class="md:hidden"><BbsMobileNav /></div>

        <NuxtLink
          to="/"
          class="bbs-pixel flex min-w-0 items-center gap-2 text-[22px] md:shrink-0 font-bold leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <PixelIcon name="computer" class="hidden sm:block" />
          <span class="truncate py-1">{{ siteName }}</span>
        </NuxtLink>

        <nav
          v-if="links.length"
          :aria-label="t('nav.mainMenu')"
          class="hidden min-w-0 items-center md:flex"
        >
          <NuxtLink
            v-for="link in shownLinks"
            :key="link.to"
            :to="link.to"
            class="inline-flex h-8 items-center whitespace-nowrap px-2.5 text-[15px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            :class="
              link.active
                ? 'bg-(--bbs-cursor) text-(--bbs-cursor-on)'
                : 'hover:bg-accent'
            "
            :aria-current="link.active ? 'page' : undefined"
          >
            {{ link.label }}
          </NuxtLink>

          <DropdownMenu v-if="moreLinks.length">
            <DropdownMenuTrigger as-child>
              <button
                type="button"
                class="inline-flex h-8 items-center gap-1 whitespace-nowrap px-2.5 text-[15px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                :class="
                  moreLinks.some((link) => link.active)
                    ? 'bg-(--bbs-cursor) text-(--bbs-cursor-on)'
                    : 'hover:bg-accent'
                "
              >
                {{ t("bbsSkin.more") }} <ChevronDownIcon class="size-3.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" class="min-w-44">
              <DropdownMenuItem v-for="link in moreLinks" :key="link.to" as-child class="cursor-pointer">
                <NuxtLink :to="link.to" :class="link.active ? 'font-semibold' : ''">{{ link.label }}</NuxtLink>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
      </div>

      <div class="flex shrink-0 items-center gap-1.5">
        <BbsCommand />
        <LocaleSwitcher />
        <BbsThemeToggle />
        <UserDailyButton v-if="isLoggedIn" />
        <BbsNotiSheet v-if="isLoggedIn" />
        <BbsAccountMenu />
        <ClientOnly>
          <time class="bbs-pixel ml-2 hidden text-[11px] tabular-nums text-muted-foreground xl:block" :datetime="clock">{{ clock }}</time>
        </ClientOnly>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ChevronDownIcon } from "lucide-vue-next"
import PixelIcon from "~/components/pixel/PixelIcon.vue"
import LocaleSwitcher from "~/components/common/LocaleSwitcher.vue"
import { useNuboLayoutContext } from "~/providers/contexts/layout"
import BbsAccountMenu from "./BbsAccountMenu.vue"
import BbsMobileNav from "./BbsMobileNav.vue"
import BbsNotiSheet from "./BbsNotiSheet.vue"
import BbsThemeToggle from "./BbsThemeToggle.vue"
import BbsCommand from "./BbsCommand.vue"

// 머리줄에 펼쳐 둘 메뉴의 수. 넘치면 "더 보기"로 접는다.
const MAX_LINKS = 7

const config = useRuntimeConfig()
const route = useRoute()
const { t } = useI18n()
const { isLoggedIn, menus, siteLinks } = useNuboLayoutContext()

// "NUBO | A New Unified Board" 같은 제목은 앞부분만 쓴다.
const siteName = computed(() => String(config.public.title || "NUBO").split("|")[0]?.trim() || "NUBO")
const boardId = computed(() => (route.path.startsWith("/board/") ? String(route.params.id || "") : ""))

const links = computed(() => [
  ...menus.value
    .flatMap((group) => group.boards)
    .map((board) => ({
      to: `/board/${board.id}/page/1`,
      label: recoverChars(board.name),
      active: boardId.value === board.id,
    })),
  ...siteLinks.value.map((link) => ({ to: link.to, label: link.label, active: route.path.startsWith(link.to) })),
])
const shownLinks = computed(() => links.value.slice(0, MAX_LINKS))
const moreLinks = computed(() => links.value.slice(MAX_LINKS))

// 메뉴 줄 오른쪽 끝의 시계
const clock = ref("")
let timer = 0
const tick = () => {
  const now = new Date()
  clock.value = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
}
onMounted(() => {
  tick()
  timer = window.setInterval(tick, 20_000)
})
onBeforeUnmount(() => window.clearInterval(timer))
</script>
