<template>
  <section
    class="container mx-auto flex min-h-[calc(100dvh-70px)] max-w-2xl items-center px-4 py-8 sm:px-6"
  >
    <Card class="w-full overflow-hidden border-destructive/25">
      <CardHeader class="gap-2 px-5 sm:px-7">
        <div class="mb-1 flex size-11 items-center justify-center rounded-full bg-destructive/10">
          <Trash2Icon class="size-5 text-destructive" />
        </div>
        <CardTitle class="text-xl leading-7">{{ t("deleteAccount.title") }}</CardTitle>
        <CardDescription class="max-w-xl leading-6">
          {{ t("deleteAccount.desc", { title: config.public.title }) }}
        </CardDescription>
      </CardHeader>

      <CardContent v-if="deleted" class="space-y-6 px-5 sm:px-7">
        <div role="status" class="rounded-xl border border-border/70 bg-muted/30 p-4 sm:p-5">
          <div class="flex items-start gap-3">
            <CircleCheckIcon class="mt-0.5 size-5 shrink-0 text-primary" />
            <div class="space-y-1.5">
              <p class="font-semibold leading-6">{{ t("deleteAccount.doneTitle") }}</p>
              <p class="text-sm leading-6 text-muted-foreground">
                {{ t("deleteAccount.doneDesc") }}
              </p>
            </div>
          </div>
        </div>
        <Button as-child class="h-11 w-full">
          <NuxtLink to="/">{{ t("auth.goHome") }}</NuxtLink>
        </Button>
      </CardContent>

      <CardContent v-else-if="!auth.isLoggedIn" class="space-y-6 px-5 sm:px-7">
        <p class="text-sm leading-6 text-muted-foreground">
          {{ t("deleteAccount.loginNotice") }}
        </p>
        <Button as-child class="h-11 w-full">
          <NuxtLink to="/auth/login?redirect=/delete-account">{{ t("deleteAccount.loginAndContinue") }}</NuxtLink>
        </Button>
        <p class="text-xs leading-5 text-muted-foreground">
          {{ t("deleteAccount.cantLoginHint") }}
        </p>
      </CardContent>

      <CardContent v-else class="space-y-6 px-5 sm:px-7">
        <div
          role="alert"
          class="rounded-xl border border-destructive/25 bg-destructive/5 p-4 sm:p-5"
        >
          <div class="flex items-start gap-3">
            <TriangleAlertIcon class="mt-0.5 size-5 shrink-0 text-destructive" />
            <div class="space-y-2">
              <p class="font-semibold leading-6 text-destructive">
                {{ t("deleteAccount.warningTitle") }}
              </p>
              <p class="text-sm leading-6 text-muted-foreground">
                {{ t("deleteAccount.warningDesc") }}
              </p>
            </div>
          </div>
        </div>

        <div class="space-y-3 rounded-xl border border-border/70 bg-muted/20 p-4 sm:p-5">
          <div class="space-y-1.5">
            <Label for="delete-confirmation" class="leading-6">
              {{ t("deleteAccount.confirmLabel") }}
            </Label>
            <p class="text-xs leading-5 text-muted-foreground">
              {{ t("deleteAccount.confirmHint") }}
            </p>
          </div>
          <Input
            id="delete-confirmation"
            v-model="confirmation"
            class="font-mono tracking-[0.18em]"
            autocomplete="off"
            autocapitalize="characters"
            maxlength="6"
            placeholder="DELETE"
            :spellcheck="false"
          />
        </div>

        <Button
          variant="destructive"
          class="h-11 w-full gap-2"
          :disabled="confirmation !== 'DELETE' || deleting"
          @click="deleteAccount"
        >
          <LoaderCircleIcon v-if="deleting" class="size-4 animate-spin" />
          <Trash2Icon v-else class="size-4" />
          {{ t("deleteAccount.submitButton") }}
        </Button>
      </CardContent>
    </Card>
  </section>
</template>

<script setup lang="ts">
import {
  CircleCheckIcon,
  LoaderCircleIcon,
  Trash2Icon,
  TriangleAlertIcon,
} from "lucide-vue-next"
import { toast } from "vue-sonner"

defineOptions({ name: "NuboDeleteAccountPage" })

const config = useRuntimeConfig()
const { t } = useI18n()
const auth = useAuthStore()
const confirmation = ref("")
const deleting = ref(false)
const deleted = ref(false)

const deleteAccount = async () => {
  if (confirmation.value !== "DELETE" || deleting.value) return

  deleting.value = true
  try {
    const response = await auth.deleteAccount()
    if (!response.success) {
      toast(`❌ ${t("deleteAccount.failedToast", { error: String(response.error) })}`)
      return
    }
    deleted.value = true
  } catch (error) {
    toast(`❌ ${t("deleteAccount.failedToast", { error: String(error) })}`)
  } finally {
    deleting.value = false
  }
}
</script>
