<template>
  <div class="mx-auto min-h-[calc(100dvh-57px)] max-w-7xl px-0 sm:px-4 sm:py-6 lg:px-6 lg:py-8">
    <div
      class="flex min-h-[calc(100dvh-57px)] border-y border-border/80 bg-card sm:min-h-[calc(100dvh-120px)] sm:overflow-hidden sm:rounded-xl sm:border"
    >
      <aside class="hidden w-56 shrink-0 border-r border-border/70 bg-surface/65 md:flex md:flex-col">
        <div class="flex h-14 items-center justify-between border-b border-border/70 px-5">
          <NuxtLink
            to="/admin"
            class="flex items-center gap-2 text-sm font-semibold tracking-[-0.02em] text-foreground"
          >
            <CogIcon class="size-4 text-muted-foreground" />
            <span>Admin Console</span>
          </NuxtLink>
        </div>

        <nav class="flex-1 space-y-6 overflow-y-auto px-3 py-5" :aria-label="t('admin.menuAria')">
          <div v-for="group in menuGroups" :key="group.title" class="space-y-1">
            <p class="nubo-kicker px-2.5 pb-1">{{ group.title }}</p>
            <NuxtLink
              v-for="item in group.items"
              :key="item.value"
              :to="adminMenuPaths[item.value]"
              class="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors"
              :class="
                menu === item.value
                  ? 'bg-background text-foreground shadow-2xs ring-1 ring-border/70'
                  : 'text-muted-foreground hover:bg-accent/70 hover:text-foreground'
              "
            >
              <component :is="item.icon" class="size-4 shrink-0" />
              <span class="truncate">{{ item.label }}</span>
            </NuxtLink>
          </div>
        </nav>

        <div class="border-t border-border/70 p-3">
          <a
            href="https://nubohub.org"
            target="_blank"
            rel="noopener noreferrer"
            class="flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs font-mono text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <span>NUBO {{ config.public.version }}</span>
            <ExternalLinkIcon class="size-3 opacity-60" />
          </a>
        </div>
      </aside>

      <div class="flex min-w-0 flex-1 flex-col bg-background">
        <header
          class="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border/70 bg-background/90 px-4 backdrop-blur-md sm:px-6"
        >
          <div class="flex items-center gap-2.5">
            <Sheet>
              <SheetTrigger as-child>
                <Button variant="ghost" size="icon" class="size-8 md:hidden">
                  <MenuIcon class="size-4" />
                  <span class="sr-only">{{ t("admin.openMenuSr") }}</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" class="w-72 p-0">
                <SheetHeader class="border-b border-border/70 px-5 py-4 text-left">
                  <SheetTitle class="text-sm font-semibold">Admin Console</SheetTitle>
                  <SheetDescription class="text-xs text-muted-foreground">
                    {{ t("admin.selectAreaDesc") }}
                  </SheetDescription>
                </SheetHeader>
                <nav class="space-y-5 p-4">
                  <div v-for="group in menuGroups" :key="group.title" class="space-y-1">
                    <p class="nubo-kicker px-2.5 pb-1">{{ group.title }}</p>
                    <SheetClose v-for="item in group.items" :key="item.value" as-child>
                      <NuxtLink
                        :to="adminMenuPaths[item.value]"
                        class="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors"
                        :class="
                          menu === item.value
                            ? 'bg-accent text-foreground'
                            : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                        "
                      >
                        <component :is="item.icon" class="size-4 shrink-0" />
                        <span>{{ item.label }}</span>
                      </NuxtLink>
                    </SheetClose>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>

            <h1 class="text-sm font-semibold tracking-[-0.015em] text-foreground">
              {{ activeLabel }}
            </h1>
          </div>

          <Button variant="ghost" size="sm" class="h-8 gap-1.5 text-xs text-muted-foreground" as-child>
            <NuxtLink to="/">
              <ArrowUpRightIcon class="size-3.5" /> {{ t("admin.viewSite") }}
            </NuxtLink>
          </Button>
        </header>

        <section class="min-w-0 flex-1">
          <Suspense :key="menu">
            <component :is="panel" :key="menu" />
            <template #fallback>
              <p class="p-6 text-sm text-muted-foreground" role="status">
                {{ t("admin.loadingPanel") }}
              </p>
            </template>
          </Suspense>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ArrowUpRightIcon,
  AwardIcon,
  CogIcon,
  ExternalLinkIcon,
  FileTextIcon,
  LayoutDashboardIcon,
  MailIcon,
  MenuIcon,
  MessageCircleWarningIcon,
  PackageIcon,
  PaletteIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  SmilePlusIcon,
  SparklesIcon,
  UsersIcon,
} from "lucide-vue-next"
import { useNuboAdminContext } from "~/providers/contexts/admin"
import {
  ADMIN_AI,
  ADMIN_BADGE,
  ADMIN_BOARD,
  ADMIN_DASHBOARD,
  ADMIN_ITEM,
  ADMIN_MAIL,
  ADMIN_REPORT,
  ADMIN_SKIN,
  ADMIN_STICKER,
  ADMIN_SYSTEM,
  ADMIN_USER,
} from "~/types/admin"
import { adminMenuPaths } from "~/utils/adminRoutes"

defineOptions({ name: "NuboMinimalAdmin" })

const config = useRuntimeConfig()
const { t } = useI18n()
const { panel, menu } = useNuboAdminContext()

const menuGroups = computed(() => [
  {
    title: "Overview",
    items: [{ label: t("admin.menuDashboard"), value: ADMIN_DASHBOARD, icon: LayoutDashboardIcon }],
  },
  {
    title: "Community",
    items: [
      { label: t("admin.menuBoard"), value: ADMIN_BOARD, icon: FileTextIcon },
      { label: t("admin.menuUser"), value: ADMIN_USER, icon: UsersIcon },
      { label: t("admin.menuBadge"), value: ADMIN_BADGE, icon: AwardIcon },
      { label: t("admin.menuReport"), value: ADMIN_REPORT, icon: MessageCircleWarningIcon },
      { label: t("adminItem.title"), value: ADMIN_ITEM, icon: PackageIcon },
      { label: t("adminSticker.title"), value: ADMIN_STICKER, icon: SmilePlusIcon },
      { label: t("admin.menuMail"), value: ADMIN_MAIL, icon: MailIcon },
    ],
  },
  {
    title: "System",
    items: [
      { label: t("admin.menuSystem"), value: ADMIN_SYSTEM, icon: SlidersHorizontalIcon },
      { label: t("admin.menuAi"), value: ADMIN_AI, icon: SparklesIcon },
      { label: t("admin.menuLogs"), value: "Logs" as const, icon: ShieldCheckIcon },
      { label: t("admin.menuSkin"), value: ADMIN_SKIN, icon: PaletteIcon },
    ],
  },
])

const activeLabel = computed(
  () =>
    menuGroups.value.flatMap((group) => group.items).find((item) => item.value === menu.value)?.label ||
    t("admin.menuDashboard"),
)
</script>
