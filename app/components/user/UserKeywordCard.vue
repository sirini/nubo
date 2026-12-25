<template>
  <Card v-if="loaded">
    <CardHeader>
      <CardTitle class="flex items-center gap-2 text-base">
        <BellRingIcon class="size-4" />{{ t("keyword.title") }}
        <span class="text-sm font-normal text-muted-foreground tabular-nums">{{ keywords.length }}/{{ LIMIT }}</span>
      </CardTitle>
      <CardDescription>{{ t("keyword.desc") }}</CardDescription>
    </CardHeader>
    <CardContent class="space-y-3">
      <form class="flex gap-2" @submit.prevent="add">
        <Input v-model="input" maxlength="30" :aria-label="t('keyword.input')" :placeholder="t('keyword.placeholder')" :disabled="keywords.length >= LIMIT" />
        <Button type="submit" class="shrink-0" :disabled="saving || input.trim().length < 2 || keywords.length >= LIMIT">
          <Spinner v-if="saving" />{{ t("keyword.add") }}
        </Button>
      </form>
      <ul v-if="keywords.length" class="flex flex-wrap gap-2">
        <li v-for="keyword in keywords" :key="keyword" class="inline-flex items-center gap-1 rounded-full border border-border/80 py-1 pl-3 pr-1 text-sm">
          {{ recoverChars(keyword) }}
          <button
            type="button"
            class="grid size-6 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
            :aria-label="t('keyword.removeAria', { keyword: recoverChars(keyword) })"
            :disabled="saving"
            @click="save(keywords.filter((item) => item !== keyword))"
          >
            <XIcon class="size-3.5" />
          </button>
        </li>
      </ul>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { BellRingIcon, XIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"

const LIMIT = 20
const { t } = useI18n()
const { getKeywords, saveKeywords } = useReward()
const keywords = ref<string[]>([])
const input = ref("")
const loaded = ref(false)
const saving = ref(false)

onMounted(async () => {
  try {
    const response = await getKeywords()
    if (!response.success) return
    keywords.value = response.result ?? []
    loaded.value = true
  } catch {
    // 이 기능을 모르는 GOAPI라면 카드를 보여 주지 않는다.
  }
})

const save = async (next: string[]) => {
  if (saving.value) return false
  saving.value = true
  try {
    // 저장된 값은 특수문자가 바뀌어 있으므로 원래 글자로 되돌려 보낸다.
    const response = await saveKeywords(next.map(recoverChars))
    if (!response.success) {
      toast.error(apiErrorText(response.error, t))
      return false
    }
    keywords.value = response.result ?? []
    return true
  } catch (e) {
    toast.error(apiErrorText(e, t))
    return false
  } finally {
    saving.value = false
  }
}
const add = async () => {
  const word = input.value.trim()
  if (word.length < 2) return
  if (await save([...keywords.value, word])) input.value = ""
}
</script>
