<template>
  <Button
    v-if="auth.isLoggedIn && view.post.uid > 0"
    type="button"
    variant="ghost"
    size="sm"
    class="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
    :aria-pressed="isOn"
    :disabled="isSaving"
    @click="toggle"
  >
    <BookmarkIcon class="size-3.5" :class="isOn && 'fill-current text-primary'" /> {{ isOn ? t("scrap.on") : t("scrap.action") }}
  </Button>
</template>

<script setup lang="ts">
import { BookmarkIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import { useNuboViewContext } from "~/providers/contexts/view"

const { t } = useI18n()
const auth = useAuthStore()
const { view } = useNuboViewContext()
const { saveScrap } = usePostTools()
const isOn = ref(false)
const isSaving = ref(false)
watch(() => [view.value.post.uid, view.value.scrapped], () => (isOn.value = view.value.scrapped === true), { immediate: true })

const toggle = async () => {
  isSaving.value = true
  try {
    const next = !isOn.value
    const response = await saveScrap(view.value.post.uid, next)
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    isOn.value = next
    toast.success(next ? t("scrap.saved") : t("scrap.removed"))
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    isSaving.value = false
  }
}
</script>
