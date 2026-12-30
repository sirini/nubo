<template>
  <FieldGroup class="gap-3">
    <InputSelect
      name="groupUid"
      label="그룹 변경"
      :items="groupList"
      description="소속 그룹 변경"
    />

    <InputField
      name="id"
      label="ID"
      :description="
        isModifying
          ? `한 번 생성된 게시판 ID는 수정불가`
          : `영문 소문자, 숫자 및 언더 스코어 기호만 가능`
      "
      :disabled="isModifying"
      placeholder="free"
    />

    <InputField name="name" label="이름" description="이 게시판의 이름" placeholder="자유게시판" />

    <VeeField v-slot="{ field, errors }" name="adminUid">
      <AdminCandidateSelect
        scope="board"
        label="관리자"
        :model-value="Number(field.value)"
        :error="errors[0]"
        @update:model-value="field.onChange"
      />
    </VeeField>

    <InputSelect name="type" label="타입" :items="types" description="게시판의 형태 지정" />

    <InputSelect name="skinKey" label="스킨" :items="boardSkins" description="이 게시판에 적용할 스킨" input-class="w-full sm:max-w-52" />

    <InputField
      name="rowCount"
      label="행 개수"
      description="한 페이지에 보여줄 게시글 수"
      placeholder="20"
    />

    <InputField
      name="width"
      label="너비"
      description="게시판의 최대 가로폭 너비"
      placeholder="1000"
    />

    <InputField
      name="info"
      label="설명"
      input-class="max-w-52"
      description="게시판에 대한 한줄 소개글"
      placeholder="자유롭게 이야기를 나누는 공간"
    />

    <InputCheckbox name="useCategory" label="분류" description="글을 쓸 때 분류를 고르고, 목록과 글에 분류를 보여 줍니다" />
    <BoardCategoryEditor v-if="values.useCategory" v-model="categories" :problem="problem" />

    <Separator class="my-4" />

    <h2 class="text-xl">레벨 제한</h2>
    <p class="text-muted-foreground text-sm mb-4">
      사용자의 레벨에 따라 할 수 있는 작업들을 제한할 수 있습니다 (0 = 비회원)
    </p>

    <InputSelect
      name="levelList"
      label="목록보기"
      :items="levels"
      description="목록을 볼 때 요구되는 레벨 (0 = 비회원)"
    />

    <InputSelect
      name="levelView"
      label="글보기"
      :items="levels"
      description="글을 볼 때 요구되는 레벨 (0 = 비회원)"
    />

    <InputSelect
      name="levelWrite"
      label="글작성"
      :items="levels.slice(1)"
      description="글 작성에 요구되는 레벨 (비회원은 불가)"
    />

    <InputSelect
      name="levelComment"
      label="댓글작성"
      :items="levels.slice(1)"
      description="댓글 작성에 요구되는 레벨 (비회원은 불가)"
    />

    <InputSelect
      name="levelDownload"
      label="다운로드"
      :items="levels"
      description="다운로드에 요구되는 레벨 (0 = 비회원)"
    />

    <Separator class="my-4" />

    <h2 class="text-xl">포인트 정책</h2>
    <p class="text-muted-foreground text-sm mb-4">
      사용자들의 포인트를 차감하거나 획득할 수 있도록 합니다
    </p>

    <InputField
      name="pointView"
      label="글보기"
      description="글 보기 때 차감/획득할 포인트 설정 (차감 ≤ 0 ≤ 획득)"
      placeholder="0"
      input-class="w-16"
    />

    <InputField
      name="pointWrite"
      label="글작성"
      description="글 작성시 차감/획득할 포인트 설정 (차감 ≤ 0 ≤ 획득)"
      placeholder="5"
      input-class="w-16"
    />

    <InputField
      name="pointComment"
      label="댓글작성"
      description="댓글 작성시 차감/획득할 포인트 설정 (차감 ≤ 0 ≤ 획득)"
      placeholder="2"
      input-class="w-16"
    />

    <InputField
      name="pointDownload"
      label="다운로드"
      description="다운로드시 차감/획득할 포인트 설정 (차감 ≤ 0 ≤ 획득)"
      placeholder="-5"
      input-class="w-16"
    />
  </FieldGroup>
</template>

<script setup lang="ts">
import { Field as VeeField, useFormValues } from "vee-validate"
import { useNuboAdminContext } from "~/providers/contexts/admin"
import { BOARD } from "~/types/board"
import { categoryProblem, type CategoryRow } from "~/types/category"
import BoardCategoryEditor from "./BoardCategoryEditor.vue"
import InputCheckbox from "./InputCheckbox.vue"
import InputField from "./InputField.vue"
import InputSelect from "./InputSelect.vue"
import AdminCandidateSelect from "./AdminCandidateSelect.vue"

const categories = defineModel<CategoryRow[]>("categories", { required: true })
const { showProblem = false } = defineProps<{ showProblem?: boolean }>()
const problem = computed(() => (showProblem ? categoryProblem(categories.value) : ""))
const values = useFormValues()
const { groups } = useNuboAdminContext()
const isModifying = computed(() => values.value.boardUid > 0)

// 그룹 목록
const groupList = groups.value.map((grp) => ({ name: grp.id, value: grp.uid }))

// 게시판 형태들
const types = [
  { name: "게시판", value: BOARD.DEFAULT },
  { name: "갤러리", value: BOARD.GALLERY },
  { name: "블로그", value: BOARD.BLOG },
  { name: "중고거래", value: BOARD.TRADE },
  { name: "구매 정보", value: BOARD.DEAL },
]

const { installed } = useSkins()
const boardSkins = installed.value.filter((skin) => skin.type === "board").map((skin) => ({ name: skin.name, value: skin.key }))

// 레벨 제한 목록
const levels: { name: string; value: number }[] = []
for (let lv = 0; lv < 11; lv++) {
  levels.push({ name: `Lv. ${lv}`, value: lv })
}
</script>
