<template>
  <section class="m-4 space-y-4 rounded-xl border bg-card p-5">
    <div class="space-y-1">
      <h3 class="font-semibold">{{ t("admin.withdrawnTitle") }}</h3>
      <p class="max-w-3xl text-sm leading-6 text-muted-foreground">{{ t("admin.withdrawnDesc") }}</p>
    </div>
    <form class="flex max-w-md gap-2" @submit.prevent="load(1)">
      <Input v-model.trim="keyword" maxlength="100" :aria-label="t('admin.withdrawnSearch')" :placeholder="t('admin.withdrawnSearch')" />
      <Button type="submit" variant="outline" :disabled="loading"><Spinner v-if="loading" /><SearchIcon v-else class="size-4" />{{ t("common.search") }}</Button>
    </form>

    <p v-if="!loading && !items.length" class="py-6 text-sm text-muted-foreground">{{ t("admin.withdrawnEmpty") }}</p>
    <ul class="divide-y divide-border/70">
      <li v-for="item in items" :key="item.uid" class="flex flex-wrap items-center gap-3 py-3 text-sm">
        <div class="min-w-0 flex-1">
          <p class="break-words font-medium">#{{ item.userUid }} {{ recoverChars(item.name) }} <span class="font-normal text-muted-foreground">{{ item.email }}</span></p>
          <p class="text-xs text-muted-foreground">{{ t("admin.withdrawnDates", { signup: dateFull(item.signup), withdrawn: dateFull(item.withdrawn) }) }}</p>
        </div>
        <Button type="button" variant="outline" size="sm" @click="open(item.uid)">{{ t("admin.withdrawnOpen") }}</Button>
      </li>
    </ul>
    <div v-if="total > PAGE_SIZE" class="flex items-center gap-3 text-sm">
      <Button type="button" variant="outline" size="sm" :disabled="loading || page <= 1" :aria-label="t('common.previous')" @click="load(page - 1)"><ChevronLeftIcon class="size-4" /></Button>
      <span class="tabular-nums">{{ page }} / {{ Math.ceil(total / PAGE_SIZE) }}</span>
      <Button type="button" variant="outline" size="sm" :disabled="loading || page * PAGE_SIZE >= total" :aria-label="t('common.next')" @click="load(page + 1)"><ChevronRightIcon class="size-4" /></Button>
    </div>

    <Dialog :open="Boolean(detail)" @update:open="(value) => !value && (detail = null)">
      <DialogContent class="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>#{{ detail?.userUid }} {{ recoverChars(detail?.name ?? "") }}</DialogTitle>
          <DialogDescription>{{ t("admin.withdrawnIpHint", { uid: detail?.userUid ?? 0 }) }}</DialogDescription>
        </DialogHeader>
        <pre class="max-h-[50vh] overflow-auto rounded-lg border bg-surface p-3 text-xs leading-5">{{ text }}</pre>
        <p v-if="confirming" class="text-sm text-destructive" role="alert">{{ t("admin.withdrawnDeleteConfirm") }}</p>
        <DialogFooter>
          <Button type="button" variant="ghost" class="text-destructive sm:mr-auto" :disabled="loading" @click="confirming ? remove() : (confirming = true)">{{ t("admin.withdrawnDelete") }}</Button>
          <Button type="button" variant="outline" @click="save">{{ t("admin.withdrawnSave") }}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </section>
</template>

<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon, SearchIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import type { Resp } from "~/types/common"

type WithdrawnMember = { uid: number; userUid: number; email: string; name: string; signup: number; withdrawn: number }
type WithdrawnDetail = WithdrawnMember & { records: Record<string, unknown> }

const PAGE_SIZE = 20
const { t } = useI18n()
const { reqGet } = useApi()
const config = useRuntimeConfig()
const keyword = ref("")
const page = ref(1)
const total = ref(0)
const items = ref<WithdrawnMember[]>([])
const detail = ref<WithdrawnDetail | null>(null)
const loading = ref(false)
const confirming = ref(false)
const text = computed(() => JSON.stringify(detail.value, null, 2))

const attempt = async (work: () => Promise<string>) => {
  loading.value = true
  try {
    const error = await work()
    if (error) toast.error(apiErrorText(error, t))
  } catch {
    toast.error(t("admin.withdrawnFailed"))
  } finally {
    loading.value = false
  }
}
const load = (next: number) =>
  attempt(async () => {
    const response = await reqGet<Resp<{ items: WithdrawnMember[]; total: number }>>("/admin/user/withdrawn", { keyword: keyword.value, page: next })
    if (!response.success) return response.error
    page.value = next
    items.value = response.result.items
    total.value = response.result.total
    return ""
  })
const open = (uid: number) =>
  attempt(async () => {
    const response = await reqGet<Resp<WithdrawnDetail>>(`/admin/user/withdrawn/${uid}`, {})
    if (!response.success) return response.error
    confirming.value = false
    detail.value = response.result
    return ""
  })
const remove = () =>
  attempt(async () => {
    const response = await $fetch<Resp<null>>(`/admin/user/withdrawn/${detail.value?.uid}`, { baseURL: config.public.apiBase, method: "DELETE" })
    if (!response.success) return response.error
    detail.value = null
    toast.success(t("admin.withdrawnDeleted"))
    await load(1)
    return ""
  })
const save = () => {
  const link = document.createElement("a")
  link.href = URL.createObjectURL(new Blob([text.value], { type: "application/json" }))
  link.download = `withdrawn-member-${detail.value?.userUid}.json`
  link.click()
  URL.revokeObjectURL(link.href)
}
onMounted(() => load(1))
</script>
