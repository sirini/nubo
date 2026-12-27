<template>
  <header class="bbs-screen border-2 border-(--bbs-screen-deep)">
    <p class="flex items-center justify-between gap-4 border-b border-(--bbs-line) px-5 py-2 text-xs text-muted-foreground sm:px-7">
      <span>{{ t("bbsSkin.memberInfo") }}</span>
      <span class="tabular-nums">{{ t("bbsSkin.memberNumber", { uid: profileUser.uid }) }}</span>
    </p>

    <div class="flex flex-col gap-6 px-5 py-6 sm:flex-row sm:items-start sm:px-7 sm:py-8">
      <Avatar class="size-24 shrink-0 rounded-none border-2 border-(--bbs-line) sm:size-28">
        <AvatarImage :src="profileUser.profile" class="rounded-none" />
        <AvatarFallback class="bbs-pixel rounded-none bg-(--bbs-screen-deep) text-[22px]">{{ profileUser.name.substring(0, 2) }}</AvatarFallback>
      </Avatar>

      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 class="bbs-pixel min-w-0 break-words text-[22px] font-bold leading-snug sm:text-[33px]">{{ recoverChars(profileUser.name) }}</h1>
          <span v-if="profileUser.admin" class="bg-(--bbs-cursor) px-2 py-0.5 text-xs font-semibold text-(--bbs-cursor-on)">{{ t("profile.adminBadge") }}</span>
          <UserMemo editable :user="profileUser" />
        </div>
        <p class="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          {{ recoverChars(profileUser.signature) || t("profile.noSignature") }}
        </p>

        <dl class="mt-5 grid max-w-xl grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 border-t border-(--bbs-line) pt-4 text-sm sm:grid-cols-[auto_1fr_auto_1fr]">
          <dt class="text-muted-foreground">{{ t("bbsSkin.level") }}</dt>
          <dd class="tabular-nums">Lv. {{ profileUser.level }}</dd>
          <dt class="text-muted-foreground">{{ t("bbsSkin.joined") }}</dt>
          <dd class="tabular-nums">{{ date(profileUser.signup) }}</dd>
          <template v-if="isMe">
            <dt class="text-muted-foreground">{{ t("bbsSkin.point") }}</dt>
            <dd class="tabular-nums">{{ num(myPoint) }}</dd>
          </template>
        </dl>
      </div>
    </div>

    <div class="flex flex-wrap gap-2 border-t border-(--bbs-line) px-5 py-3 sm:px-7">
      <template v-if="isMe">
        <ProfileEditSheet>
          <Button size="sm" class="cursor-pointer gap-2"><UserRoundPenIcon class="size-4" />{{ t("profile.editProfile") }}</Button>
        </ProfileEditSheet>
        <Button size="sm" variant="outline" class="cursor-pointer gap-2" as-child>
          <NuxtLink to="/auth/logout"><LogOutIcon class="size-4" />{{ t("account.logout") }}</NuxtLink>
        </Button>
      </template>
      <template v-else>
        <Button size="sm" variant="outline" class="cursor-pointer gap-2" :disabled="profileUser.admin" @click="isOpenBlockDialog = true">
          <UserRoundCheckIcon v-if="isBlockedByMe" class="size-4" />
          <BanIcon v-else class="size-4" />{{ isBlockedByMe ? t("profile.unblock") : t("profile.block") }}
        </Button>
        <Button size="sm" variant="outline" class="cursor-pointer gap-2" :disabled="profileUser.admin" @click="openReportForm(profileUser.uid)">
          <SirenIcon class="size-4" />{{ t("profile.report") }}
        </Button>
      </template>
    </div>
  </header>

  <ProfileBlockDialog v-model:open="isOpenBlockDialog" />
</template>

<script setup lang="ts">
import { BanIcon, LogOutIcon, SirenIcon, UserRoundCheckIcon, UserRoundPenIcon } from "lucide-vue-next"
import ProfileBlockDialog from "~/components/profile/ProfileBlockDialog.vue"
import ProfileEditSheet from "~/components/profile/ProfileEditSheet.vue"
import { useNuboProfileContext } from "~/providers/contexts/profile"

const { t } = useI18n()
const { isBlockedByMe, isMe, myPoint, openReportForm, profileUser } = useNuboProfileContext()
const isOpenBlockDialog = ref(false)
</script>
