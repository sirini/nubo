<template>
  <Card class="overflow-hidden border-stone-200/70 bg-linear-to-br from-amber-50/70 via-background to-orange-50/50 dark:border-stone-800 dark:from-stone-950 dark:to-amber-950/20">
    <CardContent class="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
      <Avatar class="size-24 border-4 border-background shadow-lg sm:size-28">
        <AvatarImage :src="profileUser.profile" />
        <AvatarFallback class="text-2xl">{{ profileUser.name.substring(0, 2) }}</AvatarFallback>
      </Avatar>

      <div class="min-w-0 flex-1 space-y-3">
        <div class="flex flex-wrap items-center gap-3">
          <h1 class="truncate text-3xl font-semibold tracking-tight">
            {{ recoverChars(profileUser.name) }}
          </h1>
          <UserMemo editable :user="profileUser" />
          <Badge v-if="profileUser.admin" variant="outline" class="gap-1.5">
            <ShieldCheckIcon class="size-3.5" /> {{ t("profile.adminBadge") }}
          </Badge>
        </div>
        <p class="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          {{ recoverChars(profileUser.signature) || t("profile.noSignature") }}
        </p>
        <div class="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <span class="inline-flex items-center gap-1.5"><GraduationCapIcon class="size-4" />Lv. {{ profileUser.level }}</span>
          <span class="inline-flex items-center gap-1.5"><CalendarDaysIcon class="size-4" />{{ t("profile.joinedAt", { date: date(profileUser.signup) }) }}</span>
          <span v-if="isMe" class="inline-flex items-center gap-1.5"><CoinsIcon class="size-4" />{{ t("profile.points", { count: num(myPoint) }) }}</span>
        </div>
      </div>

      <div v-if="isMe" class="flex shrink-0 flex-wrap gap-2">
        <ProfileEditSheet>
          <Button variant="outline" class="cursor-pointer gap-2">
            <UserRoundPenIcon class="size-4" />{{ t("profile.editProfile") }}
          </Button>
        </ProfileEditSheet>
        <Button variant="outline" class="cursor-pointer gap-2" as-child>
          <NuxtLink to="/auth/logout"><LogOutIcon class="size-4" />{{ t("account.logout") }}</NuxtLink>
        </Button>
      </div>

      <div v-else class="flex shrink-0 flex-wrap gap-2">
        <Button variant="destructive" class="cursor-pointer gap-2" :disabled="profileUser.admin" @click="openReportForm(profileUser.uid)">
          <SirenIcon class="size-4" />{{ t("profile.report") }}
        </Button>
        <Button variant="outline" class="cursor-pointer gap-2" :disabled="profileUser.admin" @click="isOpenBlockDialog = true">
          <UserRoundCheckIcon v-if="isBlockedByMe" class="size-4" />
          <BanIcon v-else class="size-4" />{{ isBlockedByMe ? t("profile.unblock") : t("profile.block") }}
        </Button>
      </div>
    </CardContent>
  </Card>

  <ProfileBlockDialog v-model:open="isOpenBlockDialog" />
</template>

<script setup lang="ts">
import { BanIcon, CalendarDaysIcon, CoinsIcon, GraduationCapIcon, LogOutIcon, ShieldCheckIcon, SirenIcon, UserRoundCheckIcon, UserRoundPenIcon } from "lucide-vue-next"
import ProfileBlockDialog from "~/components/profile/ProfileBlockDialog.vue"
import ProfileEditSheet from "~/components/profile/ProfileEditSheet.vue"
import { useNuboProfileContext } from "~/providers/contexts/profile"

const { t } = useI18n()
const { isBlockedByMe, isMe, myPoint, openReportForm, profileUser } = useNuboProfileContext()
const isOpenBlockDialog = ref(false)
</script>
