<template>
  <AlertDialog v-model:open="open">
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
import { useNuboProfileContext } from "~/providers/contexts/profile"

// 다른 회원을 차단하거나 차단을 풀기 전에 한 번 더 묻는 창.
const open = defineModel<boolean>("open", { default: false })
const { t } = useI18n()
const { changeUserBlock, isBlockedByMe } = useNuboProfileContext()

const confirmBlockChange = async () => {
  await changeUserBlock()
  open.value = false
}
</script>
