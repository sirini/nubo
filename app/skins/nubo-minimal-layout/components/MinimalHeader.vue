<template>
  <header class="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-md">
    <div class="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
      <div class="flex min-w-0 items-center gap-2 sm:gap-6">
        <MinimalMobileNav class="md:hidden" />

        <NuxtLink
          to="/"
          class="min-w-0 truncate text-[15px] font-semibold tracking-[-0.03em] text-foreground transition-opacity hover:opacity-75 sm:text-base"
        >
          {{ config.public.title }}
        </NuxtLink>

        <nav
          v-if="menus.length > 0 || siteLinks.length > 0"
          :aria-label="t('nav.mainMenu')"
          class="hidden items-center gap-1 md:flex"
        >
          <template v-for="(menu, index) in menus" :key="index">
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
            class="rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors"
            :class="route.path.startsWith(link.to) ? 'bg-accent text-foreground' : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'"
          >
            {{ link.label }}
          </NuxtLink>
        </nav>
      </div>

      <div class="flex shrink-0 items-center gap-1.5">
        <MinimalSearchDialog />
        <LocaleSwitcher />
        <MinimalThemeToggle />
        <UserDailyButton v-if="isLoggedIn" />
        <MinimalNotiSheet v-if="isLoggedIn" />
        <MinimalAccountMenu />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ChevronDownIcon } from "lucide-vue-next"
import LocaleSwitcher from "~/components/common/LocaleSwitcher.vue"
import { useNuboLayoutContext } from "~/providers/contexts/layout"
import type { HomeSidebarBoardResult } from "~/types/home"
import MinimalAccountMenu from "./MinimalAccountMenu.vue"
import MinimalMobileNav from "./MinimalMobileNav.vue"
import MinimalNotiSheet from "./MinimalNotiSheet.vue"
import MinimalSearchDialog from "./MinimalSearchDialog.vue"
import MinimalThemeToggle from "./MinimalThemeToggle.vue"

const config = useRuntimeConfig()
const route = useRoute()
const { t } = useI18n()
const { isLoggedIn, menus, siteLinks } = useNuboLayoutContext()

const currentBoardId = computed(() => {
  if (!route.path.startsWith("/board/")) return ""
  return String(route.params.id || "")
})

const isBoardActive = (boardId: string) => currentBoardId.value === boardId
const isGroupActive = (boards: HomeSidebarBoardResult[]) =>
  boards.some((board) => isBoardActive(board.id))
</script>
