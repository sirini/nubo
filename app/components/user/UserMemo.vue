<template>
  <button
    v-if="editable && canWrite"
    type="button"
    class="inline-flex max-w-full shrink-0 cursor-pointer items-center gap-1 rounded align-middle text-xs font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    :class="memo ? chip : 'p-1 text-muted-foreground transition-colors hover:text-foreground'"
    :title="memo ? detail : t('memo.write')"
    :aria-label="memo ? t('memo.editAria', { memo: text }) : t('memo.writeAria', { name: recoverChars(user.name) })"
    @click="store.target = { uid: user.uid, name: user.name }"
  >
    <StickyNoteIcon class="size-3 shrink-0" />
    <span v-if="memo" class="max-w-48 truncate">{{ text }}</span>
  </button>
  <span
    v-else-if="memo"
    class="inline-flex max-w-36 shrink-0 items-center gap-1 align-middle text-xs font-normal"
    :class="chip"
    :title="detail"
  >
    <StickyNoteIcon class="size-3 shrink-0" :aria-label="t('memo.title')" />
    <span class="truncate">{{ text }}</span>
  </span>
</template>

<script setup lang="ts">
import { StickyNoteIcon } from "lucide-vue-next"

// 목록에서는 이름 옆에 보여 주기만 하고, 글 보기·댓글·프로필에서는 눌러서 쓰고 고친다.
const props = defineProps<{ user: { uid: number; name: string }; editable?: boolean }>()
const { t } = useI18n()
const auth = useAuthStore()
const store = useUserMemoStore()
const chip = "rounded bg-foreground/10 px-1.5 py-0.5 text-foreground"

const canWrite = computed(() => auth.isLoggedIn && props.user.uid > 0 && props.user.uid !== auth.user.uid)
const memo = computed(() => (canWrite.value ? store.byUser.get(props.user.uid) : undefined))
const text = computed(() => recoverChars(memo.value?.memo ?? ""))
const detail = computed(() => {
  const first = recoverChars(memo.value?.firstName ?? "")
  return first && first !== recoverChars(props.user.name)
    ? `${text.value} · ${t("memo.firstName", { name: first })}`
    : text.value
})

onMounted(store.load)
</script>
