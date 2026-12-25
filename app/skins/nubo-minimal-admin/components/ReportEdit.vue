<template>
  <div>
  <ReportContext :report="selectedReport" />
  <form id="solveReport" class="p-4 sm:p-6" @submit="onSubmit">
    <FieldSet>
      <FieldLegend class="text-xl">신고 대응</FieldLegend>
      <FieldDescription
        >신고를 받은
        <span class="text-primary font-semibold">{{ recoverChars(selectedReport.to.name) }}</span
        >님의 권한을 조정하고 조치 내역을 작성합니다</FieldDescription
      >

      <UserPermissionFieldGroup />
      <Separator />
      <div class="space-y-1.5">
        <Label>{{ t("moderation.resolution") }}</Label>
        <CommonVSelect v-model="resolution" class="w-full sm:w-72" :options="resolutions" />
        <p class="text-sm text-muted-foreground">{{ t("moderation.resolutionHint") }}</p>
      </div>
      <InputTextarea
        name="response"
        label="조치사항"
        description="※ 조치사항 입력 시 해결됨으로 이동합니다"
        placeholder="해당 사용자의 부정 행위에 대한 설명 및 대응 조치 작성"
      />
    </FieldSet>

    <div class="flex items-center justify-between mt-12">
      <CommonVTooltip content="신고 목록 화면으로 이동합니다">
        <Button
          variant="ghost"
          class="items-center gap-2 cursor-pointer"
          type="button"
          @click="changeStatus('wait')"
        >
          <ArrowLeftIcon class="w-4 h-4" />
          <span>뒤로</span>
        </Button>
      </CommonVTooltip>

      <CommonVTooltip content="조치 사항을 업데이트 합니다">
        <Button type="submit" class="items-center gap-2 cursor-pointer text-foreground">
          <SquareCheckBigIcon class="w-4 h-4" />
          <span>제출</span>
        </Button>
      </CommonVTooltip>
    </div>
  </form>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeftIcon, SquareCheckBigIcon } from "lucide-vue-next"
import { useForm } from "vee-validate"
import { toast } from "vue-sonner"
import { useNuboAdminContext } from "~/providers/contexts/admin"
import type { AdminReportItem } from "~/types/admin"
import type { UserPermissionManageParam } from "~/types/user"
import { REPORT_RESOLUTION, type ReportResolution } from "~/types/moderation"
import { resolutionKeys } from "~/utils/moderation"
import InputTextarea from "./InputTextarea.vue"
import ReportContext from "./ReportContext.vue"
import { useReportFormSchema } from "./reportFormSchema"
import UserPermissionFieldGroup from "./UserPermissionFieldGroup.vue"

const props = defineProps<{
  changeStatus: (status: "solved" | "wait" | "edit", report?: AdminReportItem | null) => Promise<void>
  selectedReport: AdminReportItem
}>()
const schema = useReportFormSchema()
const { changeUserPermission, getUserPermission } = useNuboAdminContext()
const { t } = useI18n()
const { resolveReport } = useModeration()
const resolution = ref<ReportResolution>(props.selectedReport.resolution ?? REPORT_RESOLUTION.NONE)
const resolutions = computed(() => resolutionKeys.map((key, value) => ({ label: t(key), value })))
const permission = await getUserPermission(props.selectedReport.to.uid)

// 스키마 지정 및 기존 값들 가져오기
const { handleSubmit } = useForm({
  validationSchema: schema.validationSchema,
  initialValues: permission,
})

// 조치사항 전송
const onSubmit = handleSubmit(async (data) => {
  const param = data as UserPermissionManageParam
  await changeUserPermission(param)
  try {
    const resolved = await resolveReport(props.selectedReport.uid, data.response, resolution.value)
    if (!resolved.success) {
      toast.error(apiErrorText(resolved.error, t))
      return
    }
  } catch (e) {
    toast.error(apiErrorText(e, t))
    return
  }
  await props.changeStatus("solved")
})
</script>
