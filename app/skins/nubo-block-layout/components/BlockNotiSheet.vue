<template>
  <Sheet v-model:open="isOpen">
    <SheetTrigger as-child>
      <Button
        variant="ghost"
        size="icon"
        class="relative size-8 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
        :aria-label="unreadCount > 0 ? t('noti.unreadCount', { count: unreadCount }) : t('noti.open')"
      >
        <BellIcon class="size-4" />
        <span
          v-if="unreadCount > 0"
          class="absolute right-1 top-1 inline-flex size-2 rounded-full bg-destructive"
          aria-hidden="true"
        ></span>
      </Button>
    </SheetTrigger>

    <SheetContent side="right" class="flex w-full flex-col gap-0 p-0 sm:max-w-sm">
      <SheetHeader class="border-b border-border/70 px-5 py-4 text-left">
        <div class="flex items-center justify-between gap-2 pr-8">
          <SheetTitle class="text-sm font-semibold tracking-[-0.015em]">
            {{ t("noti.title") }}
            <span v-if="unreadCount > 0" class="ml-1.5 text-xs font-normal text-muted-foreground">
              {{ unreadCount }}
            </span>
          </SheetTitle>

          <Button
            variant="ghost"
            size="sm"
            class="h-7 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
            :disabled="unreadCount === 0 || isReadingAll"
            @click="readAll"
          >
            <LoaderCircleIcon v-if="isReadingAll" class="size-3 animate-spin" />
            <CheckIcon v-else class="size-3" />
            {{ t("noti.markAllRead") }}
          </Button>
        </div>
        <SheetDescription class="text-xs text-muted-foreground">
          {{ t("noti.description") }}
        </SheetDescription>
      </SheetHeader>

      <div class="flex-1 divide-y divide-border/60 overflow-y-auto">
        <div
          v-if="notifications.length === 0"
          class="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center text-sm text-muted-foreground"
        >
          <BellOffIcon class="size-5 opacity-50" />
          <span>{{ t("noti.empty") }}</span>
        </div>

        <button
          v-for="noti in notifications"
          v-else
          :key="noti.uid"
          type="button"
          class="flex w-full items-start gap-3 px-5 py-3.5 text-left transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          :class="{ 'bg-surface/70': !noti.checked }"
          :aria-label="`${presentation(noti).own ? '' : recoverChars(noti.fromUser.name) + t('noti.actorSuffix')} ${presentation(noti).action}. ${presentation(noti).callToAction}`"
          @click="open(noti)"
        >
          <span
            class="mt-2 size-1.5 shrink-0 rounded-full"
            :class="noti.checked ? 'bg-transparent' : 'bg-foreground'"
          ></span>

          <Avatar class="size-8 shrink-0 border border-border/70">
            <AvatarImage :src="noti.fromUser.profile" :alt="noti.fromUser.name" />
            <AvatarFallback class="text-xs">{{ noti.fromUser.name.slice(0, 1) }}</AvatarFallback>
          </Avatar>

          <div class="min-w-0 flex-1 space-y-1">
            <p class="text-[13px] leading-snug text-foreground">
              <span v-if="presentation(noti).own">{{ presentation(noti).action }}</span>
              <template v-else>
                <span class="font-medium">{{ recoverChars(noti.fromUser.name) }}</span>
                <UserMemo :user="noti.fromUser" />
                <span class="text-muted-foreground">{{ t("noti.actorSuffix") }} {{ presentation(noti).action }}</span>
              </template>
            </p>
            <div class="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
              <span class="tabular-nums">{{ date(noti.timestamp) }}</span>
              <span class="font-medium text-foreground/80">{{
                presentation(noti).callToAction
              }}</span>
            </div>
          </div>
          <ChevronRightIcon class="mt-1 size-3.5 shrink-0 text-muted-foreground/70" />
        </button>
      </div>
    </SheetContent>
  </Sheet>
</template>

<script setup lang="ts">
import {
  BellIcon,
  BellOffIcon,
  CheckIcon,
  ChevronRightIcon,
  LoaderCircleIcon,
} from "lucide-vue-next"
import { useNuboLayoutContext } from "~/providers/contexts/layout"
import type { NotificationItem } from "~/types/home"
import { getNotificationPresentation } from "~/utils/notification"

const { t } = useI18n()
const { isLoggedIn, notifications, loadNotifications, openNotification, readAllNotifications } =
  useNuboLayoutContext()
const isOpen = ref(false)
const isReadingAll = ref(false)
const unreadCount = computed(
  () => notifications.value.filter((notification) => !notification.checked).length,
)
const presentation = (notification: NotificationItem) =>
  getNotificationPresentation(notification.type, t)

watch(isOpen, (open) => {
  if (open && isLoggedIn.value) void loadNotifications(10)
})

const open = async (notification: NotificationItem) => {
  isOpen.value = false
  await openNotification(notification)
}

const readAll = async () => {
  if (isReadingAll.value || unreadCount.value === 0) return
  isReadingAll.value = true
  try {
    await readAllNotifications()
  } finally {
    isReadingAll.value = false
  }
}
</script>
