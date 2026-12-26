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
        <Sheet>
          <SheetTrigger as-child>
            <Button variant="outline" class="cursor-pointer gap-2">
              <UserRoundPenIcon class="size-4" />{{ t("profile.editProfile") }}
            </Button>
          </SheetTrigger>
          <SheetContent side="right" class="w-full overflow-y-auto px-4 sm:max-w-sm sm:px-6">
            <SheetHeader class="text-left">
              <SheetTitle>{{ t("profile.editProfile") }}</SheetTitle>
              <SheetDescription>{{ t("profile.editProfileDesc") }}</SheetDescription>
            </SheetHeader>
            <div class="grid gap-4 py-6">
              <div class="mb-3 flex flex-col items-center gap-4">
                <Avatar class="size-28 border-2 border-primary/10">
                  <AvatarImage :src="editProfile.profile" :alt="t('profile.previewAlt')" />
                  <AvatarFallback>{{ editProfile.nickname.substring(0, 2) }}</AvatarFallback>
                </Avatar>
                <input ref="fileInputRef" type="file" class="hidden" accept="image/*" @change="changeProfileImage" />
                <Button type="button" variant="secondary" size="sm" class="cursor-pointer" @click="selectProfileImage">{{ t("profile.changePhoto") }}</Button>
              </div>
              <div v-if="myEmail" class="space-y-1">
                <p class="text-sm font-medium">{{ t("profile.loginEmail") }}</p>
                <p class="break-all text-sm">{{ myEmail }}</p>
                <p class="text-xs leading-5 text-muted-foreground">{{ t("profile.loginEmailHint") }}</p>
              </div>
              <Label for="advance-password1">{{ t("profile.newPassword") }}</Label>
              <Input id="advance-password1" v-model="editProfile.password1" type="password" autocomplete="new-password" :placeholder="t('profile.newPasswordPlaceholder')" />
              <Label for="advance-password2">{{ t("profile.newPasswordConfirm") }}</Label>
              <Input id="advance-password2" v-model="editProfile.password2" type="password" autocomplete="new-password" />
              <template v-if="editProfile.password1 || editProfile.password2">
                <Label for="advance-current-password">{{ t("profile.currentPassword") }}</Label>
                <Input id="advance-current-password" v-model="editProfile.currentPassword" type="password" autocomplete="current-password" />
                <p class="text-xs leading-5 text-muted-foreground">
                  {{ t("profile.currentPasswordHint") }}
                  <NuxtLink to="/auth/reset-password" class="font-medium text-foreground underline underline-offset-4">{{ t("auth.forgotPassword") }}</NuxtLink>
                </p>
              </template>
              <Label for="advance-nickname">{{ t("profile.nickname") }}</Label>
              <Input id="advance-nickname" v-model="editProfile.nickname" />
              <Label for="advance-signature">{{ t("profile.signature") }}</Label>
              <Textarea id="advance-signature" v-model="editProfile.signature" class="h-28 resize-none" />
              <div class="space-y-2 border-t border-border/70 pt-3">
                <Label>{{ t("locale.label") }}</Label>
                <LocaleSwitcher variant="inline" />
              </div>
              <UserNaverLink />
            </div>
            <SheetFooter>
              <Button class="w-full cursor-pointer gap-2" @click="updateMyProfile">
                <Spinner v-if="isLoading" />
                <CheckCircle2Icon v-else class="size-4" />{{ t("profile.saveChanges") }}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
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

  <AlertDialog v-model:open="isOpenBlockDialog">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{{ isBlockedByMe ? t("profile.unblockConfirmTitle") : t("profile.blockConfirmTitle") }}</AlertDialogTitle>
        <AlertDialogDescription>
          {{ isBlockedByMe ? t("profile.unblockConfirmDesc") : t("profile.blockConfirmDesc") }}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>{{ t("common.cancel") }}</AlertDialogCancel>
        <AlertDialogAction @click="confirmBlockChange">{{ isBlockedByMe ? t("profile.unblock") : t("profile.block") }}</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>

<script setup lang="ts">
import { BanIcon, CalendarDaysIcon, CheckCircle2Icon, CoinsIcon, GraduationCapIcon, LogOutIcon, ShieldCheckIcon, SirenIcon, UserRoundCheckIcon, UserRoundPenIcon } from "lucide-vue-next"
import LocaleSwitcher from "~/components/common/LocaleSwitcher.vue"
import { useNuboProfileContext } from "~/providers/contexts/profile"

const { t } = useI18n()
const { changeProfileImage, changeUserBlock, editProfile, isBlockedByMe, isLoading, isMe, myEmail, myPoint, openReportForm, profileUser, updateMyProfile } = useNuboProfileContext()
const fileInputRef = ref<HTMLInputElement | null>(null)
const isOpenBlockDialog = ref(false)

const selectProfileImage = () => {
  if (!fileInputRef.value) return
  fileInputRef.value.value = ""
  fileInputRef.value.click()
}

const confirmBlockChange = async () => {
  await changeUserBlock()
  isOpenBlockDialog.value = false
}
</script>
