<template>
  <div class="mx-auto max-w-[96rem] lg:px-6 lg:py-8">
    <div class="flex min-h-[calc(100dvh-57px)] border-border lg:min-h-[calc(100dvh-121px)] lg:border-2 lg:border-(--bbs-screen-deep)">
      <aside class="bbs-screen hidden w-60 shrink-0 flex-col md:flex">
        <NuxtLink to="/admin" class="bbs-pixel block border-b border-(--bbs-line) px-5 py-4 text-[22px] font-bold leading-none">
          {{ t("bbsSkin.adminTitle") }}
        </NuxtLink>

        <nav class="flex-1 overflow-y-auto py-3" :aria-label="t('admin.menuAria')">
          <div v-for="group in groups" :key="group.key" class="pb-3">
            <p class="px-5 pb-1 pt-2 text-xs text-muted-foreground">{{ group.title }}</p>
            <NuxtLink
              v-for="item in group.items"
              :key="item.value"
              :to="item.to"
              class="bbs-admin-item flex items-baseline gap-2.5 px-5 py-1.5 text-sm font-medium"
              :aria-current="menu === item.value ? 'page' : undefined"
            >
              <span class="bbs-pixel w-6 shrink-0 text-right text-[11px] tabular-nums">{{ item.number }}.</span>
              <span class="truncate">{{ item.label }}</span>
            </NuxtLink>
          </div>
        </nav>

        <a
          href="https://nubohub.org"
          target="_blank"
          rel="noopener noreferrer"
          class="bbs-pixel flex items-center justify-between border-t border-(--bbs-line) px-5 py-3 text-[11px] text-muted-foreground hover:text-foreground"
        >
          <span>NUBO {{ config.public.version }}</span>
          <ExternalLinkIcon class="size-3" />
        </a>
      </aside>

      <div class="flex min-w-0 flex-1 flex-col bg-background">
        <header class="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b-2 border-foreground bg-background px-4 sm:px-6">
          <div class="flex min-w-0 items-center gap-2.5">
            <Sheet>
              <SheetTrigger as-child>
                <Button variant="ghost" size="icon" class="size-8 md:hidden">
                  <MenuIcon class="size-4" />
                  <span class="sr-only">{{ t("admin.openMenuSr") }}</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" class="bbs-screen w-72 border-(--bbs-line) p-0">
                <SheetHeader class="border-b border-(--bbs-line) px-5 py-4 text-left">
                  <SheetTitle class="bbs-pixel text-[22px] font-bold leading-none">{{ t("bbsSkin.adminTitle") }}</SheetTitle>
                  <SheetDescription class="text-xs text-muted-foreground">{{ t("admin.selectAreaDesc") }}</SheetDescription>
                </SheetHeader>
                <nav class="overflow-y-auto py-3">
                  <div v-for="group in groups" :key="group.key" class="pb-3">
                    <p class="px-5 pb-1 pt-2 text-xs text-muted-foreground">{{ group.title }}</p>
                    <SheetClose v-for="item in group.items" :key="item.value" as-child>
                      <NuxtLink
                        :to="item.to"
                        class="bbs-admin-item flex items-baseline gap-2.5 px-5 py-2 text-sm font-medium"
                        :aria-current="menu === item.value ? 'page' : undefined"
                      >
                        <span class="bbs-pixel w-6 shrink-0 text-right text-[11px] tabular-nums">{{ item.number }}.</span>
                        <span>{{ item.label }}</span>
                      </NuxtLink>
                    </SheetClose>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>

            <h1 class="bbs-pixel truncate text-[22px] font-bold leading-none">
              <span class="text-muted-foreground" aria-hidden="true">{{ active.number }}.</span> {{ active.label }}
            </h1>
          </div>

          <Button variant="ghost" size="sm" class="h-8 shrink-0 gap-1.5 text-xs text-muted-foreground" as-child>
            <NuxtLink to="/"><ArrowUpRightIcon class="size-3.5" /> {{ t("admin.viewSite") }}</NuxtLink>
          </Button>
        </header>

        <section class="min-w-0 flex-1">
          <Suspense :key="menu">
            <component :is="panel" :key="menu" />
            <template #fallback>
              <p class="p-6 text-sm text-muted-foreground" role="status">{{ t("admin.loadingPanel") }}</p>
            </template>
          </Suspense>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowUpRightIcon, ExternalLinkIcon, MenuIcon } from "lucide-vue-next"
import { useNuboAdminContext } from "~/providers/contexts/admin"

defineOptions({ name: "NuboBbsAdmin" })

const config = useRuntimeConfig()
const { t } = useI18n()
const { panel, menu } = useNuboAdminContext()
const { groups, active } = useAdminMenu(menu)
</script>

<style scoped>
/* 지금 있는 메뉴는 노란 커서 막대로 가리킨다. */
.bbs-admin-item:hover,
.bbs-admin-item:focus-visible {
  background: var(--bbs-screen-deep);
  outline: none;
}
.bbs-admin-item[aria-current="page"] {
  background: var(--bbs-cursor);
  color: var(--bbs-cursor-on);
}
</style>
