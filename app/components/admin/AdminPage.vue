<template>
  <div class="min-w-0">
    <div v-if="checking" class="mx-auto max-w-md px-4 py-20 text-center text-sm text-muted-foreground">
      {{ t("admin.checkingAccess") }}
    </div>
    <div v-else-if="!allowed" class="mx-auto max-w-md px-4 py-16" role="alert">
      <div class="rounded-xl border border-border/80 bg-card p-7">
        <p class="nubo-kicker">Restricted</p>
        <h1 class="mt-2 text-lg font-semibold tracking-[-0.02em] text-foreground">
          {{ t("admin.restrictedTitle") }}
        </h1>
        <p class="mt-2 text-sm text-muted-foreground">{{ t("admin.restrictedDesc") }}</p>
        <div class="mt-6 flex items-center gap-2.5">
          <Button v-if="!auth.isLoggedIn" size="sm" as-child>
            <NuxtLink :to="{ path: '/auth/login', query: { redirect: route.fullPath } }">
              {{ t("account.login") }}
            </NuxtLink>
          </Button>
          <Button variant="outline" size="sm" as-child>
            <NuxtLink to="/">{{ t("auth.goHome") }}</NuxtLink>
          </Button>
        </div>
      </div>
    </div>
    <Suspense v-else>
      <component :is="selectedSkin" />
      <template #fallback>
        <p class="mx-auto max-w-md px-4 py-20 text-center text-sm text-muted-foreground" role="status">
          {{ t("admin.loadingScreen") }}
        </p>
      </template>
    </Suspense>
  </div>
</template>

<script setup lang="ts">
import { useAdminProvider } from "~/providers/admin"
import { nuboAdminKey } from "~/providers/contexts/admin"
import type { AdminMenu } from "~/types/admin"
import { adminMenuPaths } from "~/utils/adminRoutes"

const props = withDefaults(defineProps<{ menu?: AdminMenu }>(), { menu: "Dashboard" })
const { t } = useI18n()
const route = useRoute()
const auth = useAuthStore()
const checking = ref(true)
const staffMenus = computed(() => auth.adminMenus ?? [])
const allowed = computed(() => auth.isAdmin || staffMenus.value.includes(props.menu))
const { settings } = useSkins()
const modules = import.meta.glob("~/skins/*/Admin.vue")
const selectedSkin = getSkin(modules, () => settings.value.admin, "nubo-minimal-admin")

onMounted(async () => {
  if (!auth.isLoggedIn) await auth.getInitUserInfo()
  // 일부 메뉴만 맡은 회원은 대시보드 대신 맡은 첫 메뉴로 간다.
  const first = staffMenus.value[0]
  if (!allowed.value && props.menu === "Dashboard" && first) return void navigateTo(adminMenuPaths[first], { replace: true })
  checking.value = false
})

provide(nuboAdminKey, useAdminProvider(() => props.menu))
</script>
