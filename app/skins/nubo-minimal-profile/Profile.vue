<template>
  <section class="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
    <AdvanceProfileHeader />

    <UserPointProgressCard v-if="isMe" />

    <UserReminderCard v-if="isMe" />

    <UserKeywordCard v-if="isMe" />

    <UserMemoCard v-if="isMe" />

    <UserAchievementShelf :badges="profileUser.badges ?? []" />

    <ItemShelf v-if="profileUser.uid > 0" :key="profileUser.uid" :user="profileUser" />

    <TradeReputationCard :user-uid="profileUser.uid" />

    <Tabs v-model="selectedTab" class="space-y-6">
      <TabsList class="inline-flex h-9 items-center rounded-md border border-border/80 bg-surface p-0.5">
        <TabsTrigger v-if="isMe" value="studio" class="px-4 text-xs font-medium">
          {{ t("profile.tabStudio") }}
        </TabsTrigger>
        <TabsTrigger value="activity" class="px-4 text-xs font-medium">{{ t("profile.tabActivity") }}</TabsTrigger>
        <TabsTrigger v-if="!isMe" value="conversation" class="px-4 text-xs font-medium">
          {{ t("profile.tabConversation") }}
        </TabsTrigger>
      </TabsList>

      <TabsContent v-if="isMe" value="studio">
        <AdvanceProfileStudio />
      </TabsContent>
      <TabsContent value="activity">
        <AdvanceProfileActivity />
      </TabsContent>
      <TabsContent v-if="!isMe" value="conversation">
        <AdvanceProfileConversation />
      </TabsContent>
    </Tabs>
  </section>

  <AdvanceProfileReportDialog v-if="isOpenReportForm" />
</template>

<script setup lang="ts">
import ItemShelf from "~/components/item/ItemShelf.vue"
import TradeReputationCard from "~/components/trade/TradeReputationCard.vue"
import { useNuboProfileContext } from "~/providers/contexts/profile"
import AdvanceProfileActivity from "./components/AdvanceProfileActivity.vue"
import AdvanceProfileConversation from "./components/AdvanceProfileConversation.vue"
import AdvanceProfileHeader from "./components/AdvanceProfileHeader.vue"
import AdvanceProfileReportDialog from "./components/AdvanceProfileReportDialog.vue"
import AdvanceProfileStudio from "./components/AdvanceProfileStudio.vue"

defineOptions({ name: "NuboMinimalProfilePage" })

const { t } = useI18n()
const { isMe, isOpenReportForm, profileUser } = useNuboProfileContext()
const route = useRoute()
const selectedTab = ref("activity")

watch(
  [isMe, () => route.query.tab],
  ([viewingSelf, requestedTab]) => {
    selectedTab.value = viewingSelf
      ? "studio"
      : requestedTab === "conversation"
        ? "conversation"
        : "activity"
  },
  { immediate: true },
)

useChatConversation(computed(() => !isMe.value && selectedTab.value === "conversation"))
</script>
