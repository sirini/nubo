<template>
  <header class="border-y border-foreground py-8 sm:py-12">
    <div class="flex flex-col gap-7 sm:flex-row sm:items-end sm:gap-10">
      <Avatar class="size-28 shrink-0 rounded-none sm:size-36">
        <AvatarImage :src="profileUser.profile" class="rounded-none object-cover" />
        <AvatarFallback class="folio-serif rounded-none bg-media text-3xl">{{ profileUser.name.substring(0, 1) }}</AvatarFallback>
      </Avatar>

      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 class="folio-serif min-w-0 break-words text-4xl leading-tight sm:text-5xl">{{ recoverChars(profileUser.name) }}</h1>
          <span v-if="profileUser.admin" class="folio-engrave border border-foreground px-1.5 py-0.5 text-xs font-medium">{{ t("profile.adminBadge") }}</span>
          <UserMemo editable :user="profileUser" />
        </div>
        <p class="folio-serif mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
          {{ recoverChars(profileUser.signature) || t("profile.noSignature") }}
        </p>
      </div>
    </div>

    <div class="mt-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <dl class="folio-engrave flex flex-wrap gap-x-10 gap-y-3">
        <div>
          <dt class="text-xs text-muted-foreground">{{ t("folioSkin.level") }}</dt>
          <dd class="text-2xl font-medium leading-none">{{ profileUser.level }}</dd>
        </div>
        <div>
          <dt class="text-xs text-muted-foreground">{{ t("folioSkin.joined") }}</dt>
          <dd class="text-2xl font-medium leading-none">{{ date(profileUser.signup) }}</dd>
        </div>
        <div v-if="isMe">
          <dt class="text-xs text-muted-foreground">{{ t("folioSkin.point") }}</dt>
          <dd class="text-2xl font-medium leading-none">{{ num(myPoint) }}</dd>
        </div>
      </dl>

      <div class="flex flex-wrap gap-2">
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
          <Button size="sm" variant="ghost" class="cursor-pointer gap-2 text-muted-foreground" :disabled="profileUser.admin" @click="openReportForm(profileUser.uid)">
            <SirenIcon class="size-4" />{{ t("profile.report") }}
          </Button>
        </template>
      </div>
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
