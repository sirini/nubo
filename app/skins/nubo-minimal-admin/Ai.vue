<template>
  <div class="space-y-6 p-5 sm:p-6">
    <div class="space-y-1">
      <h2 class="text-base font-semibold tracking-[-0.02em] text-foreground">
        {{ t("admin.aiTitle") }}
      </h2>
      <p class="text-xs leading-relaxed text-muted-foreground">
        {{ t("admin.aiDesc") }}
      </p>
    </div>

    <div v-if="isLoading" class="flex items-center gap-2 py-8 text-xs text-muted-foreground">
      <Spinner />
      <span>{{ t("common.loading") }}</span>
    </div>

    <template v-else-if="usage">
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-xl border border-border/80 bg-card p-4">
          <p class="text-xs text-muted-foreground">{{ t("admin.aiUsageCalls") }}</p>
          <p class="mt-1.5 text-2xl font-semibold tracking-[-0.02em] tabular-nums">
            {{ usage.totalCalls.toLocaleString() }}
          </p>
        </div>

        <div class="rounded-xl border border-border/80 bg-card p-4">
          <p class="text-xs text-muted-foreground">{{ t("admin.aiUsageCost") }}</p>
          <p class="mt-1.5 text-2xl font-semibold tracking-[-0.02em] tabular-nums">
            ${{ usage.totalCostUsd.toFixed(4) }}
          </p>
          <p class="mt-1 text-[11px] text-muted-foreground tabular-nums">
            {{
              form.monthlyBudgetUsd > 0
                ? t("admin.aiBudgetProgress", {
                    spent: usage.totalCostUsd.toFixed(2),
                    budget: form.monthlyBudgetUsd.toFixed(2),
                  })
                : t("admin.aiBudgetUnlimited")
            }}
          </p>
        </div>

        <div class="rounded-xl border border-border/80 bg-card p-4">
          <p class="text-xs text-muted-foreground">{{ t("admin.aiUsageTokens") }}</p>
          <p class="mt-1.5 text-lg font-semibold tracking-[-0.02em] tabular-nums">
            {{ usage.totalInputTokens.toLocaleString() }} / {{ usage.totalOutputTokens.toLocaleString() }}
          </p>
        </div>

        <div class="rounded-xl border border-border/80 bg-card p-4">
          <p class="text-xs text-muted-foreground">{{ t("admin.aiUsagePoints") }}</p>
          <p class="mt-1.5 text-2xl font-semibold tracking-[-0.02em] tabular-nums">
            {{ usage.totalPointsSpent.toLocaleString() }}pt
          </p>
        </div>
      </div>

      <form class="space-y-6" @submit.prevent="saveSettings">
        <div class="space-y-4 rounded-xl border border-border/80 bg-card p-5">
          <div class="flex items-start justify-between gap-4">
            <div class="space-y-1">
              <p class="text-sm font-medium text-foreground">{{ t("admin.aiEnableLabel") }}</p>
              <p class="text-xs text-muted-foreground">{{ t("admin.aiEnableHint") }}</p>
            </div>
            <Switch :model-value="form.enabled" @update:model-value="form.enabled = Boolean($event)" />
          </div>

          <div
            class="rounded-lg border px-3.5 py-2.5 text-xs"
            :class="
              apiKeyConfigured
                ? 'border-emerald-500/25 bg-emerald-500/5 text-foreground'
                : 'border-amber-500/30 bg-amber-500/5 text-foreground'
            "
          >
            {{ apiKeyConfigured ? t("admin.aiApiKeyReady") : t("admin.aiApiKeyMissing") }}
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div class="space-y-1.5 sm:col-span-2">
              <label class="text-xs font-medium text-foreground">{{ t("admin.aiBaseUrlLabel") }}</label>
              <Input
                v-model="form.baseUrl"
                :placeholder="t('admin.aiBaseUrlPlaceholder')"
                class="h-9 text-sm"
              />
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-medium text-foreground">{{ t("admin.aiModelLabel") }}</label>
              <Input v-model="form.model" placeholder="gpt-6-luna" class="h-9 text-sm" />
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-medium text-foreground">{{ t("admin.aiDailyLimitLabel") }}</label>
              <Input v-model.number="form.dailyLimitPerUser" type="number" min="0" max="1000" class="h-9 text-sm" />
            </div>

            <div class="space-y-1.5 sm:col-span-2">
              <label class="text-xs font-medium text-foreground">{{ t("admin.aiMonthlyBudgetLabel") }}</label>
              <Input
                v-model.number="form.monthlyBudgetUsd"
                type="number"
                step="0.5"
                min="0"
                class="h-9 text-sm"
              />
              <p class="text-[11px] text-muted-foreground">{{ t("admin.aiMonthlyBudgetHint") }}</p>
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-medium text-foreground">{{ t("admin.aiInputCostLabel") }}</label>
              <Input
                v-model.number="form.inputCostPer1mUsd"
                type="number"
                step="0.01"
                min="0"
                class="h-9 text-sm"
              />
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-medium text-foreground">{{ t("admin.aiOutputCostLabel") }}</label>
              <Input
                v-model.number="form.outputCostPer1mUsd"
                type="number"
                step="0.01"
                min="0"
                class="h-9 text-sm"
              />
            </div>
          </div>
        </div>

        <div class="space-y-4 rounded-xl border border-border/80 bg-card p-5">
          <div class="space-y-1">
            <h3 class="text-sm font-semibold text-foreground">{{ t("admin.aiPointSectionTitle") }}</h3>
            <p class="text-xs leading-relaxed text-muted-foreground">
              {{ t("admin.aiPointSectionDesc") }}
            </p>
          </div>

          <div class="grid gap-4 sm:grid-cols-3">
            <div class="space-y-1.5">
              <label class="text-xs font-medium text-foreground">{{ t("admin.aiCostOutlineLabel") }}</label>
              <Input v-model.number="form.pointCosts.outline" type="number" min="0" max="10000" class="h-9 text-sm" />
            </div>
            <div class="space-y-1.5">
              <label class="text-xs font-medium text-foreground">{{ t("admin.aiCostReviewLabel") }}</label>
              <Input v-model.number="form.pointCosts.review" type="number" min="0" max="10000" class="h-9 text-sm" />
            </div>
            <div class="space-y-1.5">
              <label class="text-xs font-medium text-foreground">{{ t("admin.aiCostPolishLabel") }}</label>
              <Input v-model.number="form.pointCosts.polish" type="number" min="0" max="10000" class="h-9 text-sm" />
            </div>
            <div class="space-y-1.5">
              <label class="text-xs font-medium text-foreground">{{ t("admin.aiReactionRewardLabel") }}</label>
              <Input v-model.number="form.reactionRewardPoint" type="number" min="0" max="1000" class="h-9 text-sm" />
            </div>
            <div class="space-y-1.5">
              <label class="text-xs font-medium text-foreground">{{ t("admin.aiReactionDailyLimitLabel") }}</label>
              <Input v-model.number="form.reactionDailyLimit" type="number" min="0" max="1000" class="h-9 text-sm" />
            </div>
          </div>
        </div>

        <div class="flex justify-end">
          <Button type="submit" class="cursor-pointer gap-2" :disabled="isSaving">
            <Spinner v-if="isSaving" />
            <span>{{ t("admin.aiSaveButton") }}</span>
          </Button>
        </div>
      </form>
    </template>
  </div>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import type { AdminAiSettingsUpdateParam, AiMonthlyUsageSummary } from "~/types/ai"

