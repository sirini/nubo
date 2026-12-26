<template>
  <header class="sticky top-0 z-50 bg-background">
    <div class="mx-auto flex h-14 max-w-[100rem] items-center justify-between gap-4 px-4 sm:px-8">
      <div class="flex min-w-0 items-center gap-2 sm:gap-8">
        <div class="md:hidden"><FolioMobileNav /></div>

        <NuxtLink
          to="/"
          class="folio-engrave min-w-0 truncate text-lg font-semibold tracking-[0.16em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        >
          {{ siteName }}
        </NuxtLink>

        <nav v-if="links.length" :aria-label="t('nav.mainMenu')" class="hidden min-w-0 items-center gap-1 md:flex">
          <NuxtLink
            v-for="link in shownLinks"
            :key="link.to"
            :to="link.to"
            class="relative inline-flex h-14 items-center whitespace-nowrap px-2.5 text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            :class="link.active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'"
            :aria-current="link.active ? 'page' : undefined"
          >
            {{ link.label }}
            <!-- 렌즈의 지표처럼 지금 있는 곳을 가리킨다 -->
            <span v-if="link.active" class="index-mark" aria-hidden="true"></span>
          </NuxtLink>

          <DropdownMenu v-if="moreLinks.length">
            <DropdownMenuTrigger as-child>
              <button
                type="button"
                class="relative inline-flex h-14 items-center gap-1 whitespace-nowrap px-2.5 text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                :class="moreLinks.some((link) => link.active) ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'"
              >
                {{ t("folioSkin.more") }} <ChevronDownIcon class="size-3.5" />
                <span v-if="moreLinks.some((link) => link.active)" class="index-mark" aria-hidden="true"></span>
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
        <FolioSearchDialog />
        <LocaleSwitcher />
        <FolioWallToggle />
        <UserDailyButton v-if="isLoggedIn" />
        <FolioNotiSheet v-if="isLoggedIn" />
        <FolioAccountMenu />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ChevronDownIcon } from "lucide-vue-next"
import LocaleSwitcher from "~/components/common/LocaleSwitcher.vue"
import { useNuboLayoutContext } from "~/providers/contexts/layout"
import FolioAccountMenu from "./FolioAccountMenu.vue"
import FolioMobileNav from "./FolioMobileNav.vue"
import FolioNotiSheet from "./FolioNotiSheet.vue"
import FolioSearchDialog from "./FolioSearchDialog.vue"
import FolioWallToggle from "./FolioWallToggle.vue"

const MAX_LINKS = 6

const config = useRuntimeConfig()
const route = useRoute()
const { t } = useI18n()
const { isLoggedIn, menus, siteLinks } = useNuboLayoutContext()

const siteName = computed(() => String(config.public.title || "NUBO").split("|")[0]?.trim() || "NUBO")
const boardId = computed(() => (route.path.startsWith("/board/") ? String(route.params.id || "") : ""))
const links = computed(() => [
  ...menus.value
    .flatMap((group) => group.boards)
    .map((board) => ({ to: `/board/${board.id}/page/1`, label: recoverChars(board.name), active: boardId.value === board.id })),
  ...siteLinks.value.map((link) => ({ to: link.to, label: link.label, active: route.path.startsWith(link.to) })),
])
const shownLinks = computed(() => links.value.slice(0, MAX_LINKS))
const moreLinks = computed(() => links.value.slice(MAX_LINKS))
</script>

<style scoped>
.index-mark {
  position: absolute;
  bottom: 0.55rem;
  left: 50%;
  transform: translateX(-50%);
  border: 0.28rem solid transparent;
  border-bottom: 0.4rem solid var(--dot);
  border-top: 0;
}
</style>
