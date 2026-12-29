<template>
  <Card v-if="list && (list.total || list.folders.length)">
    <CardHeader>
      <CardTitle class="flex items-center gap-2 text-base">
        <BookmarkIcon class="size-4" />{{ t("scrap.title") }}
        <span class="text-sm font-normal text-muted-foreground tabular-nums">{{ list.total }}</span>
      </CardTitle>
      <CardDescription>{{ t("scrap.desc") }}</CardDescription>
    </CardHeader>
    <CardContent class="space-y-3">
      <div class="flex flex-wrap gap-1.5">
        <Button
          v-for="tab in tabs"
          :key="tab.uid"
          type="button"
          size="sm"
          :variant="tab.uid === folder ? 'secondary' : 'ghost'"
          class="h-8 max-w-full text-xs"
          :aria-pressed="tab.uid === folder"
          @click="open(tab.uid)"
        >
          <span class="truncate">{{ tab.name }}</span>
          <span v-if="tab.count !== undefined" class="text-muted-foreground tabular-nums">{{ tab.count }}</span>
        </Button>
      </div>

      <ul v-if="list.items.length" class="divide-y divide-border/70">
        <li v-for="item in list.items" :key="item.postUid" class="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm">
          <NuxtLink :to="`/board/${item.boardId}/${item.postUid}`" class="min-w-0 flex-1 basis-52 hover:underline">
            <span class="block truncate font-medium">{{ recoverChars(item.title) }}</span>
            <span class="nubo-meta block truncate">{{ recoverChars(item.boardName) }} · {{ recoverChars(item.writer) }} · {{ date(item.submitted) }}</span>
          </NuxtLink>
          <select
            v-if="list.folders.length"
            class="h-8 max-w-36 rounded-md border border-input bg-background px-2 text-xs"
            :aria-label="t('scrap.moveAria', { title: recoverChars(item.title) })"
            :value="item.folderUid"
            @change="move(item, Number(($event.target as HTMLSelectElement).value))"
          >
            <option :value="0">{{ t("scrap.unfiled") }}</option>
            <option v-for="option in list.folders" :key="option.uid" :value="option.uid">{{ recoverChars(option.name) }}</option>
          </select>
          <button
            type="button"
            class="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
            :aria-label="t('scrap.removeAria', { title: recoverChars(item.title) })"
            @click="run(() => saveScrap(item.postUid, false))"
          >
            <XIcon class="size-3.5" />
          </button>
        </li>
      </ul>
      <p v-else class="py-4 text-center text-sm text-muted-foreground">{{ t("scrap.empty") }}</p>

      <div v-if="page > 1 || list.hasNext" class="flex justify-center gap-2">
        <Button type="button" variant="outline" size="sm" class="h-8 text-xs" :disabled="page <= 1" @click="load(folder, page - 1)">{{ t("scrap.prev") }}</Button>
        <Button type="button" variant="outline" size="sm" class="h-8 text-xs" :disabled="!list.hasNext" @click="load(folder, page + 1)">{{ t("scrap.next") }}</Button>
      </div>

      <form class="flex flex-wrap items-center gap-2 border-t border-border/70 pt-3" @submit.prevent="addFolder">
        <Input v-model="folderName" :aria-label="t('scrap.folderName')" :placeholder="t('scrap.folderName')" maxlength="30" class="h-8 max-w-48 text-xs" />
        <Button type="submit" variant="outline" size="sm" class="h-8 text-xs" :disabled="!folderName.trim()">{{ t("scrap.folderAdd") }}</Button>
        <Button v-if="folder > 0" type="button" variant="ghost" size="sm" class="ml-auto h-8 text-xs text-muted-foreground" @click="dropFolder">{{ t("scrap.folderRemove") }}</Button>
      </form>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { BookmarkIcon, XIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import type { Resp } from "~/types/common"
import type { ScrapItem, ScrapList } from "~/types/scrap"

const ALL = -1
const { t } = useI18n()
const { loadScraps, removeScrapFolder, saveScrap, saveScrapFolder } = usePostTools()
const list = ref<ScrapList | null>(null)
const folder = ref(ALL)
const page = ref(1)
const folderName = ref("")
const tabs = computed(() => [
  { uid: ALL, name: t("scrap.all"), count: list.value?.total },
  ...(list.value?.folders ?? []).map((item) => ({ ...item, name: recoverChars(item.name) })),
  ...(list.value?.folders.length ? [{ uid: 0, name: t("scrap.unfiled"), count: undefined }] : []),
])

const load = async (nextFolder: number, nextPage: number) => {
  const response = await loadScraps(nextFolder, nextPage)
  if (!response.success) return
  list.value = response.result
  folder.value = nextFolder
  page.value = nextPage
}
onMounted(() => load(ALL, 1).catch(() => {}))

const open = (uid: number) => load(uid, 1).catch((e) => toast.error(apiErrorText(e, t)))
// 바꾼 뒤에 지금 보던 목록을 다시 읽는다.
const run = async (request: () => Promise<Resp<unknown>>, next = folder.value) => {
  try {
    const response = await request()
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    await load(next, next === folder.value && (list.value?.items.length ?? 0) > 1 ? page.value : 1)
    return true
  } catch (e) {
    toast.error(apiErrorText(e, t))
  }
}
const move = (item: ScrapItem, folderUid: number) => run(() => saveScrap(item.postUid, true, folderUid))
const addFolder = async () => {
  if (await run(() => saveScrapFolder(folderName.value))) folderName.value = ""
}
const dropFolder = async () => {
  if (await run(() => removeScrapFolder(folder.value), ALL)) toast.success(t("scrap.folderRemoved"))
}
</script>
