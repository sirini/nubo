<template>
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
      <ProfileStudio />
    </TabsContent>
    <TabsContent value="activity">
      <ProfileActivity />
    </TabsContent>
    <TabsContent v-if="!isMe" value="conversation">
      <ProfileConversation />
    </TabsContent>
  </Tabs>

  <ProfileReportDialog v-if="isOpenReportForm" />
</template>

<script setup lang="ts">
import { useNuboProfileContext } from "~/providers/contexts/profile"
import ProfileActivity from "./ProfileActivity.vue"
import ProfileConversation from "./ProfileConversation.vue"
import ProfileReportDialog from "./ProfileReportDialog.vue"
import ProfileStudio from "./ProfileStudio.vue"

// 프로필 아래쪽의 탭: 내 작품 관리, 최근 활동, 1:1 대화. 프로필 스킨은 머리 부분만 따로 그리면 된다.
const { t } = useI18n()
const { isMe, isOpenReportForm } = useNuboProfileContext()
const route = useRoute()
const selectedTab = ref("activity")

watch(
  [isMe, () => route.query.tab],
  ([viewingSelf, requestedTab]) => {
    selectedTab.value = viewingSelf ? "studio" : requestedTab === "conversation" ? "conversation" : "activity"
  },
  { immediate: true },
)

useChatConversation(computed(() => !isMe.value && selectedTab.value === "conversation"))
</script>
