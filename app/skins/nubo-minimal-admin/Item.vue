<template>
  <div class="space-y-6 p-5 sm:p-6">
    <div class="space-y-1">
      <h2 class="text-base font-semibold tracking-[-0.02em]">{{ t("adminItem.title") }}</h2>
      <p class="max-w-3xl text-xs leading-relaxed text-muted-foreground">{{ t("adminItem.desc") }}</p>
    </div>

    <section v-if="ready && enabled !== null" class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl border border-border/80 bg-card p-5">
      <div class="min-w-0 flex-1 basis-72 space-y-1">
        <Label for="item-enabled" class="text-sm font-semibold">{{ t("adminItem.enabled") }}</Label>
        <p class="max-w-3xl text-xs leading-5 text-muted-foreground">{{ enabled ? t("adminItem.enabledOnDesc") : t("adminItem.enabledOffDesc") }}</p>
      </div>
      <Switch id="item-enabled" :model-value="enabled" :disabled="busy" @update:model-value="setEnabled" />
    </section>

    <ItemGuide v-if="ready" :open="!hasAnyItem" />

    <section class="space-y-4 rounded-xl border border-border/80 bg-card p-5">
      <div class="space-y-1">
        <h3 class="text-sm font-semibold">{{ t("adminItem.kinds") }}</h3>
        <p class="text-xs leading-5 text-muted-foreground">{{ t("adminItem.kindsDesc") }}</p>
      </div>
      <ul v-if="kinds.length" class="divide-y divide-border/70 text-sm">
        <li v-for="kind in kinds" :key="kind.uid" class="flex flex-wrap items-center justify-between gap-2 py-2.5">
          <span class="min-w-0 flex-1 basis-60">
            <span class="font-medium">{{ recoverChars(kind.name) }}</span>
            <span class="ml-2 text-xs text-muted-foreground">{{ kind.itemCount ? t("adminItem.itemCount", { count: kind.itemCount }) : t("adminItem.noItemsYet") }}</span>
            <span v-if="kind.attributes.length" class="mt-0.5 block text-xs leading-5 text-muted-foreground">{{ t("adminItem.kindAttributes") }}: {{ kind.attributes.map(recoverChars).join(", ") }}</span>
          </span>
          <span class="flex flex-wrap gap-1">
            <Button size="sm" :variant="kind.itemCount ? 'outline' : 'default'" @click="edit(null, kind.uid)">{{ t("adminItem.addItemHere") }}</Button>
            <Button size="sm" variant="ghost" @click="editKind(kind)">{{ t("common.edit") }}</Button>
            <Button size="sm" variant="ghost" class="text-destructive" :disabled="busy" @click="dropKind(kind.uid)">{{ t("common.delete") }}</Button>
          </span>
        </li>
      </ul>
      <p v-else class="text-sm text-muted-foreground">{{ t("adminItem.noKinds") }}</p>
      <form class="grid gap-3 border-t border-border/70 pt-4 sm:grid-cols-[1fr_2fr]" @submit.prevent="submitKind">
        <h4 class="text-sm font-medium sm:col-span-2">{{ kindForm.uid ? t("adminItem.editKind") : t("adminItem.newKind") }}</h4>
        <div class="space-y-1.5">
          <Label for="kind-name" class="text-xs">{{ t("adminItem.kindName") }}</Label>
          <Input id="kind-name" v-model="kindForm.name" maxlength="50" :placeholder="t('adminItem.kindNameHint')" />
        </div>
        <div class="space-y-1.5">
          <Label for="kind-attributes" class="text-xs">{{ t("adminItem.kindAttributesLabel") }}</Label>
          <Input id="kind-attributes" v-model="kindForm.attributes" :placeholder="t('adminItem.kindAttributesHint')" />
        </div>
        <p class="text-xs leading-5 text-muted-foreground sm:col-span-2">{{ t("adminItem.kindAttributesHelp") }}</p>
        <div class="space-y-1.5 sm:col-span-2">
          <Label for="kind-questions" class="text-xs">{{ t("adminItem.kindQuestionsLabel") }}</Label>
          <Textarea id="kind-questions" v-model="kindForm.questions" rows="3" :placeholder="t('adminItem.kindQuestionsHint')" />
          <p class="text-xs leading-5 text-muted-foreground">{{ t("adminItem.kindQuestionsHelp") }}</p>
        </div>
        <div class="flex justify-end gap-2 sm:col-span-2">
          <Button v-if="kindForm.uid" type="button" variant="outline" @click="resetKind">{{ t("common.cancel") }}</Button>
          <Button type="submit" :disabled="busy || !kindForm.name.trim()">{{ kindForm.uid ? t("adminItem.update") : t("adminItem.add") }}</Button>
        </div>
      </form>
    </section>

    <section class="space-y-4 rounded-xl border border-border/80 bg-card p-5">
      <div class="space-y-1">
        <h3 class="text-sm font-semibold">{{ t("adminItem.items") }}</h3>
        <p class="text-xs leading-5 text-muted-foreground">{{ t("adminItem.itemsDesc") }}</p>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex gap-1.5">
          <Button size="sm" :variant="status === ITEM_STATUS.ACTIVE ? 'default' : 'outline'" @click="show(ITEM_STATUS.ACTIVE)">{{ t("adminItem.active") }}</Button>
          <Button size="sm" :variant="status === ITEM_STATUS.REQUESTED ? 'default' : 'outline'" @click="show(ITEM_STATUS.REQUESTED)">{{ t("adminItem.requested") }}</Button>
        </div>
        <form class="flex gap-2" @submit.prevent="search">
          <Input v-model="keyword" type="search" class="h-9 w-48" :aria-label="t('item.search')" :placeholder="t('item.search')" />
          <Button type="submit" size="sm" variant="outline" class="h-9">{{ t("common.search") }}</Button>
          <Button type="button" size="sm" class="h-9" :disabled="!kinds.length" @click="edit(null)">{{ t("adminItem.newItem") }}</Button>
        </form>
      </div>
      <ul v-if="items.length" class="divide-y divide-border/70 text-sm">
        <li v-for="item in items" :key="item.uid" class="flex flex-wrap items-center gap-3 py-2.5">
          <ItemThumb :image="item.image" class="size-10" />
          <span class="min-w-0 flex-1">
            <NuxtLink v-if="item.status === ITEM_STATUS.ACTIVE" :to="`/item/${item.slug}`" class="font-medium hover:underline">{{ itemTitle(item) }}</NuxtLink>
            <span v-else class="font-medium">{{ itemTitle(item) }}</span>
            <span class="block text-xs text-muted-foreground">#{{ item.uid }} · {{ recoverChars(item.kind.name) }} · {{ t("item.postCount", { count: item.postCount }) }}</span>
          </span>
          <Button size="sm" variant="outline" @click="edit(item)">{{ item.status === ITEM_STATUS.REQUESTED ? t("adminItem.review") : t("common.edit") }}</Button>
          <Button size="sm" variant="ghost" @click="openMerge(item)">{{ t("adminItem.merge") }}</Button>
          <Button size="sm" variant="ghost" class="text-destructive" @click="removing = item">{{ t("common.delete") }}</Button>
        </li>
      </ul>
      <p v-else class="py-8 text-center text-sm leading-6 text-muted-foreground">{{ emptyText }}</p>
      <div v-if="pageCount > 1" class="flex items-center justify-center gap-3">
        <Button size="sm" variant="outline" :disabled="page <= 1" @click="move(page - 1)">{{ t("board.prevPage") }}</Button>
        <span class="nubo-meta">{{ page }} / {{ pageCount }}</span>
        <Button size="sm" variant="outline" :disabled="page >= pageCount" @click="move(page + 1)">{{ t("board.nextPage") }}</Button>
      </div>
    </section>

    <Dialog v-model:open="editing">
      <DialogContent class="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{{ form.uid ? t("adminItem.editItem") : t("adminItem.newItem") }}</DialogTitle>
          <DialogDescription>{{ requested ? t("adminItem.reviewDesc") : t("adminItem.editDesc") }}</DialogDescription>
        </DialogHeader>
        <form class="grid gap-4" @submit.prevent="submitItem">
          <div class="space-y-1.5">
            <Label>{{ t("item.kind") }}</Label>
            <CommonVSelect v-model="form.kindUid" class="w-full" :options="kindOptions" />
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="space-y-1.5"><Label for="item-brand">{{ t("item.brandOptional") }}</Label><Input id="item-brand" v-model="form.brand" maxlength="100" :placeholder="t('item.brandHint')" /></div>
            <div class="space-y-1.5"><Label for="item-name">{{ t("item.name") }}</Label><Input id="item-name" v-model="form.name" maxlength="120" :placeholder="t('item.nameHint')" /></div>
          </div>
          <div class="space-y-1.5">
            <Label for="item-official">{{ t("item.officialUrlOptional") }}</Label>
            <div class="flex gap-2">
              <Input id="item-official" v-model="form.officialUrl" type="url" placeholder="https://" />
              <Button type="button" variant="outline" :disabled="busy || !form.officialUrl" @click="fetchOfficial">{{ t("deal.fetch") }}</Button>
            </div>
            <p class="text-xs leading-5 text-muted-foreground">{{ t("adminItem.fetchHint") }}</p>
          </div>
          <div class="space-y-1.5"><Label for="item-summary">{{ t("adminItem.summary") }}</Label><Textarea id="item-summary" v-model="form.summary" maxlength="1000" class="min-h-24" /></div>
          <div class="space-y-1.5">
            <Label for="item-image">{{ t("adminItem.image") }}</Label>
            <Input id="item-image" v-model="form.image" placeholder="https://" />
            <p class="text-xs leading-5 text-muted-foreground">{{ t("adminItem.imageHint") }}</p>
          </div>
          <p v-if="form.attributes.length" class="border-t border-border/70 pt-4 text-xs leading-5 text-muted-foreground">{{ t("adminItem.valuesHint") }}</p>
          <div v-for="(attribute, index) in form.attributes" :key="attribute.name" class="space-y-1.5">
            <Label :for="`item-attribute-${index}`">{{ attribute.name }}</Label>
            <Input :id="`item-attribute-${index}`" v-model="attribute.value" maxlength="200" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" @click="editing = false">{{ t("common.cancel") }}</Button>
            <Button type="submit" :disabled="busy || !form.kindUid || !form.name.trim()">{{ t("common.save") }}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="merging">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{{ t("adminItem.mergeTitle", { name: mergeFrom ? itemTitle(mergeFrom) : "" }) }}</DialogTitle>
          <DialogDescription>{{ t("adminItem.mergeDesc") }}</DialogDescription>
        </DialogHeader>
        <Input v-model="mergeKeyword" type="search" :aria-label="t('item.search')" :placeholder="t('item.search')" />
        <ul class="max-h-64 divide-y divide-border/60 overflow-y-auto">
          <li v-for="item in mergeTargets" :key="item.uid" class="flex items-center justify-between gap-3 py-2 text-sm">
            <span class="truncate">{{ itemTitle(item) }}</span>
            <Button size="sm" variant="outline" :disabled="busy" @click="merge(item.uid)">{{ t("adminItem.mergeInto") }}</Button>
          </li>
        </ul>
      </DialogContent>
    </Dialog>

    <CommonVConfirmDialog
      v-model="isRemoving"
      :title="t('adminItem.removeTitle')"
      :desc="t('adminItem.removeDesc')"
      :cancel-text="t('common.cancel')"
      :confirm-text="t('common.delete')"
      variant="destructive"
      @confirm="remove"
    />
  </div>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import ItemThumb from "~/components/item/ItemThumb.vue"
