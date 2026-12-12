<template>
  <Dialog v-model:open="isOpenReportForm">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>{{ t("profile.reportTitle") }}</DialogTitle>
        <DialogDescription>{{ t("profile.reportDesc") }}</DialogDescription>
      </DialogHeader>
      <div class="grid gap-5">
        <template v-if="!isReportedUser">
          <ToggleGroup v-model="reportReason" type="single" variant="outline" class="flex flex-wrap justify-start gap-2">
            <ToggleGroupItem v-for="reason in reportReasons" :key="reason.label" :value="reason.description" class="cursor-pointer" @click="reportDescription = reason.description">{{ reason.label }}</ToggleGroupItem>
          </ToggleGroup>
          <Textarea v-model="reportDescription" :placeholder="t('profile.reportPlaceholder')" class="min-h-28 resize-none" />
          <Button :disabled="!reportDescription" class="cursor-pointer" @click="reportBadUser">{{ t("profile.reportSubmit") }}</Button>
        </template>
        <p v-else class="rounded-lg border p-6 text-center text-sm text-muted-foreground">{{ t("profile.alreadyReported") }}</p>
        <Button variant="outline" class="cursor-pointer" @click="closeReportForm">{{ t("common.close") }}</Button>
      </div>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { useNuboProfileContext } from "~/providers/contexts/profile"

const { t } = useI18n()
const { closeReportForm, isOpenReportForm, isReportedUser, reportBadUser, reportDescription, reportReason, reportReasons } = useNuboProfileContext()
</script>
