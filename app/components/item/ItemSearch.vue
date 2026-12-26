<template>
  <div class="space-y-2">
    <Input
      :id="id"
      v-model="keyword"
      type="search"
      autocomplete="off"
      :aria-label="label"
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
            @click="choose(item)"
          >
            <ItemThumb :image="item.image" class="size-9" />
            <span class="min-w-0 flex-1 truncate">{{ itemTitle(item) }}</span>
            <span class="nubo-meta shrink-0">{{ recoverChars(item.kind.name) }}</span>
          </button>
        </li>
      </ul>
      <p v-else-if="searched || !hasItems" class="px-3 pt-3 text-sm leading-6 text-muted-foreground">{{ hasItems ? texts.empty : t("item.pickerNone") }}</p>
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

    <Dialog v-model:open="requesting">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{{ auth.isAdmin ? t("adminItem.newItem") : t("item.requestTitle") }}</DialogTitle>
          <DialogDescription>{{ texts.requestDesc }}</DialogDescription>
        </DialogHeader>
        <div class="grid gap-4">
          <div class="space-y-1.5">
            <Label>{{ t("item.kind") }}</Label>
            <CommonVSelect v-model="request.kindUid" class="w-full" :options="kindOptions" :placeholder="t('item.kindPlaceholder')" />
          </div>
          <div class="space-y-1.5">
            <Label :for="`${id}-brand`">{{ t("item.brandOptional") }}</Label>
            <Input :id="`${id}-brand`" v-model="request.brand" maxlength="100" :placeholder="t('item.brandHint')" />
          </div>
          <div class="space-y-1.5">
            <Label :for="`${id}-name`">{{ t("item.name") }}</Label>
            <Input :id="`${id}-name`" v-model="request.name" maxlength="120" :placeholder="t('item.nameHint')" />
          </div>
          <div class="space-y-1.5">
            <Label :for="`${id}-url`">{{ t("item.officialUrlOptional") }}</Label>
            <Input :id="`${id}-url`" v-model="request.officialUrl" type="url" placeholder="https://" />
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" @click="requesting = false">{{ t("common.cancel") }}</Button>
          <Button type="button" :disabled="sending || request.kindUid < 1 || request.name.trim().length < 1" @click="sendRequest">
            <Spinner v-if="sending" />{{ auth.isAdmin ? texts.createSubmit : t("item.requestSubmit") }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { PlusIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import { ITEM_STATUS, type Item } from "~/types/item"
import { itemTitle } from "~/utils/item"
import ItemThumb from "./ItemThumb.vue"

// 아이템을 찾아 고르고, 없으면 그 자리에서 등록을 요청한다. 고른 뒤에 하는 일은 쓰는 화면이 정한다.
const props = defineProps<{
  id: string
  label?: string
  exclude?: number[]
  hint?: { name: string; brand: string }
  officialUrl?: string
  texts: { empty: string; requestDesc: string; createSubmit: string; requested: string; created: string; listed: string }
}>()
const emit = defineEmits<{ select: [item: Item] }>()
const { t } = useI18n()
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
    const excluded = new Set(props.exclude)
    results.value = response.success
      ? response.result.items.filter((item) => !excluded.has(item.uid))
      : []
    searched.value = true
  } catch {
    results.value = []
  }
}
watch(keyword, useDebounceFn(search, 250))

const choose = (item: Item) => {
  emit("select", item)
  keyword.value = ""
  searched.value = false
}
const openRequest = () => {
  // 종류 이름으로 검색했다면 제품 이름이 아니므로 종류만 골라 둔다.
  const typed = keyword.value.trim()
  const named = kinds.value.find((kind) => recoverChars(kind.name) === typed)
  const hint = typed && !named ? { brand: "", name: typed } : props.hint
  Object.assign(request, {
    kindUid: named?.uid ?? (kinds.value.length === 1 ? kinds.value[0]?.uid : 0),
    name: hint?.name ?? "",
    brand: hint?.brand ?? "",
    officialUrl: props.officialUrl ?? "",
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
    requesting.value = false
    choose(response.result)
    toast.success(
      auth.isAdmin
        ? props.texts.created
        : response.result.status === ITEM_STATUS.ACTIVE
          ? props.texts.listed
          : props.texts.requested,
    )
    await loadKinds(true)
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    sending.value = false
  }
}
</script>
