<template>
  <header class="mb-6 flex flex-col gap-4 border-b border-border/70 pb-6 md:flex-row md:items-end md:justify-between">
    <div class="min-w-0 max-w-2xl">
      <h1 class="nubo-page-title">{{ recoverChars(config.name) }}</h1>
      <p v-if="config.info" class="mt-2 text-sm leading-6 text-muted-foreground">{{ recoverChars(config.info) }}</p>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <slot></slot>
      <Button v-if="isAdmin" variant="outline" size="icon" class="size-8" as-child>
        <NuxtLink :to="`/admin/board/${config.id}`" :aria-label="t('board.manage')"><SettingsIcon class="size-4" /></NuxtLink>
      </Button>
      <Button v-if="isLoggedIn && canWrite" size="sm" class="h-8 gap-1.5" as-child>
        <NuxtLink :to="`/board/${config.id}/write`"><PenLineIcon class="size-3.5" /> {{ writeLabel }}</NuxtLink>
      </Button>
      <Button v-else-if="canWrite" variant="outline" size="sm" class="h-8 gap-1.5" as-child>
        <NuxtLink :to="{ path: '/auth/login', query: { redirect: route.fullPath } }">
          <LogInIcon class="size-3.5" /> {{ t("account.login") }}
        </NuxtLink>
      </Button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { LogInIcon, PenLineIcon, SettingsIcon } from "lucide-vue-next"
import { useNuboListContext } from "~/providers/contexts/list"

defineProps<{ writeLabel: string }>()
const { t } = useI18n()
const route = useRoute()
const { canWrite, config, isAdmin, isLoggedIn } = useNuboListContext()
</script>
