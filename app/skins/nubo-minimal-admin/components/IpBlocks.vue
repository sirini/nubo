<template>
  <div class="space-y-4 rounded-md border p-4">
    <div>
      <h2 class="font-semibold">주소 막기</h2>
      <p class="mt-1 text-sm leading-6 text-muted-foreground">막은 주소에서는 가입, 로그인, 글과 댓글 쓰기를 할 수 없습니다. 글은 계속 읽을 수 있습니다. 회사나 학교, 휴대폰 통신망은 여러 사람이 한 주소를 함께 쓰므로 기한을 짧게 잡는 것이 좋습니다.</p>
    </div>
    <p v-if="list?.unknown" role="alert" class="text-sm leading-6 text-destructive">이 서버는 방문자의 주소를 구분하지 못하고 있습니다. docs/NGINX_CLIENT_IP.md의 설정을 먼저 마쳐야 주소 막기가 동작합니다.</p>
    <form class="grid items-end gap-3 sm:grid-cols-[minmax(12rem,1fr)_minmax(10rem,1fr)_auto_auto]" @submit.prevent="save">
      <label class="block text-sm">주소<Input ref="field" v-model.trim="address" required maxlength="50" placeholder="203.0.113.7 또는 203.0.113.*" autocapitalize="off" spellcheck="false" class="mt-1 h-9" /></label>
      <label class="block text-sm">까닭 (관리자만 봅니다)<Input v-model.trim="memo" maxlength="100" placeholder="예: 광고 글 반복" class="mt-1 h-9" /></label>
      <label class="block text-sm">기한<select v-model="days" class="mt-1 block h-9 w-full rounded-md border bg-background px-3"><option v-for="[value, label] in DAYS" :key="value" :value="value">{{ label }}</option></select></label>
      <Button type="submit" class="h-9" :disabled="isSaving || !address">막기</Button>
    </form>
    <p v-if="list && !list.unknown" class="text-xs text-muted-foreground">지금 쓰시는 주소는 {{ list.current }}입니다. 실수로 스스로를 막지 않도록 이 주소는 받지 않습니다.</p>
    <ul v-if="list?.items.length" class="divide-y border-t text-sm">
      <li v-for="item in list.items" :key="item.uid" class="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
        <span class="font-mono">{{ item.address.replace(/\/32$/, "") }}</span>
        <span class="min-w-0 flex-1 break-words text-muted-foreground">{{ recoverChars(item.memo) }}</span>
        <span class="text-xs text-muted-foreground">{{ item.expires ? `${dateFull(item.expires)}까지` : "풀 때까지" }}</span>
        <Button type="button" variant="outline" size="sm" :disabled="isSaving" :aria-label="`${item.address} 풀기`" @click="run(removeIpBlock(item.uid), '주소를 풀었습니다')">풀기</Button>
      </li>
    </ul>
    <p v-else-if="list" class="border-t pt-4 text-sm text-muted-foreground">막은 주소가 없습니다.</p>
  </div>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import type { Resp } from "~/types/common"
import type { IpBlockList } from "~/types/ipBlock"

const DAYS: [number, string][] = [[1, "하루"], [7, "7일"], [30, "30일"], [365, "1년"], [0, "풀 때까지"]]
const { t } = useI18n()
const { loadIpBlocks, removeIpBlock, saveIpBlock } = usePostTools()
const list = ref<IpBlockList>()
const field = ref<{ $el: HTMLInputElement }>()
const address = ref("")
const memo = ref("")
const days = ref(7)
const isSaving = ref(false)

const run = async (action: Promise<Resp<IpBlockList>>, done = "") => {
  isSaving.value = true
  try {
    const response = await action
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    list.value = response.result
    if (done) toast.success(done)
    return true
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    isSaving.value = false
  }
}
const save = async () => {
  if (!(await run(saveIpBlock(address.value, memo.value, days.value), "주소를 막았습니다"))) return
  address.value = ""
  memo.value = ""
}
onMounted(() => run(loadIpBlocks()))

/** 접속 기록에서 고른 주소를 적어 준다. */
const pick = (value: string) => {
  address.value = value
  field.value?.$el.scrollIntoView({ block: "center" })
  field.value?.$el.focus()
}
defineExpose({ pick })
</script>