import { ITEM_STATUS, type Item, type ItemKind, type ItemSaveParam, type ItemStatus } from "~/types/item"
import { itemTitle } from "~/utils/item"
import ItemGuide from "./components/ItemGuide.vue"

defineOptions({ name: "NuboMinimalAdminItem" })

const LIMIT = 24
const { t } = useI18n()
const api = useItem()
// 메뉴와 글쓰기가 쓰는 공개 목록. 관리 화면에서 바꾼 뒤 다시 불러 화면에 바로 반영한다.
const { loadKinds: loadPublicKinds } = useItemKinds()
// 기능을 꺼 둔 동안에도 종류를 고칠 수 있도록 관리용 목록을 따로 받는다.
const kinds = ref<ItemKind[]>([])
const enabled = ref<boolean | null>(null)
const loadKinds = async (_force = true) => {
  try {
    const response = await api.loadAdminKinds()
    if (response.success) kinds.value = response.result ?? []
  } catch {
    // 이 API가 없는 예전 GOAPI에서는 공개 목록을 쓴다.
    const response = await api.loadKinds().catch(() => null)
    if (response?.success) kinds.value = response.result ?? []
  }
  await loadPublicKinds(true)
}
const loadSetting = async () => {
  try {
    const response = await api.loadSetting()
    enabled.value = response.success ? response.result.enabled : null
  } catch {
    enabled.value = null
  }
}
const setEnabled = async (next: boolean) => {
  let saved: boolean | null = null
  const ok = await run(async () => {
    const response = await api.saveSetting(next)
    if (response.success) saved = response.result.enabled
    return response
  }, next ? t("adminItem.enabledOn") : t("adminItem.enabledOff"))
  if (!ok || saved === null) return
  enabled.value = saved
  await loadPublicKinds(true)
}
const busy = ref(false)
const status = ref<ItemStatus>(ITEM_STATUS.ACTIVE)
const keyword = ref("")
const page = ref(1)
const total = ref(0)
const items = ref<Item[]>([])
const pageCount = computed(() => Math.max(1, Math.ceil(total.value / LIMIT)))
const kindForm = reactive({ uid: 0, name: "", attributes: "", questions: "" })
const ready = ref(false)
const hasAnyItem = computed(() => kinds.value.some((kind) => kind.itemCount > 0))
const emptyText = computed(() => {
  if (status.value === ITEM_STATUS.REQUESTED) return t("adminItem.noRequests")
  if (keyword.value.trim()) return t("item.empty")
  return kinds.value.length ? t("adminItem.noItems") : t("adminItem.noKindsFirst")
})
const editing = ref(false)
const requested = ref(false)
const form = reactive<ItemSaveParam>({ uid: 0, kindUid: 0, name: "", brand: "", summary: "", image: "", officialUrl: "", attributes: [] })
const kindOptions = computed(() => kinds.value.map((kind) => ({ label: recoverChars(kind.name), value: kind.uid })))
const mergeFrom = ref<Item | null>(null)
const mergeKeyword = ref("")
const mergeTargets = ref<Item[]>([])
const merging = computed({ get: () => mergeFrom.value !== null, set: (open: boolean) => { if (!open) mergeFrom.value = null } })
const removing = ref<Item | null>(null)
const isRemoving = computed({ get: () => removing.value !== null, set: (open: boolean) => { if (!open) removing.value = null } })

