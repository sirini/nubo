<template>
  <Dialog :open="Boolean(store.target)" @update:open="(open) => !open && (store.target = null)">
    <DialogContent class="sm:max-w-md">
      <form class="grid gap-4" @submit.prevent="store.save(text)">
        <DialogHeader>
          <DialogTitle>{{ t("memo.dialogTitle", { name: recoverChars(store.target?.name ?? "") }) }}</DialogTitle>
          <DialogDescription>{{ t("memo.desc") }}</DialogDescription>
        </DialogHeader>
        <div class="space-y-1.5">
          <Input v-model="text" maxlength="100" :aria-label="t('memo.title')" :placeholder="t('memo.placeholder')" />
          <p v-if="firstName" class="text-xs text-muted-foreground">{{ t("memo.firstName", { name: firstName }) }}</p>
        </div>
        <DialogFooter>
          <Button v-if="saved" type="button" variant="ghost" class="text-destructive sm:mr-auto" :disabled="store.saving" @click="store.save('')">
            {{ t("common.delete") }}
          </Button>
          <Button type="button" variant="outline" @click="store.target = null">{{ t("common.cancel") }}</Button>
          <Button type="submit" :disabled="store.saving || !text.trim()">
            <Spinner v-if="store.saving" />{{ t("common.save") }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
const { t } = useI18n()
const store = useUserMemoStore()
const text = ref("")
const saved = computed(() => (store.target ? store.byUser.get(store.target.uid) : undefined))
const firstName = computed(() => {
  const first = recoverChars(saved.value?.firstName ?? "")
  return first !== recoverChars(store.target?.name ?? "") ? first : ""
})
watch(
  () => store.target,
  (target) => {
    if (target) text.value = recoverChars(saved.value?.memo ?? "")
  },
)
</script>
