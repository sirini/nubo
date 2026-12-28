<template>
  <Sheet>
    <SheetTrigger as-child>
      <slot></slot>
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
        <MailSettings />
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
</template>

<script setup lang="ts">
import { CheckCircle2Icon } from "lucide-vue-next"
import LocaleSwitcher from "~/components/common/LocaleSwitcher.vue"
import MailSettings from "~/components/consent/MailSettings.vue"
import { useNuboProfileContext } from "~/providers/contexts/profile"

// 내 프로필을 고치는 창. 여는 단추는 프로필 스킨이 슬롯으로 넣는다.
const { t } = useI18n()
const { changeProfileImage, editProfile, isLoading, myEmail, updateMyProfile } = useNuboProfileContext()
const fileInputRef = ref<HTMLInputElement | null>(null)

const selectProfileImage = () => {
  if (!fileInputRef.value) return
  fileInputRef.value.value = ""
  fileInputRef.value.click()
}
</script>
