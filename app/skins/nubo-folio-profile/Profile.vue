<template>
  <section class="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-8 sm:py-12">
    <FolioProfileHeader />

    <UserPointProgressCard v-if="isMe" />
    <UserReminderCard v-if="isMe" />
    <UserKeywordCard v-if="isMe" />
    <UserMemoCard v-if="isMe" />
    <UserMyCards v-if="isMe" />
    <UserAchievementShelf :badges="profileUser.badges ?? []" />
    <ItemShelf v-if="profileUser.uid > 0" :key="profileUser.uid" :user="profileUser" />
    <TradeReputationCard :user-uid="profileUser.uid" />

    <ProfileTabs />
  </section>
</template>

<script setup lang="ts">
import ItemShelf from "~/components/item/ItemShelf.vue"
import ProfileTabs from "~/components/profile/ProfileTabs.vue"
import TradeReputationCard from "~/components/trade/TradeReputationCard.vue"
import { useNuboProfileContext } from "~/providers/contexts/profile"
import FolioProfileHeader from "./components/FolioProfileHeader.vue"

defineOptions({ name: "NuboFolioProfilePage" })

const { isMe, profileUser } = useNuboProfileContext()
</script>
