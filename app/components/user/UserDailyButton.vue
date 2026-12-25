<template>
  <Popover v-if="store.status" v-model:open="open">
    <PopoverTrigger as-child>
      <Button
        variant="ghost"
        class="relative h-8 gap-1 rounded-md px-2 text-muted-foreground hover:bg-accent hover:text-foreground"
        :aria-label="label"
      >
        <FlameIcon class="size-4" :class="store.status.checkedIn ? 'text-primary' : ''" />
        <span v-if="store.status.streak > 0" class="text-xs font-semibold tabular-nums">{{ store.status.streak }}</span>
        <span v-if="!store.status.checkedIn" class="absolute right-1 top-1 size-2 rounded-full bg-primary" aria-hidden="true"></span>
      </Button>
    </PopoverTrigger>
    <PopoverContent align="end" class="w-[min(22rem,calc(100vw-1.5rem))] p-4">
      <UserDailyPanel :status="store.status" />
      <Button variant="outline" size="sm" class="mt-4 w-full" as-child @click="open = false">
        <NuxtLink :to="`/user/${auth.user.uid}`">{{ t("daily.openProfile") }}</NuxtLink>
      </Button>
    </PopoverContent>
  </Popover>
</template>

<script setup lang="ts">
import { FlameIcon } from "lucide-vue-next"
import UserDailyPanel from "./UserDailyPanel.vue"

const { t } = useI18n()
const auth = useAuthStore()
const store = useDailyStore()
const { refreshSignal } = useAchievementInbox()
const open = ref(false)
const label = computed(() =>
  store.status?.checkedIn
    ? t("daily.buttonDone", { days: store.status.streak })
    : t("daily.buttonReady"),
)

onMounted(() => store.load())
watch(() => auth.user.uid, () => store.load())
// 글이나 댓글을 올린 직후에 채운 활동을 바로 알려 준다.
watch(refreshSignal, () => store.load(true))
watch(open, (value) => value && store.load(true))
</script>
