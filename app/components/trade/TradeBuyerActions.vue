<template>
  <div class="flex flex-wrap gap-2">
    <Button class="flex-1 gap-2" @click="ask">
      <MessagesSquareIcon class="size-4" /> {{ t("trade.askSeller") }}
    </Button>
    <Button
      v-if="trade.watching"
      variant="outline"
      class="gap-2"
      :aria-pressed="trade.watching.mine"
      :disabled="trade.isBusy"
      @click="watchItem"
    >
      <HeartIcon class="size-4" :class="trade.watching.mine ? 'fill-current text-destructive' : ''" />
      {{ trade.watching.mine ? t("trade.watching") : t("trade.watch") }}
      <span class="tabular-nums">{{ trade.watching.count }}</span>
    </Button>
  </div>
</template>

<script setup lang="ts">
import { HeartIcon, MessagesSquareIcon } from "lucide-vue-next"
import type { BoardConfig, BoardListItem } from "~/types/board"

const props = defineProps<{ config: BoardConfig; post: BoardListItem }>()
const { t } = useI18n()
const route = useRoute()
const auth = useAuthStore()
const chat = useChatStore()
const trade = useTradeStore()

const needLogin = () => {
  if (auth.isLoggedIn) return false
  void navigateTo({ path: "/auth/login", query: { redirect: route.fullPath } })
  return true
}
const ask = async () => {
  if (needLogin()) return
  chat.startAbout(props.post.writer.uid, {
    uid: props.post.uid,
    boardId: props.config.id,
    title: props.post.title,
  })
  await navigateTo(`/user/${props.post.writer.uid}?tab=conversation#conversation`)
}
const watchItem = async () => {
  if (needLogin()) return
  await trade.toggleWatch(props.config.uid, props.post.uid)
}
</script>
