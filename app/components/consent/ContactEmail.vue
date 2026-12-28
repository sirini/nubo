<template>
  <form class="space-y-2" @submit.prevent="pending ? confirm() : request()">
    <template v-if="!pending">
      <div class="flex items-center gap-2">
        <Input v-model="email" type="email" autocomplete="email" maxlength="100" placeholder="name@example.com" :aria-label="t('consent.contactLabel')" />
        <Button type="submit" size="sm" class="h-9 shrink-0" :disabled="busy || !email.trim()">
          <Spinner v-if="busy" />{{ t("consent.contactSend") }}
        </Button>
      </div>
    </template>
    <template v-else>
      <p class="break-words text-xs leading-5">{{ t("consent.contactSent", { email: pending }) }}</p>
      <div class="flex items-center gap-2">
        <Input v-model="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" :aria-label="t('consent.contactCode')" />
        <Button type="submit" size="sm" class="h-9 shrink-0" :disabled="busy || code.trim().length !== 6">
          <Spinner v-if="busy" />{{ t("common.confirm") }}
        </Button>
      </div>
      <button type="button" class="text-xs underline underline-offset-4" @click="restart">{{ t("consent.contactRestart") }}</button>
    </template>
    <p v-if="problem" role="alert" class="text-xs leading-5 text-destructive">{{ problem }}</p>
  </form>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import { CODE } from "~/types/common"

const emit = defineEmits<{ done: [] }>()
const { t } = useI18n()
const { requestContact, verifyContact } = useConsent()
const email = ref("")
const pending = ref("")
const code = ref("")
const busy = ref(false)
const problem = ref("")

const request = async () => {
  busy.value = true
  problem.value = ""
  const response = await requestContact(email.value.trim()).catch(() => null)
  busy.value = false
  if (response?.success) {
    pending.value = email.value.trim()
    code.value = ""
    return
  }
  problem.value =
    response?.code === CODE.RATE_LIMITED
      ? t("consent.contactLimited")
      : response?.code === CODE.INVALID_PARAM
        ? t("consent.contactInvalid")
        : t("consent.contactFailed")
}
const confirm = async () => {
  busy.value = true
  problem.value = ""
  const response = await verifyContact(code.value.trim()).catch(() => null)
  busy.value = false
  if (!response?.success) {
    problem.value = t("consent.contactWrongCode")
    return
  }
  toast.success(t("consent.contactSaved", { email: pending.value }))
  pending.value = email.value = ""
  emit("done")
}
const restart = () => {
  pending.value = ""
  problem.value = ""
}
</script>