const run = async (request: () => Promise<{ success: boolean; error: string }>, done?: string) => {
  busy.value = true
  try {
    const response = await request()
    if (!response.success) {
      toast.error(apiErrorText(response.error, t))
      return false
    }
    if (done) toast.success(done)
    return true
  } catch (e) {
    toast.error(apiErrorText(e, t))
    return false
  } finally {
    busy.value = false
  }
}
const load = () =>
  run(async () => {
    const response = await api.loadAdminItems({ status: status.value, keyword: keyword.value.trim(), page: page.value, limit: LIMIT })
    if (response.success) {
      items.value = response.result.items ?? []
      total.value = response.result.total
    }
    return response
  })
const reload = () => Promise.all([load(), loadKinds(true), loadSetting()])
onMounted(async () => {
  await reload()
  ready.value = true
})

const show = (next: ItemStatus) => { status.value = next; page.value = 1; return load() }
const search = () => { page.value = 1; return load() }
const move = (next: number) => { page.value = next; return load() }

const editKind = (kind: ItemKind) => {
  Object.assign(kindForm, { uid: kind.uid, name: recoverChars(kind.name), attributes: kind.attributes.map(recoverChars).join(", "), questions: formatQuestions(kind.questions ?? []) })
  document.getElementById("kind-attributes")?.focus()
}
const resetKind = () => Object.assign(kindForm, { uid: 0, name: "", attributes: "", questions: "" })
const submitKind = async () => {
  const attributes = [...new Set(kindForm.attributes.split(",").map((name) => name.trim()).filter(Boolean))]
  if (!(await run(() => api.saveKind({ uid: kindForm.uid, name: kindForm.name.trim(), attributes, questions: parseQuestions(kindForm.questions) }), t("adminItem.saved")))) return
  resetKind()
  await loadKinds(true)
}
const dropKind = async (uid: number) => {
  if (await run(() => api.removeKind(uid), t("adminItem.removed"))) await loadKinds(true)
}

