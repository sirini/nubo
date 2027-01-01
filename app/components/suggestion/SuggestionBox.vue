<template>
  <section v-if="board?.enabled" v-bind="$attrs">
    <div v-if="board.items.length" class="mb-10">
      <h2 class="nubo-section-title">{{ t("suggestion.notes") }}</h2>
      <ul class="mt-3">
        <li v-for="item in board.items" :key="item.uid" class="max-w-[46em] border-t border-border py-4">
          <p class="whitespace-pre-line break-words leading-7">{{ recoverChars(item.content) }}</p>
          <p class="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <NuxtLink class="font-semibold underline-offset-4 hover:underline" :to="`/user/${item.user.uid}`">{{ recoverChars(item.user.name) }}</NuxtLink>
            <span>{{ t(SUGGESTION_KIND_LABEL[item.kind]) }}</span>
            <a v-if="item.source" class="underline underline-offset-4" :href="recoverChars(item.source)" target="_blank" rel="nofollow noopener ugc">{{ t("suggestion.sourceLink") }}: {{ linkHost(recoverChars(item.source)) }}</a>
          </p>
        </li>
      </ul>
    </div>

    <div class="suggestion-ask rounded-xl border border-border/80 bg-card px-6 py-8 sm:px-10">
      <h2 class="nubo-section-title text-balance break-keep">{{ heading || t("suggestion.askTitle") }}</h2>
      <p class="mt-2 max-w-[38em] break-keep text-sm leading-7 text-muted-foreground">{{ desc || t("suggestion.askDesc") }}</p>
      <div class="mt-5 flex flex-wrap gap-3">
        <Button v-if="auth.isLoggedIn" type="button" @click="open">{{ t("suggestion.send") }}</Button>
        <Button v-else as-child><NuxtLink :to="{ path: '/auth/login', query: { redirect: target } }">{{ t("suggestion.loginFirst") }}</NuxtLink></Button>
        <Button v-if="auth.isLoggedIn" variant="outline" as-child><NuxtLink to="/suggestion">{{ t("suggestion.mine") }}</NuxtLink></Button>
        <slot name="actions" ></slot>
      </div>
      <p v-if="board.helpers.length" class="mt-6 break-keep text-sm leading-6 text-muted-foreground">
        {{ t("suggestion.helpers") }}:
        <template v-for="(helper, index) in board.helpers" :key="helper.uid"><template v-if="index">, </template><NuxtLink class="font-semibold underline-offset-4 hover:underline" :to="`/user/${helper.uid}`">{{ recoverChars(helper.name) }}</NuxtLink></template>
      </p>
    </div>

    <Dialog v-model:open="isOpen">
      <DialogContent class="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <form class="grid gap-5" @submit.prevent="submit">
          <DialogHeader>
            <DialogTitle>{{ name }}</DialogTitle>
            <DialogDescription>{{ t("suggestion.notice") }}</DialogDescription>
          </DialogHeader>
          <fieldset v-if="kinds.length > 1">
            <legend class="text-sm font-medium">{{ t("suggestion.kind") }}</legend>
            <div class="mt-2 flex flex-wrap gap-1.5">
              <Button v-for="item in kinds" :key="item" type="button" size="sm" :variant="kind === item ? 'default' : 'outline'" :aria-pressed="kind === item" @click="kind = item">{{ t(SUGGESTION_KIND_LABEL[item]) }}</Button>
            </div>
          </fieldset>
          <div class="space-y-1.5">
            <Label for="suggestion-content">{{ t("suggestion.content") }}</Label>
            <Textarea id="suggestion-content" v-model="content" rows="6" maxlength="1000" :placeholder="t(HINTS[kind])" />
          </div>
          <div class="space-y-1.5">
            <Label for="suggestion-source">{{ t("suggestion.source") }}</Label>
            <Input id="suggestion-source" v-model="source" type="url" maxlength="500" placeholder="https://" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" @click="isOpen = false">{{ t("common.cancel") }}</Button>
            <Button type="submit" :disabled="isSending || content.trim().length < 5">{{ t("suggestion.send") }}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  </section>
  <slot v-else-if="isReady" name="off" ></slot>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import type { MessageKey } from "~/locales"
import { SUGGESTION_KIND, type SuggestionKind } from "~/types/suggestion"
import { linkHost } from "~/utils/deal"

// 어떤 화면에든 놓을 수 있다. target은 그 화면의 주소이고, 같은 주소의 승인된 제안이 여기에 보인다.
defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<{ target: string; name: string; heading?: string; desc?: string; kinds?: SuggestionKind[] }>(), {
  heading: "",
  desc: "",
  kinds: () => [SUGGESTION_KIND.FIX, SUGGESTION_KIND.NOTE],
})
const HINTS: Record<SuggestionKind, MessageKey> = {
  [SUGGESTION_KIND.FIX]: "suggestion.contentFix",
  [SUGGESTION_KIND.NOTE]: "suggestion.contentNote",
  [SUGGESTION_KIND.NEW]: "suggestion.contentNew",
}
const { t } = useI18n()
const auth = useAuthStore()
const { loadBoard, send } = useSuggestion()
// 제안 기능이 없는 예전 GOAPI에서도 화면은 그대로 보인다.
const { data, status } = useAsyncData(`suggestion-${props.target}`, () => loadBoard(props.target).catch(() => null))
const board = computed(() => (data.value?.success ? data.value.result : null))
const isReady = computed(() => status.value === "success" || status.value === "error")

const isOpen = ref(false)
const isSending = ref(false)
const kind = ref<SuggestionKind>(props.kinds[0]!)
const content = ref("")
const source = ref("")
const open = () => (isOpen.value = true)
const submit = async () => {
  isSending.value = true
  try {
    const response = await send({ target: props.target, title: props.name, kind: kind.value, content: content.value, source: source.value.trim() })
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    content.value = source.value = ""
    isOpen.value = false
    toast.success(t("suggestion.sent"))
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    isSending.value = false
  }
}
</script>
