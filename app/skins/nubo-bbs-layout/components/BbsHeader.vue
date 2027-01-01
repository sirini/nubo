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

        <nav v-if="entries.length" :aria-label="t('nav.mainMenu')" class="hidden min-w-0 items-center md:flex">
          <template v-for="entry in entries" :key="entry.key">
            <NuxtLink v-if="entry.to" :to="entry.to" :class="[itemClass, entry.active ? activeClass : 'hover:bg-accent']" :aria-current="entry.active ? 'page' : undefined">{{ entry.label }}</NuxtLink>
            <DropdownMenu v-else :modal="false">
              <DropdownMenuTrigger as-child>
                <button type="button" :class="[itemClass, entry.active ? activeClass : 'hover:bg-accent']">{{ entry.label }} <ChevronDownIcon class="size-3.5" /></button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" class="max-h-[70dvh] min-w-52 overflow-y-auto">
                <template v-for="(section, index) in entry.sections" :key="section.title">
                  <DropdownMenuSeparator v-if="index" />
                  <DropdownMenuItem v-for="item in section.items" :key="item.to" as-child class="cursor-pointer">
                    <NuxtLink :to="item.to" class="flex flex-col items-start gap-0.5" :aria-current="item.active ? 'page' : undefined">
                      <span class="text-[15px] font-semibold" :class="item.active && 'underline underline-offset-4'">{{ item.label }}</span>
                      <span v-if="item.text" class="break-keep text-[13px] text-muted-foreground">{{ item.text }}</span>
                    </NuxtLink>
                  </DropdownMenuItem>
                </template>
              </DropdownMenuContent>
            </DropdownMenu>
          </template>
        </nav>
      </div>

      <div class="flex shrink-0 items-center gap-1.5">
        <BbsCommand />
        <!-- 좁은 화면에서는 펼침 메뉴의 언어 고르기를 쓴다. -->
        <div class="hidden md:block"><LocaleSwitcher /></div>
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
import { headerMenu } from "./menu"

const itemClass = "inline-flex h-8 items-center gap-1 whitespace-nowrap px-2.5 text-[15px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
const activeClass = "bg-(--bbs-cursor) text-(--bbs-cursor-on)"

const config = useRuntimeConfig()
const route = useRoute()
const { t } = useI18n()
const { isLoggedIn, menus, siteLinks } = useNuboLayoutContext()

// "NUBO | A New Unified Board" 같은 제목은 앞부분만 쓴다.
const siteName = computed(() => String(config.public.title || "NUBO").split("|")[0]?.trim() || "NUBO")
const boardId = computed(() => (route.path.startsWith("/board/") ? String(route.params.id || "") : ""))

const { links: installLinks } = useInstallGuide()
const entries = computed(() =>
  headerMenu({
    groups: menus.value,
    links: siteLinks.value,
    guides: installLinks.value.map((link) => ({ to: link.to, label: t(link.label), text: t(link.text), active: link.to === route.path })),
    words: { start: t("bbsSkin.start"), boards: t("bbsSkin.boards") },
    path: route.path,
    boardId: boardId.value,
    clean: recoverChars,
  }),
)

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
