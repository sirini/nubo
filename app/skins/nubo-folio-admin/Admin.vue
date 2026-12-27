<template>
  <div class="mx-auto flex min-h-[calc(100dvh-56px)] max-w-[100rem] sm:px-8">
    <aside class="hidden w-56 shrink-0 flex-col border-r border-border py-8 pr-6 md:flex">
      <NuxtLink to="/admin" class="folio-serif text-2xl leading-tight">{{ t("folioSkin.adminTitle") }}</NuxtLink>

      <nav class="mt-8 flex-1 space-y-7" :aria-label="t('admin.menuAria')">
        <div v-for="group in groups" :key="group.key">
          <p class="folio-engrave border-b border-border pb-1.5 text-xs text-muted-foreground">{{ group.title }}</p>
          <NuxtLink
            v-for="item in group.items"
            :key="item.value"
            :to="item.to"
            class="folio-admin-item relative block py-1.5 pl-4 text-[15px]"
            :class="menu === item.value ? 'font-medium text-foreground' : 'text-muted-foreground hover:text-foreground'"
            :aria-current="menu === item.value ? 'page' : undefined"
          >
            <span v-if="menu === item.value" class="index-mark" aria-hidden="true"></span>
            {{ item.label }}
          </NuxtLink>
        </div>
      </nav>

      <a href="https://nubohub.org" target="_blank" rel="noopener noreferrer" class="folio-engrave mt-8 text-xs text-muted-foreground hover:text-foreground">
        NUBO {{ config.public.version }}
      </a>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header class="flex h-16 items-center justify-between gap-3 border-b border-foreground px-4 sm:px-0 md:ml-8">
        <div class="flex min-w-0 items-center gap-2.5">
          <Sheet>
            <SheetTrigger as-child>
              <Button variant="ghost" size="icon" class="size-8 md:hidden">
                <MenuIcon class="size-4" />
                <span class="sr-only">{{ t("admin.openMenuSr") }}</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" class="w-72 p-0">
              <SheetHeader class="border-b border-border px-5 py-4 text-left">
                <SheetTitle class="folio-serif text-xl">{{ t("folioSkin.adminTitle") }}</SheetTitle>
                <SheetDescription class="text-xs text-muted-foreground">{{ t("admin.selectAreaDesc") }}</SheetDescription>
              </SheetHeader>
              <nav class="space-y-6 overflow-y-auto p-5">
                <div v-for="group in groups" :key="group.key">
                  <p class="folio-engrave border-b border-border pb-1.5 text-xs text-muted-foreground">{{ group.title }}</p>
                  <SheetClose v-for="item in group.items" :key="item.value" as-child>
                    <NuxtLink
                      :to="item.to"
                      class="folio-admin-item relative block py-2 pl-4 text-[15px]"
                      :class="menu === item.value ? 'font-medium text-foreground' : 'text-muted-foreground'"
                      :aria-current="menu === item.value ? 'page' : undefined"
                    >
                      <span v-if="menu === item.value" class="index-mark" aria-hidden="true"></span>
                      {{ item.label }}
                    </NuxtLink>
                  </SheetClose>
                </div>
              </nav>
            </SheetContent>
          </Sheet>

          <h1 class="folio-serif truncate text-2xl leading-none">{{ active.label }}</h1>
        </div>

        <NuxtLink to="/" class="shrink-0 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          {{ t("admin.viewSite") }}
        </NuxtLink>
      </header>

      <section class="min-w-0 flex-1 md:ml-2">
        <Suspense :key="menu">
          <component :is="panel" :key="menu" />
          <template #fallback>
            <p class="p-6 text-sm text-muted-foreground" role="status">{{ t("admin.loadingPanel") }}</p>
          </template>
        </Suspense>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { MenuIcon } from "lucide-vue-next"
import { useNuboAdminContext } from "~/providers/contexts/admin"

defineOptions({ name: "NuboFolioAdmin" })

const config = useRuntimeConfig()
const { t } = useI18n()
const { panel, menu } = useNuboAdminContext()
const { groups, active } = useAdminMenu(menu)
</script>

<style scoped>
/* 렌즈의 지표처럼 지금 있는 메뉴를 옆에서 가리킨다. */
.index-mark {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  border: 0.28rem solid transparent;
  border-left: 0.4rem solid var(--dot);
  border-right: 0;
}
.folio-admin-item:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}
</style>
