<template>
  <section v-if="poll" class="my-6" :aria-label="t('extra.poll')">
    <form class="rounded-xl border border-border/80 bg-card p-4 sm:p-5" @submit.prevent="vote(picked)">
      <h2 class="font-semibold leading-7 text-foreground">{{ recoverChars(poll.question) }}</h2>
      <p class="nubo-meta mt-0.5">{{ status }}</p>

      <ul v-if="showsResult" class="mt-4 space-y-3 text-sm">
        <li v-for="choice in poll.choices" :key="choice.uid">
          <div class="flex items-baseline justify-between gap-3">
            <span class="min-w-0 break-words" :class="poll.mine.includes(choice.uid) && 'font-semibold'">
              {{ recoverChars(choice.label) }}
              <span v-if="poll.mine.includes(choice.uid)" class="ml-1 text-xs font-normal text-primary">{{ t("extra.pollMine") }}</span>
            </span>
            <span class="shrink-0 text-xs text-muted-foreground tabular-nums">{{ t("extra.pollVotes", { count: choice.votes, percent: percentOf(choice.votes) }) }}</span>
          </div>
          <div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <div class="h-full rounded-full bg-primary" :style="{ width: `${percentOf(choice.votes)}%` }"></div>
          </div>
        </li>
      </ul>
      <fieldset v-else class="mt-3 space-y-0.5 text-sm">
        <legend class="sr-only">{{ recoverChars(poll.question) }}</legend>
        <label v-for="choice in poll.choices" :key="choice.uid" class="flex min-h-10 cursor-pointer items-center gap-3 rounded-lg px-2 hover:bg-accent/60">
          <input
            :type="poll.max === 1 ? 'radio' : 'checkbox'"
            name="poll"
            class="size-4 shrink-0 accent-primary"
            :checked="picked.includes(choice.uid)"
            :disabled="poll.max > 1 && picked.length >= poll.max && !picked.includes(choice.uid)"
            @change="pick(choice.uid)"
          />
          <span class="min-w-0 break-words">{{ recoverChars(choice.label) }}</span>
        </label>
      </fieldset>

      <div v-if="!poll.closed" class="mt-4 flex flex-wrap items-center gap-2">
        <template v-if="showsResult">
          <Button type="button" variant="outline" size="sm" class="h-8 text-xs" @click="reopen">{{ poll.mine.length ? t("extra.pollAgain") : t("extra.pollBack") }}</Button>
        </template>
        <template v-else>
          <Button v-if="auth.isLoggedIn" type="submit" size="sm" class="h-8 text-xs" :disabled="!picked.length || isSending">{{ t("extra.pollSubmit") }}</Button>
          <Button v-else size="sm" class="h-8 text-xs" as-child><NuxtLink to="/auth/login">{{ t("extra.pollLogin") }}</NuxtLink></Button>
          <Button type="button" variant="ghost" size="sm" class="h-8 text-xs text-muted-foreground" @click="isResult = true">{{ t("extra.pollResult") }}</Button>
        </template>
      </div>
    </form>
  </section>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import { useNuboViewContext } from "~/providers/contexts/view"
import type { Poll } from "~/types/extra"

const { t } = useI18n()
const auth = useAuthStore()
const { view } = useNuboViewContext()
const { votePoll } = usePostTools()
const poll = ref<Poll | undefined>()
const picked = ref<number[]>([])
const isResult = ref(false)
const isSending = ref(false)

const show = (next: Poll | undefined) => {
  poll.value = next
  picked.value = [...(next?.mine ?? [])]
  isResult.value = picked.value.length > 0
}
watch(() => view.value.poll, show, { immediate: true })

const showsResult = computed(() => isResult.value || poll.value?.closed === true)
const total = computed(() => (poll.value?.choices ?? []).reduce((sum, choice) => sum + choice.votes, 0))
const percentOf = (votes: number) => (total.value ? Math.round((votes / total.value) * 100) : 0)
const status = computed(() => {
  if (!poll.value) return ""
  const parts = [t("extra.pollVoters", { count: poll.value.voters })]
  if (poll.value.max > 1) parts.push(t("extra.pollMax", { count: poll.value.max }))
  if (poll.value.closed) parts.push(t("extra.pollClosed"))
  else if (poll.value.ends) parts.push(t("extra.pollEnds", { date: dateFull(poll.value.ends) }))
  return parts.join(" · ")
})

const pick = (uid: number) => {
  if (poll.value?.max === 1) picked.value = [uid]
  else if (picked.value.includes(uid)) picked.value = picked.value.filter((item) => item !== uid)
  else picked.value = [...picked.value, uid]
}
const reopen = () => {
  isResult.value = false
}
const vote = async (choices: number[]) => {
  if (!choices.length || isSending.value) return
  isSending.value = true
  try {
    const response = await votePoll(view.value.post.uid, choices)
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    show(response.result)
    toast.success(t("extra.pollDone"))
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    isSending.value = false
  }
}
</script>
