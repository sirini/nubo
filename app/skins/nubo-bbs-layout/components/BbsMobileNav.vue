<template>
  <Sheet v-model:open="open">
    <SheetTrigger as-child>
      <Button
        variant="ghost"
        size="icon"
        class="size-8 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
        :aria-label="t('nav.openNav')"
      >
        <MenuIcon class="size-4" />
      </Button>
    </SheetTrigger>

    <SheetContent side="left" class="flex w-72 flex-col gap-0 p-0">
      <SheetHeader class="border-b border-border/70 px-5 py-4 text-left">
        <SheetTitle class="text-sm font-semibold tracking-[-0.02em]">
          {{ config.public.title }}
        </SheetTitle>
        <SheetDescription class="sr-only">{{ t("nav.siteNavigation") }}</SheetDescription>
      </SheetHeader>

      <nav class="flex-1 space-y-5 overflow-y-auto px-4 py-5" :aria-label="t('nav.mobileMenu')">
        <div>
          <NuxtLink
            to="/"
            class="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors hover:bg-accent"
            :class="route.path === '/' ? 'bg-accent text-foreground' : 'text-muted-foreground'"
            @click="open = false"
          >
            <HomeIcon class="size-4" />
            <span>{{ t("nav.home") }}</span>
          </NuxtLink>
        </div>

        <div v-if="installLinks.length" class="space-y-1">
          <p class="nubo-kicker px-2.5 pb-1">{{ t("bbsSkin.start") }}</p>
          <NuxtLink
            v-for="link in installLinks"
            :key="link.to"
            :to="link.to"
            class="flex items-center rounded-md px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent"
            @click="open = false"
          >
            {{ t(link.label) }}
          </NuxtLink>
        </div>

        <!-- 그룹의 이름은 운영자가 관리하려고 붙인 것이라 PC 메뉴처럼 선으로만 나눈다. -->
        <div v-if="groups.length">
          <p class="nubo-kicker px-2.5 pb-2">{{ t("bbsSkin.boards") }}</p>
          <div v-for="(menu, index) in groups" :key="index" class="space-y-1" :class="index > 0 && 'mt-2 border-t border-border/70 pt-2'">
            <NuxtLink
              v-for="board in menu.boards"
              :key="board.id"
              :to="`/board/${board.id}/page/1`"
              class="flex items-center rounded-md px-2.5 py-2 text-sm transition-colors hover:bg-accent"
              :class="route.params.id === board.id ? 'bg-accent font-medium text-foreground' : 'text-muted-foreground'"
              @click="open = false"
            >
              {{ recoverChars(board.name) }}
            </NuxtLink>
          </div>
        </div>

        <div class="space-y-1 border-t border-border/70 pt-4">
          <NuxtLink
            v-for="link in [...otherLinks, ...(isLoggedIn ? accountLinks : [])]"
            :key="link.key"
            :to="link.to"
            class="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            @click="open = false"
          >
            <PackageIcon v-if="link.key === 'items'" class="size-4" />
            <DownloadIcon v-else-if="link.key === 'install'" class="size-4" />
            <CompassIcon v-else-if="link.key.startsWith('page:')" class="size-4" />
            <HandshakeIcon v-else class="size-4" />
            <span>{{ link.label }}</span>
          </NuxtLink>
          <NuxtLink
            to="/support"
            class="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            @click="open = false"
          >
            <LifeBuoyIcon class="size-4" />
            <span>{{ t("nav.support") }}</span>
          </NuxtLink>
          <NuxtLink
            v-if="isAdmin"
            to="/admin"
            class="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            @click="open = false"
          >
            <SettingsIcon class="size-4" />
            <span>{{ t("nav.admin") }}</span>
          </NuxtLink>
        </div>

        <div class="space-y-2 border-t border-border/70 px-2.5 pt-4">
          <p class="nubo-kicker">{{ t("locale.label") }}</p>
          <LocaleSwitcher variant="inline" @change="open = false" />
        </div>
      </nav>
    </SheetContent>
  </Sheet>
</template>

<script setup lang="ts">
import {
  CompassIcon,
  DownloadIcon,
  HandshakeIcon,
  HomeIcon,
  LifeBuoyIcon,
  MenuIcon,
  PackageIcon,
  SettingsIcon,
} from "lucide-vue-next"
import LocaleSwitcher from "~/components/common/LocaleSwitcher.vue"
import { useNuboLayoutContext } from "~/providers/contexts/layout"

const config = useRuntimeConfig()
const route = useRoute()
const { t } = useI18n()
const { accountLinks, isAdmin, isLoggedIn, menus, siteLinks } = useNuboLayoutContext()
const open = ref(false)
const groups = computed(() => menus.value.filter((menu) => menu.boards.length))
const { links: installLinks } = useInstallGuide()
// 시작하기에 있는 설치 화면은 아래에 또 보여 주지 않는다.
const otherLinks = computed(() => siteLinks.value.filter((link) => !installLinks.value.some((guide) => guide.to === link.to)))
</script>
