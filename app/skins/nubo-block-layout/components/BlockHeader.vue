<template>
  <header class="sticky top-0 z-50 border-b border-border bg-card">
    <div class="mx-auto flex h-16 max-w-[84rem] items-center justify-between gap-4 px-4 sm:px-6">
      <div class="flex min-w-0 items-center gap-2 sm:gap-6">
        <div class="md:hidden"><BlockMobileNav /></div>

        <NuxtLink
          to="/"
          class="flex min-w-0 shrink-0 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          :aria-label="siteTitle"
        >
          <template v-if="blockLetters.length">
            <span
              v-for="(letter, index) in blockLetters"
              :key="index"
              aria-hidden="true"
              class="grid size-7 place-items-center text-base leading-none sm:size-8 sm:text-lg"
              :style="{
                background: `var(--block-${(index % 4) + 1})`,
                color: `var(--block-${(index % 4) + 1}-on)`,
                fontFamily: 'var(--font-display)',
                fontWeight: 600,
              }"
              >{{ letter }}</span
            >
          </template>
          <span v-else class="truncate text-lg" style="font-family: var(--font-display); font-weight: 600">
            {{ siteTitle }}
          </span>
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
              class="relative inline-flex h-16 items-center px-3 text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              :class="isBoardActive(board.id) ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'"
              :aria-current="isBoardActive(board.id) ? 'page' : undefined"
            >
              {{ recoverChars(board.name) }}
              <span
                v-if="isBoardActive(board.id)"
                aria-hidden="true"
                class="absolute inset-x-3 bottom-0 h-1 bg-primary"
              ></span>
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
        <BlockSearchDialog />
        <LocaleSwitcher />
        <BlockThemeToggle />
        <UserDailyButton v-if="isLoggedIn" />
        <BlockNotiSheet v-if="isLoggedIn" />
        <BlockAccountMenu />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ChevronDownIcon } from "lucide-vue-next"
import LocaleSwitcher from "~/components/common/LocaleSwitcher.vue"
import { useNuboLayoutContext } from "~/providers/contexts/layout"
import type { HomeSidebarBoardResult } from "~/types/home"
import BlockAccountMenu from "./BlockAccountMenu.vue"
import BlockMobileNav from "./BlockMobileNav.vue"
import BlockNotiSheet from "./BlockNotiSheet.vue"
import BlockSearchDialog from "./BlockSearchDialog.vue"
import BlockThemeToggle from "./BlockThemeToggle.vue"

const config = useRuntimeConfig()
const route = useRoute()
const { t } = useI18n()
const { isLoggedIn, menus, siteLinks } = useNuboLayoutContext()

const siteTitle = computed(() => String(config.public.title || "NUBO"))
const flatBoards = computed(() => menus.value.flatMap((group) => group.boards))
// 게시판이 많으면 그룹별 메뉴로 접는다.
const groupedMenus = computed(() => (flatBoards.value.length > 6 ? menus.value : []))
// "NUBO | A New..." 같은 제목에서도 짧은 로마자 이름이면 글자를 블록으로 쌓는다.
const blockLetters = computed(() => {
  const name = siteTitle.value.split("|")[0]?.trim() || ""
  return /^[A-Za-z0-9]{2,6}$/.test(name) ? [...name.toUpperCase()] : []
})

const currentBoardId = computed(() => {
  if (!route.path.startsWith("/board/")) return ""
  return String(route.params.id || "")
})

const isBoardActive = (boardId: string) => currentBoardId.value === boardId
const isGroupActive = (boards: HomeSidebarBoardResult[]) =>
  boards.some((board) => isBoardActive(board.id))
</script>
