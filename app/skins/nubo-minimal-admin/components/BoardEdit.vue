<template>
  <form id="modifyExistBoard" class="p-4 sm:p-6" @submit="onSubmit">
    <FieldSet>
      <FieldLegend class="text-xl">{{ selectedBoardId }} 게시판 수정하기</FieldLegend>
      <FieldDescription
        >기존 설정들을 검토하고 수정하거나, 게시판을 삭제할 수 있습니다</FieldDescription
      >
      <BoardFieldGroup v-model:categories="categories" :show-problem="isTried" />
    </FieldSet>

    <div class="flex items-center justify-between mt-12">
      <div class="space-x-2">
        <CommonVTooltip content="게시판 목록 보기 화면으로 이동합니다">
          <Button
            variant="ghost"
            class="items-center gap-2 cursor-pointer"
            type="button"
            @click="changePanel('list')"
          >
            <ArrowLeftIcon class="w-4 h-4" />
            <span>뒤로</span>
          </Button>
        </CommonVTooltip>

        <CommonVTooltip v-if="auth.isAdmin" :content="`${selectedBoardId} 게시판을 삭제합니다`">
          <Button
            type="button"
            variant="ghost"
            class="items-center gap-2 cursor-pointer text-red-400"
            @click="openBoardRemoveConfirmDialog(cfg.config.uid, cfg.config.name)"
          >
            <Trash2Icon class="w-4 h-4" />
            <span>삭제</span>
          </Button>
        </CommonVTooltip>
      </div>

      <div>
        <CommonVTooltip :content="`${selectedBoardId} 게시판을 수정합니다`">
          <Button type="submit" class="items-center gap-2 cursor-pointer text-foreground">
            <SquareCheckBigIcon class="w-4 h-4" />
            <span>수정</span>
          </Button>
        </CommonVTooltip>
      </div>
    </div>
  </form>
  <BoardGate v-if="auth.isAdmin" :board-uid="cfg.config.uid" />
  <BoardAnonymous v-if="auth.isAdmin" :board-uid="cfg.config.uid" @enabled="changePanel('list')" />
  <BoardRules :board-uid="cfg.config.uid" />
  <BoardTemplate :board-uid="cfg.config.uid" />
  <BoardExtraFields :board-uid="cfg.config.uid" />
  <BoardCopy :board-uid="cfg.config.uid" @copied="changePanel('list')" />
</template>

<script setup lang="ts">
import { ArrowLeftIcon, SquareCheckBigIcon, Trash2Icon } from "lucide-vue-next"
import { useForm } from "vee-validate"
import { toast } from "vue-sonner"
import type { AdminBoardModifyParam, AdminBoardResult } from "~/types/admin"
import { BOARD_CONFIG } from "~/types/board"
import { categoryEditOf, categoryProblem, categoryRow } from "~/types/category"
import { useNuboAdminContext } from "~/providers/contexts/admin"
import BoardCopy from "./BoardCopy.vue"
import BoardExtraFields from "./BoardExtraFields.vue"
import BoardFieldGroup from "./BoardFieldGroup.vue"
import BoardAnonymous from "./BoardAnonymous.vue"
import BoardGate from "./BoardGate.vue"
import BoardRules from "./BoardRules.vue"
import BoardTemplate from "./BoardTemplate.vue"
import { useBoardFormSchema } from "./boardFormSchema"
import { createBoardEditInitialValues } from "./boardFormValues"

const schema = useBoardFormSchema()
const auth = useAuthStore()
const { getBoardConfig, modifyBoard, openBoardRemoveConfirmDialog } = useNuboAdminContext()
const props = defineProps<{
  selectedBoardId: string
  changePanel: (panel: "list" | "new" | "edit", boardId?: string) => Promise<void>
}>()
const cfg = ref<AdminBoardResult>({ config: BOARD_CONFIG, groups: [], categories: [] })
const setting = await getBoardConfig(props.selectedBoardId)

cfg.value.config = setting.config
const categories = ref(setting.categories.map((category) => categoryRow(recoverChars(category.name), category.uid, category.posts)))
const isTried = ref(false)

const { handleSubmit } = useForm({
  validationSchema: schema.validationSchema,
  initialValues: createBoardEditInitialValues(setting.config),
})

// 기존 게시판 수정 요청 전송
const onSubmit = handleSubmit(
  async (data) => {
    isTried.value = true
    // 분류를 쓰지 않으면 목록이 화면에 없으므로 저장해 둔 분류를 그대로 둔다.
    const problem = data.useCategory ? categoryProblem(categories.value) : ""
    if (problem) return void toast.error(problem)
    const param = { ...data, ...(data.useCategory && { categoryEdit: categoryEditOf(categories.value) }) } as AdminBoardModifyParam
    const isDone = await modifyBoard(param)
    if (isDone) {
      props.changePanel("list")
    }
  },
  ({ errors }) => {
    toast(`⚠️ 검증 오류: ${JSON.stringify(errors)}`)
  },
)
</script>
