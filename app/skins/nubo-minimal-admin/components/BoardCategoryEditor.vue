<template>
  <fieldset class="rounded-lg border p-3 sm:p-4">
    <legend class="px-1 text-sm font-medium">분류 목록</legend>
    <p class="text-sm text-muted-foreground">맨 위 분류가 글을 쓸 때 먼저 골라집니다. 이름을 바꿔도 글은 그대로 따라옵니다.</p>
    <ul class="mt-3 space-y-2">
      <li v-for="(row, index) in rows" :key="row.key">
        <div v-if="row.removed" class="flex flex-wrap items-center gap-2 rounded-md bg-muted/50 px-3 py-2 text-sm">
          <span class="min-w-0 break-words text-muted-foreground line-through">{{ row.name || "이름 없음" }}</span>
          <label v-if="row.posts" class="flex min-w-0 flex-wrap items-center gap-2">
            <span>글 {{ num(row.posts) }}개를 옮길 분류</span>
            <select
              :value="categoryTarget(rows, row)?.key"
              class="h-9 min-w-0 max-w-full rounded-md border border-input bg-background px-3 text-sm"
              @change="row.moveTo = Number(($event.target as HTMLSelectElement).value)"
            >
              <option v-for="other in kept" :key="other.key" :value="other.key">{{ other.name || "이름 없음" }}</option>
            </select>
          </label>
          <span v-else class="text-muted-foreground">저장하면 지워집니다</span>
          <Button type="button" variant="ghost" size="sm" class="ml-auto h-9" @click="row.removed = false">되돌리기</Button>
        </div>
        <div v-else class="flex items-center gap-1 sm:gap-2">
          <Input
            v-model="row.name"
            :data-category="row.key"
            :aria-label="`분류 ${index + 1} 이름`"
            placeholder="분류 이름"
            :maxlength="CATEGORY_NAME_LIMIT"
            class="h-9 min-w-0 flex-1"
            @keydown.enter="addOnEnter"
          />
          <span v-if="row.uid" class="shrink-0 text-xs tabular-nums text-muted-foreground">글 {{ num(row.posts) }}</span>
          <Button type="button" variant="ghost" size="icon" class="size-9" :aria-label="`${row.name || '새 분류'} 위로`" :disabled="kept[0] === row" @click="move(row, -1)"><ArrowUpIcon class="size-4" /></Button>
          <Button type="button" variant="ghost" size="icon" class="size-9" :aria-label="`${row.name || '새 분류'} 아래로`" :disabled="kept.at(-1) === row" @click="move(row, 1)"><ArrowDownIcon class="size-4" /></Button>
          <Button type="button" variant="ghost" size="icon" class="size-9 text-destructive" :aria-label="`${row.name || '새 분류'} 지우기`" :disabled="kept.length < 2" @click="remove(row)"><XIcon class="size-4" /></Button>
        </div>
      </li>
    </ul>
    <p v-if="problem" role="alert" class="mt-2 text-sm text-destructive">{{ problem }}</p>
    <Button type="button" variant="outline" class="mt-3" @click="add"><PlusIcon class="size-4" /> 분류 더하기</Button>
  </fieldset>
</template>

<script setup lang="ts">
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, XIcon } from "lucide-vue-next"
import { CATEGORY_NAME_LIMIT, categoryRow, categoryTarget, type CategoryRow } from "~/types/category"

const rows = defineModel<CategoryRow[]>({ required: true })
defineProps<{ problem?: string }>()
const kept = computed(() => rows.value.filter((row) => !row.removed))

const add = async () => {
  const row = categoryRow()
  rows.value.push(row)
  await nextTick()
  document.querySelector<HTMLInputElement>(`[data-category="${row.key}"]`)?.focus()
}
// 게시판 설정이 저장되지 않도록 막고 다음 칸을 연다. 한글을 조합하는 중이면 그대로 둔다.
const addOnEnter = (event: KeyboardEvent) => {
  if (event.isComposing) return
  event.preventDefault()
  add()
}
const remove = (row: CategoryRow) => {
  if (row.uid) row.removed = true
  else rows.value.splice(rows.value.indexOf(row), 1)
}
// 지우기로 한 줄은 건너뛰고 보이는 순서대로 자리를 바꾼다.
const move = (row: CategoryRow, step: 1 | -1) => {
  const other = kept.value[kept.value.indexOf(row) + step]
  if (!other) return
  const from = rows.value.indexOf(row)
  const to = rows.value.indexOf(other)
  rows.value.splice(from, 1)
  rows.value.splice(to, 0, row)
}
</script>
