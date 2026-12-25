<template>
  <Card v-if="store.memos.length">
    <CardHeader>
      <CardTitle class="flex items-center gap-2 text-base">
        <StickyNoteIcon class="size-4" />{{ t("memo.listTitle") }}
        <span class="text-sm font-normal text-muted-foreground">{{ store.memos.length }}</span>
      </CardTitle>
      <CardDescription>{{ t("memo.desc") }}</CardDescription>
    </CardHeader>
    <CardContent>
      <ul class="max-h-80 divide-y divide-border/70 overflow-y-auto">
        <li v-for="memo in store.memos" :key="memo.userUid" class="flex items-center gap-3 py-2.5 text-sm">
          <div class="min-w-0 flex-1">
            <NuxtLink :to="`/user/${memo.userUid}`" class="font-medium hover:underline">{{ recoverChars(memo.name) }}</NuxtLink>
            <span v-if="memo.firstName !== memo.name" class="ml-2 text-xs text-muted-foreground">
              {{ t("memo.firstName", { name: recoverChars(memo.firstName) }) }}
            </span>
            <p class="break-words text-muted-foreground">{{ recoverChars(memo.memo) }}</p>
          </div>
          <Button type="button" variant="outline" size="sm" class="shrink-0" @click="store.target = { uid: memo.userUid, name: memo.name }">
            {{ t("common.edit") }}
          </Button>
        </li>
      </ul>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { StickyNoteIcon } from "lucide-vue-next"

const { t } = useI18n()
const store = useUserMemoStore()
onMounted(store.load)
</script>
