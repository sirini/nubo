<template>
  <header class="sticky top-0 z-50 bg-background">
    <div class="mx-auto flex h-16 max-w-[84rem] items-center justify-between gap-4 px-4 sm:px-6">
      <div class="flex min-w-0 items-center gap-2 sm:gap-6">
        <div class="md:hidden"><ExhibitMobileNav /></div>

        <NuxtLink
          to="/"
          class="min-w-0 truncate text-xl font-medium tracking-[-0.01em] text-foreground sm:text-2xl"
          style="font-family: var(--font-display)"
        >
          {{ siteTitle }}
        </NuxtLink>

        <nav
          v-if="menus.length > 0 || siteLinks.length > 0"
          :aria-label="t('nav.mainMenu')"
          class="hidden items-center gap-1 md:flex"
        >
          <template v-if="flatBoards.length <= 6">
            <NuxtLink
              v-for="board in flatBoards"
              :key="board.id"
              :to="`/board/${board.id}/page/1`"
              class="px-3 py-2 text-[15px] underline-offset-[6px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              :class="
                isBoardActive(board.id)
                  ? 'text-foreground underline decoration-2'
                  : 'text-muted-foreground hover:text-foreground'
              "
              :aria-current="isBoardActive(board.id) ? 'page' : undefined"
            >
              {{ recoverChars(board.name) }}
            </NuxtLink>
          </template>
          <template v-for="(menu, index) in groupedMenus" :key="index">
            <NuxtLink
              v-if="menu.boards.length === 1 && menu.boards[0]"
              :to="`/board/${menu.boards[0].id}/page/1`"
              class="rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors"
              :class="
                isBoardActive(menu.boards[0].id)
                  ? 'bg-accent text-foreground'
                  : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
              "
            >
              {{ recoverChars(menu.boards[0].name) }}
            </NuxtLink>

            <DropdownMenu v-else-if="menu.boards.length > 1">
              <DropdownMenuTrigger as-child>
                <button
                  type="button"
                  class="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  :class="
                    isGroupActive(menu.boards)
                      ? 'bg-accent text-foreground'
                      : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                  "
                >
                  <span>{{ recoverChars(menu.group) }}</span>
                  <ChevronDownIcon class="size-3.5 opacity-60" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" class="min-w-44">
                <DropdownMenuItem
                  v-for="board in menu.boards"
                  :key="board.id"
                  as-child
                  class="cursor-pointer"
                >
                  <NuxtLink
                    :to="`/board/${board.id}/page/1`"
                    class="flex w-full items-center justify-between gap-3"
                    :class="isBoardActive(board.id) ? 'font-medium text-foreground' : ''"
                  >
                    <span class="truncate">{{ recoverChars(board.name) }}</span>
                  </NuxtLink>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </template>
          <NuxtLink
            v-for="link in siteLinks"
            :key="link.key"
            :to="link.to"
            class="inline-flex h-16 items-center px-3 text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            :class="route.path.startsWith(link.to) ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'"
          >
            {{ link.label }}
          </NuxtLink>
        </nav>
      </div>

      <div class="flex shrink-0 items-center gap-1.5">
        <ExhibitSearchDialog />
        <LocaleSwitcher />
        <ExhibitThemeToggle />
        <UserDailyButton v-if="isLoggedIn" />
        <ExhibitNotiSheet v-if="isLoggedIn" />
        <ExhibitAccountMenu />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ChevronDownIcon } from "lucide-vue-next"
import LocaleSwitcher from "~/components/common/LocaleSwitcher.vue"
import { useNuboLayoutContext } from "~/providers/contexts/layout"
import type { HomeSidebarBoardResult } from "~/types/home"
import ExhibitAccountMenu from "./ExhibitAccountMenu.vue"
import ExhibitMobileNav from "./ExhibitMobileNav.vue"
import ExhibitNotiSheet from "./ExhibitNotiSheet.vue"
import ExhibitSearchDialog from "./ExhibitSearchDialog.vue"
import ExhibitThemeToggle from "./ExhibitThemeToggle.vue"

const config = useRuntimeConfig()
const route = useRoute()
const { t } = useI18n()
const { isLoggedIn, menus, siteLinks } = useNuboLayoutContext()

const siteTitle = computed(() => String(config.public.title || "NUBO"))
const flatBoards = computed(() => menus.value.flatMap((group) => group.boards))
// 게시판이 많으면 그룹별 메뉴로 접는다.
const groupedMenus = computed(() => (flatBoards.value.length > 6 ? menus.value : []))

const currentBoardId = computed(() => {
  if (!route.path.startsWith("/board/")) return ""
  return String(route.params.id || "")
})

const isBoardActive = (boardId: string) => currentBoardId.value === boardId
const isGroupActive = (boards: HomeSidebarBoardResult[]) =>
  boards.some((board) => isBoardActive(board.id))
</script>
