<template>
  <div v-if="status?.available" class="space-y-2 border-t border-border/70 pt-3">
    <Label>{{ t("profile.naverTitle") }}</Label>
    <p class="text-xs leading-5 text-muted-foreground">
      {{ status.linked ? t("profile.naverLinkedDesc") : t("profile.naverUnlinkedDesc") }}
    </p>
    <Button
      type="button"
      variant="outline"
      size="sm"
      class="cursor-pointer"
      :disabled="isBusy"
      @click="status.linked ? (isOpenDialog = true) : connect()"
    >
      {{ status.linked ? t("profile.naverDisconnect") : t("profile.naverConnect") }}
    </Button>

    <AlertDialog v-model:open="isOpenDialog">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{{ t("profile.naverDisconnectTitle") }}</AlertDialogTitle>
          <AlertDialogDescription>{{ t("profile.naverDisconnectDesc") }}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{{ t("common.cancel") }}</AlertDialogCancel>
          <AlertDialogAction @click="disconnect">{{ t("profile.naverDisconnect") }}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import type { NaverLinkStatus } from "~/types/auth"

const { t } = useI18n()
const { getNaverLinkStatus, startNaverLink, removeNaverLink } = useAuth()
const status = ref<NaverLinkStatus | null>(null)
const isBusy = ref(false)
const isOpenDialog = ref(false)

const load = async () => {
  const response = await getNaverLinkStatus().catch(() => null)
  status.value = response?.success ? response.result : null
}

const connect = async () => {
  isBusy.value = true
  const response = await startNaverLink().catch(() => null)
  if (response?.success) {
    await navigateTo(response.result.url, { external: true })
    return
  }
  isBusy.value = false
  toast.error(t("profile.naverFailed"))
}

const disconnect = async () => {
  isBusy.value = true
  const response = await removeNaverLink().catch(() => null)
  isBusy.value = false
  if (!response?.success) {
    toast.error(t("profile.naverFailed"))
    return
  }
  toast.success(t("profile.naverDisconnected"))
  await load()
}

onMounted(load)
</script>