defineOptions({ name: "NuboMinimalAdminAi" })

const { t } = useI18n()
const { getAdminAiSettings, updateAdminAiSettings } = useAiAssist()

const isLoading = ref(true)
const isSaving = ref(false)
const apiKeyConfigured = ref(false)
const usage = ref<AiMonthlyUsageSummary | null>(null)

const form = reactive<AdminAiSettingsUpdateParam>({
  enabled: false,
  baseUrl: "",
  model: "gpt-6-luna",
  monthlyBudgetUsd: 0,
  inputCostPer1mUsd: 0.15,
  outputCostPer1mUsd: 0.6,
  dailyLimitPerUser: 20,
  pointCosts: {
    outline: 10,
    review: 15,
    polish: 10,
  },
  reactionRewardPoint: 2,
  reactionDailyLimit: 10,
})

const applyResult = (config: AdminAiSettingsUpdateParam & { apiKeyConfigured: boolean }, monthly: AiMonthlyUsageSummary) => {
  apiKeyConfigured.value = config.apiKeyConfigured
  form.enabled = config.enabled
  form.baseUrl = config.baseUrl
  form.model = config.model
  form.monthlyBudgetUsd = config.monthlyBudgetUsd
  form.inputCostPer1mUsd = config.inputCostPer1mUsd
  form.outputCostPer1mUsd = config.outputCostPer1mUsd
  form.dailyLimitPerUser = config.dailyLimitPerUser
  form.pointCosts.outline = config.pointCosts.outline
  form.pointCosts.review = config.pointCosts.review
  form.pointCosts.polish = config.pointCosts.polish
  form.reactionRewardPoint = config.reactionRewardPoint
  form.reactionDailyLimit = config.reactionDailyLimit
  usage.value = monthly
}

onMounted(async () => {
  try {
    const resp = await getAdminAiSettings()
    if (resp.success) {
      applyResult(resp.result.config, resp.result.monthlyUsage)
    }
  } finally {
    isLoading.value = false
  }
})

const saveSettings = async () => {
  isSaving.value = true
  try {
    const resp = await updateAdminAiSettings({
      ...form,
      pointCosts: { ...form.pointCosts },
    })
    if (!resp.success) {
      toast.error(t("admin.aiSaveFailedToast", { error: resp.error }))
      return
    }
    applyResult(resp.result.config, resp.result.monthlyUsage)
    toast.success(t("admin.aiSavedToast"))
  } finally {
    isSaving.value = false
  }
}
</script>
