<template>
  <div
    v-if="active.length"
    role="status"
    class="mb-3 rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm leading-6"
  >
    <p class="font-medium text-foreground">{{ t("restriction.title") }}</p>
    <ul class="mt-1 space-y-1 text-muted-foreground">
      <li v-for="item in active" :key="item.scope">
        <span class="text-foreground">{{ t(sanctionScopeKeys[item.scope]) }}</span>
        ·
        {{ item.ends ? t("restriction.until", { date: dateFull(item.ends) }) : t("restriction.noEnd") }}
        <br />
        {{ t("restriction.reason", { reason: recoverChars(item.reason) }) }}
      </li>
    </ul>
    <p v-if="contact" class="mt-1 text-muted-foreground">
      {{ t("restriction.contact", { contact: recoverChars(contact) }) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import type { MyRestriction, SanctionScope } from "~/types/moderation"
import { sanctionScopeKeys } from "~/utils/moderation"

const props = defineProps<{ scopes: readonly SanctionScope[] }>()
const { t } = useI18n()
const auth = useAuthStore()
const items = ref<MyRestriction[]>([])
const contact = ref("")
const active = computed(() =>
  items.value.filter(
    (item) => props.scopes.includes(item.scope) && (item.ends === 0 || item.ends > Date.now()),
  ),
)

onMounted(async () => {
  if (!auth.isLoggedIn) return
  try {
    const response = await useModeration().loadMyRestriction()
    if (!response.success || !response.result) return
    items.value = response.result.items ?? []
    contact.value = response.result.contact
  } catch {
    // 안내를 못 불러와도 실제 제한은 서버가 판정하므로 입력 화면은 그대로 둔다.
  }
})
</script>
