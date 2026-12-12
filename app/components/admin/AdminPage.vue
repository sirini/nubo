<template>
  <div class="min-w-0">
    <div v-if="checking" class="mx-auto max-w-md px-4 py-20 text-center text-sm text-muted-foreground">
      관리자 권한을 확인하고 있습니다.
    </div>
    <div v-else-if="!auth.isAdmin" class="mx-auto max-w-md px-4 py-16" role="alert">
      <div class="rounded-xl border border-border/80 bg-card p-7">
        <p class="nubo-kicker">Restricted</p>
        <h1 class="mt-2 text-lg font-semibold tracking-[-0.02em] text-foreground">
          관리자 화면에 접근할 수 없습니다
        </h1>
        <p class="mt-2 text-sm text-muted-foreground">관리자 계정으로 로그인해야 합니다.</p>
        <div class="mt-6 flex items-center gap-2.5">
          <Button v-if="!auth.isLoggedIn" size="sm" as-child>
            <NuxtLink :to="{ path: '/auth/login', query: { redirect: route.fullPath } }">
              로그인
            </NuxtLink>
          </Button>
          <Button variant="outline" size="sm" as-child>
            <NuxtLink to="/">첫 화면으로</NuxtLink>
          </Button>
        </div>
      </div>
    </div>
    <Suspense v-else>
      <component :is="selectedSkin" />
      <template #fallback>
        <p class="mx-auto max-w-md px-4 py-20 text-center text-sm text-muted-foreground" role="status">
          관리자 화면을 불러오고 있습니다.
        </p>
      </template>
    </Suspense>
  </div>
</template>

<script setup lang="ts">
import { useAdminProvider } from "~/providers/admin"
import { nuboAdminKey } from "~/providers/contexts/admin"
import type { AdminMenu } from "~/types/admin"

const props = withDefaults(defineProps<{ menu?: AdminMenu }>(), { menu: "Dashboard" })
const route = useRoute()
const auth = useAuthStore()
const checking = ref(true)
const { settings } = useSkins()
const modules = import.meta.glob("~/skins/*/Admin.vue")
const selectedSkin = getSkin(modules, () => settings.value.admin, "nubo-minimal-admin")

onMounted(async () => {
  if (!auth.isLoggedIn) await auth.getInitUserInfo()
  checking.value = false
})

provide(nuboAdminKey, useAdminProvider(() => props.menu))
</script>
