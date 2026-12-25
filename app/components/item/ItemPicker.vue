<template>
  <section v-if="kinds.length" class="space-y-2.5">
    <div>
      <Label for="item-picker" class="text-xs font-medium text-muted-foreground">{{ t("item.pickerLabel") }}</Label>
      <p class="mt-1 text-xs text-muted-foreground">{{ t("item.pickerHint") }}</p>
    </div>

    <ul v-if="editor.linkedItems.length" class="flex flex-wrap gap-1.5">
      <li v-for="item in editor.linkedItems" :key="item.uid">
        <Badge variant="secondary" class="gap-1.5 py-1 font-normal">
          {{ itemTitle(item) }}
          <button
            type="button"
            class="cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            :aria-label="t('item.unlinkAria', { name: itemTitle(item) })"
            @click="unlink(item.uid)"
          >
            <XIcon class="size-3" />
          </button>
        </Badge>
      </li>
    </ul>

    <div v-if="editor.linkedItems.length < ITEM_LINK_LIMIT" class="space-y-2">
      <Input
        id="item-picker"
        v-model="keyword"
        type="search"
        autocomplete="off"
        :placeholder="t('item.pickerPlaceholder')"
        @focus="search"
        @keydown.enter.prevent="search"
      />
      <div class="overflow-hidden rounded-lg border border-border/80 bg-card">
        <p v-if="searched && results.length && !keyword.trim()" class="px-3 pt-2.5 text-xs text-muted-foreground">{{ t("item.pickerRecent") }}</p>
        <ul v-if="searched && results.length" class="max-h-64 divide-y divide-border/60 overflow-y-auto">
          <li v-for="item in results" :key="item.uid">
            <button
              type="button"
              class="flex w-full cursor-pointer items-center gap-3 px-3 py-2 text-left text-sm transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
              @click="link(item)"
            >
              <ItemThumb :image="item.image" class="size-9" />
              <span class="min-w-0 flex-1 truncate">{{ itemTitle(item) }}</span>
              <span class="nubo-meta shrink-0">{{ recoverChars(item.kind.name) }}</span>
            </button>
          </li>
        </ul>
        <p v-else-if="searched || !hasItems" class="px-3 pt-3 text-sm leading-6 text-muted-foreground">{{ hasItems ? t("item.pickerEmpty") : t("item.pickerNone") }}</p>
        <div class="px-3 py-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            class="h-8 px-2 text-xs"
            @click="openRequest"
          >
            <PlusIcon class="size-3.5" /> {{ auth.isAdmin ? t("adminItem.newItem") : t("item.requestOpen") }}
          </Button>
        </div>
      </div>
    </div>

    <Dialog v-model:open="requesting">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{{ auth.isAdmin ? t("adminItem.newItem") : t("item.requestTitle") }}</DialogTitle>
          <DialogDescription>{{ auth.isAdmin ? t("item.createDesc") : t("item.requestDesc") }}</DialogDescription>
        </DialogHeader>
        <div class="grid gap-4">
          <div class="space-y-1.5">
            <Label>{{ t("item.kind") }}</Label>
            <CommonVSelect v-model="request.kindUid" class="w-full" :options="kindOptions" :placeholder="t('item.kindPlaceholder')" />
          </div>
          <div class="space-y-1.5">
            <Label for="item-request-brand">{{ t("item.brandOptional") }}</Label>
            <Input id="item-request-brand" v-model="request.brand" maxlength="100" :placeholder="t('item.brandHint')" />
          </div>
          <div class="space-y-1.5">
            <Label for="item-request-name">{{ t("item.name") }}</Label>
            <Input id="item-request-name" v-model="request.name" maxlength="120" :placeholder="t('item.nameHint')" />
          </div>
          <div class="space-y-1.5">
            <Label for="item-request-url">{{ t("item.officialUrlOptional") }}</Label>
            <Input id="item-request-url" v-model="request.officialUrl" type="url" placeholder="https://" />
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" @click="requesting = false">{{ t("common.cancel") }}</Button>
          <Button type="button" :disabled="sending || request.kindUid < 1 || request.name.trim().length < 1" @click="sendRequest">
            <Spinner v-if="sending" />{{ auth.isAdmin ? t("item.createSubmit") : t("item.requestSubmit") }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </section>
</template>

<script setup lang="ts">
import { PlusIcon, XIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import { ITEM_LINK_LIMIT, ITEM_STATUS, type Item } from "~/types/item"
import { itemTitle } from "~/utils/item"
import ItemThumb from "./ItemThumb.vue"

const { t } = useI18n()
const editor = useEditorStore()
const auth = useAuthStore()
const { hasItems, kinds, loadKinds } = useItemKinds()
const { loadItems, requestItem } = useItem()
const keyword = ref("")
const results = ref<Item[]>([])
const searched = ref(false)
const requesting = ref(false)
const sending = ref(false)
const request = reactive({ kindUid: 0, name: "", brand: "", officialUrl: "" })
const kindOptions = computed(() =>
  kinds.value.map((kind) => ({ label: recoverChars(kind.name), value: kind.uid })),
)

onMounted(() => loadKinds())

const search = async () => {
  // 아무것도 적지 않으면 최근 아이템을 보여 준다. 무엇이 등록되어 있는지 몰라도 고를 수 있다.
  const wanted = keyword.value.trim()
  try {
    const response = await loadItems({ keyword: wanted, page: 1, limit: 10 })
    // 늦게 도착한 이전 검색 결과로 새 결과를 덮지 않는다.
    if (wanted !== keyword.value.trim()) return
    const linked = new Set(editor.linkedItems.map((item) => item.uid))
    results.value = response.success
      ? response.result.items.filter((item) => !linked.has(item.uid))
      : []
    searched.value = true
  } catch {
    results.value = []
  }
}
watch(keyword, useDebounceFn(search, 250))

const link = (item: Item) => {
  if (!editor.linkedItems.some((linked) => linked.uid === item.uid)) {
    const { uid, slug, name, brand, image } = item
    editor.linkedItems = [...editor.linkedItems, { uid, slug, name, brand, image }]
  }
  keyword.value = ""
  searched.value = false
}
const unlink = (uid: number) => {
  editor.linkedItems = editor.linkedItems.filter((item) => item.uid !== uid)
}
const openRequest = () => {
  // 종류 이름으로 검색했다면 제품 이름이 아니므로 종류만 골라 둔다.
  const typed = keyword.value.trim()
  const named = kinds.value.find((kind) => recoverChars(kind.name) === typed)
  const hint = typed && !named ? { brand: "", name: typed } : editor.itemHint
  Object.assign(request, {
    kindUid: named?.uid ?? (kinds.value.length === 1 ? kinds.value[0]?.uid : 0),
    name: hint.name,
    brand: hint.brand,
    officialUrl: editor.deal.officialUrl,
  })
  requesting.value = true
}
const sendRequest = async () => {
  sending.value = true
  try {
    const response = await requestItem({ ...request })
    if (!response.success) {
      toast.error(apiErrorText(response.error, t))
      return
    }
    link(response.result)
    requesting.value = false
    toast.success(
      auth.isAdmin
        ? t("item.created")
        : response.result.status === ITEM_STATUS.ACTIVE
          ? t("item.alreadyListed")
          : t("item.requestSent"),
    )
    await loadKinds(true)
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    sending.value = false
  }
}
</script>