// 종류마다 정해 둔 비교 항목에 저장된 값을 맞춰 입력 칸을 만든다.
const attributesFor = (kindUid: number, saved: { name: string; value: string }[]) =>
  (kinds.value.find((kind) => kind.uid === kindUid)?.attributes ?? []).map((raw) => {
    const name = recoverChars(raw)
    return { name, value: saved.find((attribute) => attribute.name === name)?.value ?? "" }
  })
const edit = (item: Item | null, newKindUid = kinds.value[0]?.uid ?? 0) => {
  requested.value = item?.status === ITEM_STATUS.REQUESTED
  const kindUid = item?.kind.uid ?? newKindUid
  const saved = (item?.attributes ?? []).map(({ name, value }) => ({ name: recoverChars(name), value: recoverChars(value) }))
  Object.assign(form, {
    uid: item?.uid ?? 0,
    kindUid,
    name: recoverChars(item?.name ?? ""),
    brand: recoverChars(item?.brand ?? ""),
    summary: recoverChars(item?.summary ?? ""),
    image: item?.image ?? "",
    officialUrl: item?.officialUrl ?? "",
    attributes: attributesFor(kindUid, saved),
  })
  editing.value = true
}
watch(() => form.kindUid, (kindUid) => { form.attributes = attributesFor(kindUid, form.attributes) })
const fetchOfficial = () =>
  run(async () => {
    const response = await useDeal().loadPreview(form.officialUrl)
    if (response.success) {
      if (!form.name.trim()) form.name = response.result.title.slice(0, 120)
      if (!form.summary.trim()) form.summary = response.result.description
      if (!form.image) form.image = response.result.image
    }
    return response
  }, t("deal.fetched"))
const submitItem = async () => {
  const param = { ...form, name: form.name.trim(), brand: form.brand.trim(), attributes: form.attributes.filter((attribute) => attribute.value.trim()) }
  if (!(await run(() => api.saveItem(param), t("adminItem.saved")))) return
  editing.value = false
  await reload()
}

const findTargets = async () => {
  const wanted = mergeKeyword.value.trim()
  const response = await api.loadItems({ keyword: wanted, page: 1, limit: 20 }).catch(() => null)
  if (wanted !== mergeKeyword.value.trim()) return
  mergeTargets.value = response?.success ? response.result.items.filter((item) => item.uid !== mergeFrom.value?.uid) : []
}
watch(mergeKeyword, useDebounceFn(findTargets, 250))
const openMerge = (item: Item) => { mergeFrom.value = item; mergeKeyword.value = ""; return findTargets() }
const merge = async (toUid: number) => {
  const from = mergeFrom.value
  if (!from || !(await run(() => api.mergeItem(from.uid, toUid), t("adminItem.merged")))) return
  mergeFrom.value = null
  await reload()
}
const remove = async () => {
  const target = removing.value
  removing.value = null
  if (target && (await run(() => api.removeItem(target.uid), t("adminItem.removed")))) await reload()
}
</script>
