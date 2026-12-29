<template>
  <section class="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
    <AdvanceProfileHeader />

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
import AdvanceProfileHeader from "./components/AdvanceProfileHeader.vue"

defineOptions({ name: "NuboMinimalProfilePage" })

const { isMe, profileUser } = useNuboProfileContext()
</script>
