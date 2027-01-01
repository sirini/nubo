<template>
  <section v-if="kinds.length && !editor.config.anonymous" class="space-y-2.5">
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

    <ItemSearch
      v-if="editor.linkedItems.length < ITEM_LINK_LIMIT"
      id="item-picker"
      :exclude="editor.linkedItems.map((item) => item.uid)"
      :hint="editor.itemHint"
      :official-url="editor.deal.officialUrl"
      :texts="texts"
      @select="link"
    />
  </section>
</template>

<script setup lang="ts">
import { XIcon } from "lucide-vue-next"
import { ITEM_LINK_LIMIT, type Item } from "~/types/item"
import { itemTitle } from "~/utils/item"
import ItemSearch from "./ItemSearch.vue"

const { t } = useI18n()
const auth = useAuthStore()
const editor = useEditorStore()
const { kinds, loadKinds } = useItemKinds()
const texts = computed(() => ({
  empty: t("item.pickerEmpty"),
  requestDesc: auth.isAdmin ? t("item.createDesc") : t("item.requestDesc"),
  createSubmit: t("item.createSubmit"),
  requested: t("item.requestSent"),
  created: t("item.created"),
  listed: t("item.alreadyListed"),
}))

onMounted(() => loadKinds())

const link = (item: Item) => {
  if (!editor.linkedItems.some((linked) => linked.uid === item.uid)) {
    const { uid, slug, name, brand, image } = item
    editor.linkedItems = [...editor.linkedItems, { uid, slug, name, brand, image }]
  }
}
const unlink = (uid: number) => {
  editor.linkedItems = editor.linkedItems.filter((item) => item.uid !== uid)
}
</script>
