<template>
  <main class="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
    <h1 class="nubo-page-title">{{ t("suggestion.mine") }}</h1>
    <p class="mt-2 text-sm leading-6 text-muted-foreground">{{ t("suggestion.minePage") }}</p>
    <ul v-if="items.length" class="mt-8 border-t border-border">
      <li v-for="item in items" :key="item.uid" class="border-b border-border py-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <NuxtLink class="font-semibold underline-offset-4 hover:underline" :to="item.target">{{ recoverChars(item.title) }}</NuxtLink>
          <Badge :variant="item.status === SUGGESTION_STATUS.ACCEPTED || item.status === SUGGESTION_STATUS.APPLIED ? 'default' : 'secondary'">{{ t(SUGGESTION_STATUS_LABEL[item.status]) }}</Badge>
        </div>
        <p class="mt-2 whitespace-pre-line break-words leading-7">{{ recoverChars(item.content) }}</p>
        <p v-if="item.answer" class="mt-2 break-words text-sm leading-6 text-muted-foreground">{{ t("suggestion.answer", { answer: recoverChars(item.answer) }) }}</p>
        <div class="mt-2 flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>{{ t(SUGGESTION_KIND_LABEL[item.kind]) }}, {{ dateFull(item.created) }}</span>
          <Button type="button" size="sm" variant="ghost" class="h-7 text-xs text-destructive" @click="ask(item.uid)">{{ t("common.delete") }}</Button>
        </div>
      </li>
    </ul>
    <p v-else-if="isReady" class="mt-8 rounded-xl border border-dashed border-border/80 py-16 text-center text-sm text-muted-foreground">{{ t("suggestion.empty") }}</p>
    <CommonVConfirmDialog
      v-model="isAsking" :title="t('suggestion.removeTitle')" :desc="t('suggestion.removeDesc')"
      :confirm-text="t('common.delete')" :cancel-text="t('common.cancel')" variant="destructive" @confirm="drop"
    />
  </main>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import { SUGGESTION_STATUS, type Suggestion } from "~/types/suggestion"

const { t } = useI18n()
const auth = useAuthStore()
const { loadMine, remove } = useSuggestion()
const items = ref<Suggestion[]>([])
const isReady = ref(false)
const isAsking = ref(false)
const target = ref(0)
const ask = (uid: number) => {
  target.value = uid
  isAsking.value = true
}
const drop = async () => {
  try {
    const response = await remove(target.value)
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    items.value = items.value.filter((item) => item.uid !== target.value)
    toast.success(t("suggestion.removed"))
  } catch (e) {
    toast.error(apiErrorText(e, t))
  }
}
onMounted(async () => {
  if (!auth.isLoggedIn) await auth.getInitUserInfo()
  if (!auth.isLoggedIn) return void navigateTo({ path: "/auth/login", query: { redirect: "/suggestion" } }, { replace: true })
  try {
    const response = await loadMine()
    if (response.success) items.value = response.result
    else toast.error(apiErrorText(response.error, t))
  } catch (e) {
    toast.error(apiErrorText(e, t))
  }
  isReady.value = true
})
useSeoMeta({ title: () => t("suggestion.mine"), robots: "noindex" })
</script>
