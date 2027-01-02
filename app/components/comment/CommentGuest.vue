<template>
  <!-- 로그인하지 않은 방문자도 먼저 쓰게 하고, 등록할 때 로그인을 받는다. -->
  <div v-if="!canNewMemberComment" class="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
    <p>{{ t("comment.loginRequired") }}</p>
    <Button size="sm" class="h-8 text-xs" as-child><NuxtLink to="/auth/login">{{ t("account.login") }}</NuxtLink></Button>
  </div>
  <div v-else>
    <Textarea v-model="text" :placeholder="t('comment.guestPlaceholder')" :aria-label="t('comment.writeComment')" maxlength="10000" class="min-h-20 bg-background" />
    <div v-if="!asking" class="mt-3 flex justify-end">
      <Button type="button" size="sm" class="h-8 text-xs" :disabled="!isReady" @click="ask">{{ submitLabel }}</Button>
    </div>
    <div v-else ref="panel" role="group" :aria-label="t('account.login')" tabindex="-1" class="mt-3 rounded-lg border border-border/80 bg-card p-4 outline-none">
      <p class="mb-3 text-sm leading-6 text-foreground">{{ t("comment.guestNext") }}</p>
      <SocialLogin :redirect="route.fullPath" />
      <p class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <NuxtLink to="/auth/login" class="underline underline-offset-4 hover:text-foreground">{{ t("comment.guestEmail") }}</NuxtLink>
        <NuxtLink v-if="status?.mode !== 'disabled'" to="/auth/join" class="underline underline-offset-4 hover:text-foreground">{{ t("account.join") }}</NuxtLink>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import SocialLogin from "~/components/auth/SocialLogin.vue"
import { Textarea } from "~/components/ui/textarea"
import { useNuboViewContext } from "~/providers/contexts/view"

defineProps<{ submitLabel: string }>()
const { t } = useI18n()
const route = useRoute()
const { commentTarget, view } = useNuboViewContext()
const { status, load } = useSignupStatus()
const text = ref("")
const asking = ref(false)
const panel = ref<HTMLElement>()

// 막 가입한 회원은 1레벨이다. 더 높은 레벨만 쓰는 곳에서는 써 둔 댓글을 올릴 수 없다.
const canNewMemberComment = computed(() => view.value.config.level.comment <= 1)
const isReady = computed(() => text.value.trim().length >= MIN_COMMENT_LENGTH)

const keep = () => savePendingComment({ postUid: view.value.post.uid, reply: commentTarget.value.reply, text: text.value })
const ask = async () => {
  keep()
  asking.value = true
  void load()
  await nextTick()
  panel.value?.focus({ preventScroll: true })
  panel.value?.scrollIntoView({ block: "nearest" })
}
// 로그인 방법을 보여 준 뒤에 고친 내용도 이어 간다.
watch([text, () => commentTarget.value.reply], () => asking.value && keep())

// 로그인하지 않고 돌아왔으면 쓰던 글자를 다시 보여 준다.
onMounted(() => {
  text.value ||= readPendingComment(view.value.post.uid)?.text ?? ""
})
</script>
