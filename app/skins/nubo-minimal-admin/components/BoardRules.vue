<template>
  <section class="border-t p-4 sm:p-6">
    <h3 class="font-semibold">글쓰기 규칙</h3>
    <p class="mt-1 text-sm text-muted-foreground">회원이 글을 쓸 때 지킬 것을 정합니다. 숫자를 0으로 두면 정하지 않은 것입니다. 길이, 첨부, 잠금은 게시판 관리자에게 적용하지 않습니다.</p>

    <div class="mt-4 space-y-3">
      <label v-for="item in CHECKS" :key="item.key" class="flex cursor-pointer items-start gap-3 text-sm">
        <Checkbox v-model="rule[item.key]" class="mt-0.5" />
        <span><span class="block font-medium">{{ item.name }}</span><span class="block text-muted-foreground">{{ item.hint }}</span></span>
      </label>
    </div>
    <div class="mt-5 grid gap-4 sm:grid-cols-2">
      <label v-for="item in NUMBERS" :key="item.key" class="block text-sm">
        <span class="font-medium">{{ item.name }}</span>
        <Input v-model.number="rule[item.key]" type="number" min="0" :max="item.max" inputmode="numeric" class="mt-1.5 h-9" />
      </label>
    </div>

    <h3 class="mt-8 font-semibold">위아래 안내 글</h3>
    <p class="mt-1 text-sm text-muted-foreground">글 목록과 글 화면의 맨 위와 맨 아래에 보여 줄 내용입니다. 한 줄이 한 문단이 됩니다. 링크나 그림이 필요하면 HTML로 적어 주세요.</p>
    <Textarea v-model="header" class="mt-4" aria-label="위쪽 안내 글" rows="4" placeholder="위쪽에 보여 줄 내용" />
    <Textarea v-model="footer" class="mt-3" aria-label="아래쪽 안내 글" rows="4" placeholder="아래쪽에 보여 줄 내용" />
    <div class="mt-4 flex justify-end"><Button type="button" :disabled="isSaving || !isLoaded" @click="ask">규칙과 안내 글 저장</Button></div>

    <CommonVConfirmDialog
      v-model="isAsking"
      title="내 글만 보이는 게시판으로 바꾸기"
      desc="지금까지 올라온 글이 모두 비밀글로 바뀝니다. 나중에 이 규칙을 끄더라도 글은 비밀글로 남습니다. 공지는 그대로 모두에게 보입니다."
      cancel-text="취소"
      confirm-text="바꾸기"
      @confirm="save"
    />
  </section>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import { BOARD_RULE, type BoardRule, type BoardRuleParam } from "~/types/boardRule"
import { templateFromText, templateToText } from "~/utils/postTemplate"

type Keys<T> = { [K in keyof BoardRule]: BoardRule[K] extends T ? K : never }[keyof BoardRule]
const CHECKS: { key: Keys<boolean>; name: string; hint: string }[] = [
  { key: "ownOnly", name: "내 글만 보이기", hint: "1:1 문의처럼 씁니다. 회원은 공지와 자기 글만 보고, 게시판 관리자는 모든 글을 봅니다." },
  { key: "alwaysSecret", name: "항상 비밀글", hint: "앞으로 쓰거나 고치는 글이 비밀글이 됩니다. 목록에는 비밀글이라고 나옵니다." },
  { key: "lockCommented", name: "댓글이 달린 글 잠그기", hint: "다른 회원이 댓글을 단 글은 글쓴이가 고치거나 지울 수 없습니다." },
  { key: "mailNewPost", name: "새 글을 메일로 알리기", hint: "새 글이 올라오면 이 게시판의 관리자에게 메일을 보냅니다. 한 시간에 20통까지만 보내고, 비밀글의 내용은 적지 않습니다." },
]
const NUMBERS: { key: Keys<number>; name: string; max: number }[] = [
  { key: "lockDays", name: "며칠 지난 글과 댓글을 잠글까요?", max: 36500 },
  { key: "minLength", name: "본문 최소 글자 수", max: 1000000 },
  { key: "maxLength", name: "본문 최대 글자 수", max: 1000000 },
  { key: "maxFiles", name: "글 하나에 첨부할 파일 수", max: 1000 },
  { key: "maxFileMb", name: "첨부 파일 하나의 크기 (MB)", max: 10240 },
]

const props = defineProps<{ boardUid: number }>()
const { t } = useI18n()
const { loadBoardRule, saveBoardRule } = usePostTools()
const rule = ref<BoardRule>({ ...BOARD_RULE })
const header = ref("")
const footer = ref("")
const wasOwnOnly = ref(false)
const isLoaded = ref(false)
const isSaving = ref(false)
const isAsking = ref(false)
const show = (saved: BoardRuleParam) => {
  rule.value = { ...BOARD_RULE, ...saved.rule }
  wasOwnOnly.value = rule.value.ownOnly
  header.value = templateToText(saved.header)
  footer.value = templateToText(saved.footer)
}

onMounted(async () => {
  try {
    const response = await loadBoardRule(props.boardUid)
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    show(response.result)
    isLoaded.value = true
  } catch (e) {
    toast.error(apiErrorText(e, t))
  }
})
const ask = () => {
  if (rule.value.ownOnly && !wasOwnOnly.value) isAsking.value = true
  else void save()
}
const save = async () => {
  isAsking.value = false
  isSaving.value = true
  // 숫자 칸을 비우면 빈 글자가 들어온다.
  const numbers = Object.fromEntries(NUMBERS.map(({ key }) => [key, Math.max(0, Math.floor(Number(rule.value[key]) || 0))]))
  try {
    const response = await saveBoardRule({
      boardUid: props.boardUid,
      rule: { ...rule.value, ...numbers },
      header: templateFromText(header.value),
      footer: templateFromText(footer.value),
    })
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    show(response.result)
    toast.success("규칙과 안내 글을 저장했습니다")
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    isSaving.value = false
  }
}
</script>
