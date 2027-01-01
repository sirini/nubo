<template>
  <section class="border-t p-4 sm:p-6">
    <h3 class="font-semibold">회원 그룹에게만 열기</h3>
    <p class="mt-1 text-sm leading-6 text-muted-foreground">고른 그룹의 회원만 이 게시판을 쓰게 합니다. 최고 관리자와 이 게시판의 관리자는 그룹에 들지 않아도 됩니다. 위의 레벨 설정은 그대로 두었다가, 다시 모두에게 열면 그때부터 쓰입니다.</p>

    <div class="mt-4 space-y-3" role="radiogroup" aria-label="여는 범위">
      <label v-for="item in SCOPES" :key="item.scope" class="flex cursor-pointer items-start gap-3 text-sm">
        <input v-model="scope" type="radio" name="gateScope" :value="item.scope" class="mt-1 accent-primary" />
        <span><span class="block font-medium">{{ item.name }}</span><span class="block text-muted-foreground">{{ item.hint }}</span></span>
      </label>
    </div>

    <div v-if="scope !== GATE.NONE" class="mt-5">
      <p class="text-sm font-medium">들어올 그룹</p>
      <p v-if="isLoaded && !groups.length" class="mt-2 text-sm text-muted-foreground">아직 만든 그룹이 없습니다. 사용자 관리의 '회원 그룹'에서 먼저 만들어 주세요.</p>
      <div class="mt-3 flex flex-wrap gap-x-6 gap-y-3">
        <label v-for="group in groups" :key="group.uid" class="flex cursor-pointer items-center gap-2 text-sm">
          <Checkbox :model-value="chosen.includes(group.uid)" @update:model-value="(value) => toggle(group.uid, value === true)" />{{ recoverChars(group.name) }} <span class="text-muted-foreground">{{ group.members }}명</span>
        </label>
      </div>
    </div>
    <p v-if="scope === GATE.ENTER" class="mt-5 rounded-md bg-muted px-4 py-3 text-sm leading-6">본문에 넣거나 첨부한 이미지는, 그 이미지의 주소를 아는 사람이라면 그룹 밖에서도 열어 볼 수 있습니다. 새어 나가면 안 되는 이미지는 올리지 마세요.</p>
    <div class="mt-4 flex justify-end"><Button type="button" :disabled="isBusy || !isLoaded || (scope !== GATE.NONE && !chosen.length)" @click="save">여는 범위 저장</Button></div>
  </section>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import { GATE, type BoardGate, type GateScope, type MemberGroup } from "~/types/memberGroup"

const SCOPES: { scope: GateScope; name: string; hint: string }[] = [
  { scope: GATE.NONE, name: "모두에게 열기", hint: "게시판 설정의 레벨만 따릅니다." },
  { scope: GATE.ENTER, name: "그룹만 들어오기", hint: "목록, 글, 댓글, 첨부 파일을 그룹 회원만 봅니다. 그룹 밖의 사람에게는 메뉴, 검색, 새 글, 프로필 어디에도 나오지 않습니다." },
  { scope: GATE.WRITE, name: "읽기는 그대로, 쓰기만 그룹", hint: "글과 댓글을 그룹 회원만 씁니다. 읽기는 게시판 설정의 레벨을 따릅니다." },
]
const props = defineProps<{ boardUid: number }>()
const { t } = useI18n()
const { loadGate, loadGroups, saveGate } = useMemberGroups()
const groups = ref<MemberGroup[]>([])
const scope = ref<GateScope>(GATE.NONE)
const chosen = ref<number[]>([])
const isLoaded = ref(false)
const isBusy = ref(false)

const show = (gate: BoardGate) => {
  scope.value = gate.scope
  chosen.value = gate.groups
}
const toggle = (uid: number, on: boolean) => {
  chosen.value = on ? [...chosen.value, uid] : chosen.value.filter((item) => item !== uid)
}
const save = async () => {
  isBusy.value = true
  try {
    const response = await saveGate({ boardUid: props.boardUid, scope: scope.value, groups: scope.value === GATE.NONE ? [] : chosen.value })
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    show(response.result)
    toast.success(response.result.scope === GATE.NONE ? "모두에게 열었습니다" : "고른 그룹에게만 열었습니다")
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    isBusy.value = false
  }
}
onMounted(async () => {
  const [all, gate] = await Promise.all([loadGroups(), loadGate(props.boardUid)]).catch(() => [null, null])
  if (!all?.success || !gate?.success) return void toast.error("회원 그룹을 불러오지 못했습니다")
  groups.value = all.result
  show(gate.result)
  isLoaded.value = true
})
</script>
