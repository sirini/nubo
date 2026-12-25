<template>
  <Card id="conversation" class="scroll-mt-24 overflow-hidden">
    <CardHeader>
      <CardTitle class="flex items-center gap-2 text-base"><MessagesSquareIcon class="size-4" />{{ t("profile.conversationTitle", { name: recoverChars(profileUser.name) }) }}</CardTitle>
      <CardDescription>{{ t("profile.conversationDesc") }}</CardDescription>
    </CardHeader>
    <CardContent>
      <div ref="chatAreaRoot">
        <ScrollArea class="h-80 rounded-lg border bg-muted/20 p-4">
          <div class="space-y-3">
            <div v-for="history in chatHistories" :key="history.uid" :class="['flex items-end gap-2', history.userUid === chatMyUid ? 'justify-end' : 'justify-start']">
              <Avatar v-if="history.userUid !== chatMyUid" class="size-9 shrink-0 border">
                <AvatarImage :src="profileUser.profile" :alt="t('profile.avatarAlt', { name: recoverChars(profileUser.name) })" />
                <AvatarFallback><CircleUserRoundIcon class="size-6" /></AvatarFallback>
              </Avatar>
              <button
                v-if="history.userUid !== chatMyUid"
                type="button"
                class="order-last cursor-pointer self-center rounded-md p-1.5 text-muted-foreground/60 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                :aria-label="t('report.titleChat')"
                :title="t('report.titleChat')"
                @click="reportUid = history.uid"
              >
                <FlagIcon class="size-3.5" />
              </button>
              <div :class="['max-w-[82%] rounded-2xl px-3 py-2 text-sm', history.userUid === chatMyUid ? 'bg-primary text-primary-foreground' : 'bg-background shadow-sm']">
                <NuxtLink
                  v-if="history.post"
                  :to="`/board/${history.post.boardId}/${history.post.uid}`"
                  class="mb-1 block truncate text-xs underline underline-offset-2 opacity-80 hover:opacity-100"
                >{{ t("trade.aboutListing", { title: recoverChars(history.post.title) }) }}</NuxtLink>
                <ChatMessageText :message="history.message" :inverted="history.userUid === chatMyUid" />
                <div class="mt-1 text-right text-[10px] opacity-70">
                  {{ dateFull(history.timestamp) }}
                  <span v-if="history.uid === latestOutgoingUid"> · {{ history.readAt > 0 ? t("profile.messageRead") : t("profile.messageSent") }}</span>
                </div>
              </div>
            </div>
            <p v-if="!chatHistories.length" class="py-24 text-center text-sm text-muted-foreground">{{ t("profile.noConversation") }}</p>
          </div>
        </ScrollArea>
      </div>
      <div v-if="chat.post" class="mt-3 flex items-center justify-between gap-3 rounded-lg border border-border/80 bg-surface px-3 py-2 text-sm">
        <NuxtLink :to="`/board/${chat.post.boardId}/${chat.post.uid}`" class="truncate hover:underline">
          {{ t("trade.aboutListing", { title: recoverChars(chat.post.title) }) }}
        </NuxtLink>
        <button type="button" class="cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" :aria-label="t('trade.dropListing')" @click="chat.post = null">
          <XIcon class="size-4" />
        </button>
      </div>
      <RestrictionNotice class="mt-3" :scopes="[SANCTION.CHAT]" />
      <div class="mt-3 flex gap-2">
        <Input v-model="chatMessage" :placeholder="isBlockedByMe ? t('profile.blockedChatPlaceholder') : isLoggedIn ? t('profile.chatPlaceholder') : t('profile.loginRequiredChat')" :disabled="!isLoggedIn || isBlockedByMe" @keyup.enter="sendChatMessage" />
        <Button class="cursor-pointer gap-2" :disabled="!isLoggedIn || isBlockedByMe" @click="sendChatMessage">
          <Spinner v-if="isLoading" /><SendIcon v-else class="size-4" />{{ t("profile.send") }}
        </Button>
      </div>
    </CardContent>
  </Card>
  <ReportDialog v-model:open="isReporting" :target-type="REPORT_TARGET.CHAT" :target-uid="reportUid" />
</template>

<script setup lang="ts">
import { CircleUserRoundIcon, FlagIcon, MessagesSquareIcon, SendIcon, XIcon } from "lucide-vue-next"
import ReportDialog from "~/components/moderation/ReportDialog.vue"
import RestrictionNotice from "~/components/moderation/RestrictionNotice.vue"
import { useNuboProfileContext } from "~/providers/contexts/profile"
import { REPORT_TARGET, SANCTION } from "~/types/moderation"
import { latestOutgoingMessageUid } from "~/utils/chat"

const { t } = useI18n()
const { chatHistories, chatMessage, chatMyUid, isBlockedByMe, isLoading, isLoggedIn, profileUser, sendChatMessage } = useNuboProfileContext()
const chat = useChatStore()
const reportUid = ref(0)
const isReporting = computed({
  get: () => reportUid.value > 0,
  set: (opened: boolean) => {
    if (!opened) reportUid.value = 0
  },
})
const chatAreaRoot = ref<HTMLElement | null>(null)
const latestMessageUid = computed(() => chatHistories.value.at(-1)?.uid)
const latestOutgoingUid = computed(() => latestOutgoingMessageUid(chatHistories.value, chatMyUid.value))
useChatAutoScroll(chatAreaRoot, latestMessageUid)
</script>
