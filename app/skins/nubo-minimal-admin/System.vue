<template>
  <div class="space-y-6 p-5 sm:p-6">
    <div class="space-y-1">
      <h2 class="text-base font-semibold tracking-[-0.02em] text-foreground">
        {{ t("admin.policyTitle") }}
      </h2>
      <p class="text-xs leading-relaxed text-muted-foreground">
        {{ t("admin.policyDesc") }}
      </p>
    </div>

    <div v-if="isLoading" class="flex items-center gap-2 py-8 text-xs text-muted-foreground">
      <Spinner />
      <span>{{ t("common.loading") }}</span>
    </div>

    <form v-else class="space-y-6" @submit.prevent="savePolicy">
      <div class="space-y-4 rounded-xl border border-border/80 bg-card p-5">
        <h3 class="text-sm font-semibold text-foreground">{{ t("admin.policySiteSection") }}</h3>
        <div class="grid gap-4 sm:grid-cols-2">
          <div class="space-y-1.5">
            <label class="text-xs font-medium text-foreground">{{ t("admin.policySiteTitleLabel") }}</label>
            <Input v-model="form.siteTitle" class="h-9 text-sm" />
          </div>
          <div class="space-y-1.5">
            <label class="text-xs font-medium text-foreground">{{ t("admin.policySiteDescLabel") }}</label>
            <Input v-model="form.siteDescription" class="h-9 text-sm" />
          </div>
        </div>
      </div>

      <div class="space-y-4 rounded-xl border border-border/80 bg-card p-5">
        <div class="space-y-1">
          <h3 class="text-sm font-semibold text-foreground">{{ t("admin.policyModerationSection") }}</h3>
          <p class="text-xs text-muted-foreground">{{ t("admin.policyModerationDesc") }}</p>
        </div>

        <div class="space-y-1.5">
          <label class="text-xs font-medium text-foreground">{{ t("admin.policyForbiddenWordsLabel") }}</label>
          <Textarea
            v-model="form.forbiddenWords"
            rows="3"
            :placeholder="t('admin.policyForbiddenWordsPlaceholder')"
            class="resize-y text-sm"
          />
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div class="space-y-1.5">
            <label class="text-xs font-medium text-foreground">{{ t("admin.policyPostCooldownLabel") }}</label>
            <Input v-model.number="form.postCooldownSec" type="number" min="0" max="3600" class="h-9 text-sm" />
          </div>
          <div class="space-y-1.5">
            <label class="text-xs font-medium text-foreground">{{ t("admin.policyCommentCooldownLabel") }}</label>
            <Input v-model.number="form.commentCooldownSec" type="number" min="0" max="3600" class="h-9 text-sm" />
          </div>
        </div>
      </div>

      <div class="space-y-4 rounded-xl border border-border/80 bg-card p-5">
        <div class="space-y-1">
          <h3 class="text-sm font-semibold text-foreground">{{ t("admin.policyRewardSection") }}</h3>
          <p class="text-xs text-muted-foreground">{{ t("admin.policyRewardDesc") }}</p>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div class="space-y-1.5 sm:col-span-2">
            <label class="text-xs font-medium text-foreground">{{ t("admin.policyLevelThresholdsLabel") }}</label>
            <Input
              v-model="form.levelThresholds"
              placeholder="0,50,150,350,700,1200,2000,3200"
              class="h-9 font-mono text-sm"
            />
            <p class="text-[11px] text-muted-foreground">{{ t("admin.policyLevelThresholdsHint") }}</p>
          </div>
          <div class="space-y-1.5">
            <label class="text-xs font-medium text-foreground">{{ t("admin.policyHelpfulPointLabel") }}</label>
            <Input v-model.number="form.helpfulRewardPoint" type="number" min="0" max="1000" class="h-9 text-sm" />
          </div>
        </div>
      </div>

      <div class="flex justify-end">
        <Button type="submit" class="cursor-pointer gap-2" :disabled="isSaving">
          <Spinner v-if="isSaving" />
          <span>{{ t("admin.policySaveButton") }}</span>
        </Button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import type { Resp } from "~/types/common"

defineOptions({ name: "NuboMinimalAdminSystem" })

type CommunityPolicy = {
  siteTitle: string
  siteDescription: string
  forbiddenWords: string
  postCooldownSec: number
  commentCooldownSec: number
  levelThresholds: string
  helpfulRewardPoint: number
}

const { t } = useI18n()
const { reqGet, reqPut } = useApi()

const isLoading = ref(true)
const isSaving = ref(false)

const form = reactive<CommunityPolicy>({
  siteTitle: "NUBO",
  siteDescription: "",
  forbiddenWords: "",
  postCooldownSec: 0,
  commentCooldownSec: 0,
  levelThresholds: "0,50,150,350,700,1200,2000,3200",
  helpfulRewardPoint: 5,
})

const applyPolicy = (p: CommunityPolicy) => {
  form.siteTitle = p.siteTitle
  form.siteDescription = p.siteDescription
  form.forbiddenWords = p.forbiddenWords
  form.postCooldownSec = p.postCooldownSec
  form.commentCooldownSec = p.commentCooldownSec
  form.levelThresholds = p.levelThresholds
  form.helpfulRewardPoint = p.helpfulRewardPoint
}

onMounted(async () => {
  try {
    const resp = await reqGet<Resp<CommunityPolicy>>("/admin/system/policy", {})
    if (resp.success) applyPolicy(resp.result)
  } finally {
    isLoading.value = false
  }
})

const savePolicy = async () => {
  isSaving.value = true
  try {
    const resp = await reqPut<Resp<CommunityPolicy>>("/admin/system/policy", { ...form })
    if (!resp.success) {
      toast.error(t("admin.policySaveFailedToast", { error: resp.error }))
      return
    }
    applyPolicy(resp.result)
    toast.success(t("admin.policySavedToast"))
  } finally {
    isSaving.value = false
  }
}
</script>
