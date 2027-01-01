<template>
  <section class="border-t p-4 sm:p-6">
    <h3 class="font-semibold">익명 게시판</h3>
    <p class="mt-1 text-sm leading-6 text-muted-foreground">
      {{ state?.anonymous ? "이 게시판은 익명 게시판입니다. 다시 이름을 남기는 게시판으로 바꿀 수 없습니다." : "누가 썼는지 운영자도 알 수 없는 게시판으로 만듭니다. 한번 켜면 끌 수 없습니다." }}
    </p>

    <template v-if="state && (state.anonymous || canEnable)">
      <AnonymousNotice class="mt-4" />
      <div class="mt-4 rounded-lg border border-border/70 px-4 py-3 text-sm leading-6">
        <p class="font-medium">운영자가 알아 둘 것</p>
        <ul class="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
          <li v-for="item in LIMITS" :key="item">{{ item }}</li>
        </ul>
      </div>
    </template>

    <p v-if="state && !state.anonymous && !canEnable" class="mt-4 rounded-md bg-muted px-4 py-3 text-sm leading-6">
      {{ state.typeOk ? "글이 있었던 게시판은 익명으로 바꿀 수 없습니다. 지운 글에도 쓴 사람이 남아 있기 때문입니다. 아래의 게시판 복사로 새 게시판을 만든 다음 켜 주세요." : "일반 게시판과 갤러리만 익명으로 만들 수 있습니다." }}
    </p>
    <div v-if="canEnable" class="mt-4 flex justify-end"><Button type="button" :disabled="isBusy" @click="isAsking = true">익명 게시판으로 만들기</Button></div>

    <CommonVConfirmDialog
      v-model="isAsking"
      title="익명 게시판으로 만들기"
      desc="한번 켜면 끌 수 없고, 글쓴이를 찾거나 제재할 수 없습니다. 포인트와 비밀글, 새 글 메일 설정은 꺼집니다."
      cancel-text="취소"
      confirm-text="익명으로 만들기"
      @confirm="enable"
    />
  </section>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import AnonymousNotice from "~/components/board/AnonymousNotice.vue"
import type { AnonymousBoardState } from "~/types/anonymous"

const LIMITS = [
  "글쓴이를 찾거나 제재할 수 없습니다. 글쓴이를 묻는 요청을 받아도 줄 것이 없습니다.",
  "신고된 글은 지울 수만 있습니다. 내용을 고칠 수는 없습니다.",
  "한 회원이 한 시간에 쓸 수 있는 글은 5편, 댓글과 본문 사진은 30개까지입니다. 이 횟수는 서버 메모리에서만 셉니다.",
  "공감, 투표, 스크랩, 이모티콘, 임시 저장함, AI 도움은 누가 썼는지 남기 때문에 쓸 수 없습니다. 첨부는 사진만 됩니다.",
  "공지는 익명이 아니라 올린 관리자의 이름으로 나옵니다.",
  "웹 서버의 접속 기록과 DB의 바이너리 로그에는 글을 올린 정확한 시각이 남을 수 있습니다. 켜기 전에 docs/SECURITY_LOGS.md의 '익명 게시판'을 보고 줄여 주세요.",
]
const props = defineProps<{ boardUid: number }>()
const emit = defineEmits<{ enabled: [] }>()
const { t } = useI18n()
const { enableAnonymous, loadAnonymous } = useMemberGroups()
const state = ref<AnonymousBoardState | null>(null)
const isBusy = ref(false)
const isAsking = ref(false)
const canEnable = computed(() => state.value !== null && !state.value.anonymous && !state.value.hasPosts && state.value.typeOk)

const enable = async () => {
  isBusy.value = true
  try {
    const response = await enableAnonymous(props.boardUid)
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    state.value = response.result
    toast.success("익명 게시판으로 만들었습니다")
    emit("enabled")
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    isBusy.value = false
  }
}
onMounted(async () => {
  const response = await loadAnonymous(props.boardUid).catch(() => null)
  if (!response?.success) return void toast.error("익명 게시판 설정을 불러오지 못했습니다")
  state.value = response.result
})
</script>
