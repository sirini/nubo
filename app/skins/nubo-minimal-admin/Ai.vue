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

    <div
      v-else-if="loadError"
      class="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-xs text-destructive"
    >
      {{ t("admin.aiLoadFailed", { error: loadError }) }}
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
        <!-- Master Power ON/OFF Card -->
        <div
          class="rounded-xl border-2 p-5 transition-colors"
          :class="
            form.enabled
              ? 'border-emerald-500/45 bg-emerald-500/5'
              : 'border-border/80 bg-card'
          "
        >
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center gap-2">
                <p class="text-sm font-semibold text-foreground">{{ t("admin.aiEnableLabel") }}</p>
                <span
                  class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  :class="
                    form.enabled
                      ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-zinc-950'
                      : 'bg-muted text-muted-foreground'
                  "
                >
                  <span
                    class="size-1.5 rounded-full"
                    :class="form.enabled ? 'bg-white dark:bg-zinc-950' : 'bg-muted-foreground/60'"
                  ></span>
                  {{ form.enabled ? t("admin.aiStatusOnBadge") : t("admin.aiStatusOffBadge") }}
                </span>
              </div>
              <p class="text-xs leading-relaxed text-muted-foreground">
                {{ form.enabled ? t("admin.aiStatusOnNotice") : t("admin.aiStatusOffNotice") }}
              </p>
            </div>

            <div class="flex items-center gap-3">
              <Switch
                v-model="form.enabled"
                :aria-label="t('admin.aiEnableLabel')"
              />
            </div>
          </div>

          <div
            v-if="hasUnsavedChanges"
            class="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3.5 py-2 text-xs text-foreground"
          >
            <span>{{ t("admin.aiUnsavedNotice") }}</span>
            <Button type="submit" size="sm" class="h-7 cursor-pointer px-3 text-xs" :disabled="isSaving">
              {{ t("admin.aiSaveNow") }}
            </Button>
          </div>
        </div>

        <!-- Provider, Endpoint, Model & Effort -->
        <div class="space-y-4 rounded-xl border border-border/80 bg-card p-5">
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
              <label class="text-xs font-medium text-foreground">{{ t("admin.aiProviderLabel") }}</label>
              <Select :model-value="String(form.provider)" @update:model-value="selectProviderPreset">
                <SelectTrigger class="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="preset in AI_PROVIDER_PRESETS" :key="preset.key" :value="preset.key">
                    {{ preset.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
              <p class="text-[11px] text-muted-foreground">{{ t("admin.aiProviderHint") }}</p>
            </div>

            <div class="space-y-1.5 sm:col-span-2">
              <label class="text-xs font-medium text-foreground">{{ t("admin.aiBaseUrlLabel") }}</label>
              <Input
                v-model="form.baseUrl"
                :placeholder="t('admin.aiBaseUrlPlaceholder')"
                class="h-9 font-mono text-sm"
              />
            </div>

            <div class="space-y-1.5 sm:col-span-2">
              <label class="text-xs font-medium text-foreground">{{ t("admin.aiModelLabel") }}</label>
              <Input v-model="form.model" placeholder="gpt-6-luna" class="h-9 font-mono text-sm" />
              <div v-if="activePreset.models.length > 0" class="flex flex-wrap items-center gap-1.5 pt-1">
                <span class="text-[11px] text-muted-foreground">{{ t("admin.aiModelQuickPick") }}:</span>
                <button
                  v-for="presetModel in activePreset.models"
                  :key="presetModel.id"
                  type="button"
                  class="cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] transition-colors"
                  :class="
                    form.model === presetModel.id
                      ? 'border-primary bg-primary/10 font-medium text-foreground'
                      : 'border-border/80 bg-surface text-muted-foreground hover:text-foreground'
                  "
                  @click="selectModelPreset(presetModel)"
                >
                  {{ presetModel.label }}
                </button>
              </div>
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-medium text-foreground">{{ t("admin.aiEffortLabel") }}</label>
              <Select
                :model-value="form.reasoningEffort || 'auto'"
                @update:model-value="form.reasoningEffort = String($event)"
              >
                <SelectTrigger class="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">{{ t("admin.aiEffortAuto") }}</SelectItem>
                  <SelectItem value="none">{{ t("admin.aiEffortNone") }}</SelectItem>
                  <SelectItem value="minimal">{{ t("admin.aiEffortMinimal") }}</SelectItem>
                  <SelectItem value="low">{{ t("admin.aiEffortLow") }}</SelectItem>
                  <SelectItem value="medium">{{ t("admin.aiEffortMedium") }}</SelectItem>
                  <SelectItem value="high">{{ t("admin.aiEffortHigh") }}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-medium text-foreground">{{ t("admin.aiDailyLimitLabel") }}</label>
              <Input v-model.number="form.dailyLimitPerUser" type="number" min="0" max="1000" class="h-9 text-sm" />
            </div>
          </div>

          <!-- Corporate Custom Headers & Self-Signed SSL -->
          <div class="space-y-3 border-t border-border/70 pt-4">
            <div class="flex items-center justify-between gap-2">
              <div class="space-y-0.5">
                <p class="text-xs font-semibold text-foreground">{{ t("admin.aiCustomHeadersTitle") }}</p>
                <p class="text-[11px] leading-relaxed text-muted-foreground">
                  {{ t("admin.aiCustomHeadersDesc") }}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                class="h-7 shrink-0 cursor-pointer gap-1 px-2.5 text-xs"
                @click="addCustomHeader"
              >
                <PlusIcon class="size-3.5" />
                <span>{{ t("admin.aiAddHeader") }}</span>
              </Button>
            </div>

            <div v-if="form.customHeaders.length > 0" class="space-y-2">
              <div
                v-for="(header, idx) in form.customHeaders"
                :key="idx"
                class="flex items-center gap-2"
              >
                <Input
                  v-model="header.key"
                  :placeholder="t('admin.aiHeaderKeyPlaceholder')"
                  class="h-8 flex-1 font-mono text-xs"
                />
                <Input
                  v-model="header.value"
                  :placeholder="t('admin.aiHeaderValuePlaceholder')"
                  class="h-8 flex-1 font-mono text-xs"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  class="size-8 shrink-0 cursor-pointer text-muted-foreground hover:text-destructive"
                  @click="removeCustomHeader(idx)"
                >
                  <Trash2Icon class="size-3.5" />
                </Button>
              </div>
            </div>

            <div class="flex items-start justify-between gap-4 rounded-lg border border-amber-500/25 bg-amber-500/5 p-3.5">
              <div class="space-y-0.5">
                <div class="flex flex-wrap items-center gap-2">
                  <p class="text-xs font-medium text-foreground">{{ t("admin.aiInsecureTlsLabel") }}</p>
                  <span
                    class="rounded-full px-2 py-0.5 text-[10px] font-medium"
                    :class="
                      form.insecureSkipVerify
                        ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300'
                        : 'bg-muted text-muted-foreground'
                    "
                  >
                    {{ form.insecureSkipVerify ? t("admin.aiTlsStatusAllowed") : t("admin.aiTlsStatusStrict") }}
                  </span>
                </div>
                <p class="text-[11px] leading-relaxed text-muted-foreground">
                  {{ t("admin.aiInsecureTlsHint") }}
                </p>
              </div>
              <Switch
                v-model="form.insecureSkipVerify"
                :aria-label="t('admin.aiInsecureTlsLabel')"
              />
            </div>
          </div>
        </div>

        <!-- Monthly Budget & Token Cost -->
        <div class="grid gap-4 rounded-xl border border-border/80 bg-card p-5 sm:grid-cols-2">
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

        <!-- Point Economy Loop -->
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
              <label class="text-xs font-medium text-foreground">{{ t("admin.aiCostDealLabel") }}</label>
              <Input v-model.number="form.pointCosts.deal" type="number" min="0" max="10000" class="h-9 text-sm" />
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

        <div
          v-if="testResult"
          class="rounded-xl border px-4 py-3 text-xs"
          :class="
            testResult.ok
              ? 'border-emerald-500/30 bg-emerald-500/5 text-foreground'
              : 'border-destructive/40 bg-destructive/5 text-destructive'
          "
        >
          {{
            testResult.ok
              ? t("admin.aiTestSuccess", { model: testResult.model, ms: testResult.latencyMs })
              : t("admin.aiTestFailed", { error: testResult.error })
          }}
        </div>

        <div class="flex flex-wrap items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            class="cursor-pointer gap-2"
            :disabled="isTesting || isSaving"
            @click="runConnectionTest"
          >
            <Spinner v-if="isTesting" />
            <PlugZapIcon v-else class="size-4" />
            <span>{{ isTesting ? t("admin.aiTestRunning") : t("admin.aiTestButton") }}</span>
          </Button>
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
import type { AcceptableValue } from "reka-ui"
import { PlugZapIcon, PlusIcon, Trash2Icon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import type {
  AdminAiSettingsUpdateParam,
  AdminAiTestResult,
  AiMonthlyUsageSummary,
} from "~/types/ai"
import {
  AI_PROVIDER_PRESETS,
  findAiProviderPreset,
  type AiModelPreset,
} from "~/utils/aiProviders"

defineOptions({ name: "NuboMinimalAdminAi" })

const { t } = useI18n()
const { getAdminAiSettings, updateAdminAiSettings, testAdminAiConnection } = useAiAssist()

const isLoading = ref(true)
const isSaving = ref(false)
const isTesting = ref(false)
const loadError = ref("")
const apiKeyConfigured = ref(false)
const usage = ref<AiMonthlyUsageSummary | null>(null)
const testResult = ref<AdminAiTestResult | null>(null)
const savedSnapshot = ref("")

const form = reactive<AdminAiSettingsUpdateParam>({
  enabled: false,
  provider: "openai",
  baseUrl: "",
  model: "gpt-6-luna",
  reasoningEffort: "none",
  customHeaders: [],
  insecureSkipVerify: false,
  monthlyBudgetUsd: 0,
  inputCostPer1mUsd: 0.1,
  outputCostPer1mUsd: 0.5,
  dailyLimitPerUser: 20,
  pointCosts: {
    outline: 10,
    review: 15,
    polish: 10,
    deal: 15,
  },
  reactionRewardPoint: 2,
  reactionDailyLimit: 10,
})

const activePreset = computed(() => findAiProviderPreset(String(form.provider)))

const selectProviderPreset = (value: AcceptableValue) => {
  const key = String(value || "custom")
  const preset = findAiProviderPreset(key)
  form.provider = preset.key
  if (preset.key !== "custom") {
    form.baseUrl = preset.baseUrl
  }
  if (preset.defaultModel) {
    form.model = preset.defaultModel
  }
  form.reasoningEffort = preset.defaultEffort
  if (preset.models[0]) {
    form.inputCostPer1mUsd = preset.models[0].inputCostPer1mUsd
    form.outputCostPer1mUsd = preset.models[0].outputCostPer1mUsd
  }
  testResult.value = null
}

const selectModelPreset = (presetModel: AiModelPreset) => {
  form.model = presetModel.id
  form.inputCostPer1mUsd = presetModel.inputCostPer1mUsd
  form.outputCostPer1mUsd = presetModel.outputCostPer1mUsd
  testResult.value = null
}

const addCustomHeader = () => {
  form.customHeaders.push({ key: "", value: "" })
}

const removeCustomHeader = (index: number) => {
  form.customHeaders.splice(index, 1)
}

const buildPayload = (): AdminAiSettingsUpdateParam => ({
  ...form,
  customHeaders: form.customHeaders
    .map((h) => ({ key: h.key.trim(), value: h.value.trim() }))
    .filter((h) => h.key.length > 0),
  pointCosts: { ...form.pointCosts },
})

const hasUnsavedChanges = computed(
  () => savedSnapshot.value !== "" && JSON.stringify(buildPayload()) !== savedSnapshot.value,
)

const applyResult = (
  config: AdminAiSettingsUpdateParam & { apiKeyConfigured: boolean },
  monthly: AiMonthlyUsageSummary,
) => {
  apiKeyConfigured.value = config.apiKeyConfigured
  form.enabled = config.enabled
  form.provider = config.provider || "openai"
  form.baseUrl = config.baseUrl
  form.model = config.model
  form.reasoningEffort = config.reasoningEffort || "auto"
  form.customHeaders = (config.customHeaders || []).map((h) => ({ ...h }))
  form.insecureSkipVerify = Boolean(config.insecureSkipVerify)
  form.monthlyBudgetUsd = config.monthlyBudgetUsd
  form.inputCostPer1mUsd = config.inputCostPer1mUsd
  form.outputCostPer1mUsd = config.outputCostPer1mUsd
  form.dailyLimitPerUser = config.dailyLimitPerUser
  form.pointCosts.outline = config.pointCosts.outline
  form.pointCosts.review = config.pointCosts.review
  form.pointCosts.polish = config.pointCosts.polish
  form.pointCosts.deal = config.pointCosts.deal ?? 15
  form.reactionRewardPoint = config.reactionRewardPoint
  form.reactionDailyLimit = config.reactionDailyLimit
  usage.value = monthly
  savedSnapshot.value = JSON.stringify(buildPayload())
}

onMounted(async () => {
  try {
    const resp = await getAdminAiSettings()
    if (resp.success) {
      applyResult(resp.result.config, resp.result.monthlyUsage)
    } else {
      loadError.value = resp.error || "Unknown error"
    }
  } catch (err) {
    loadError.value = err instanceof Error ? err.message : String(err)
  } finally {
    isLoading.value = false
  }
})

const runConnectionTest = async () => {
  isTesting.value = true
  testResult.value = null
  try {
    const resp = await testAdminAiConnection(buildPayload())
    if (resp.success) {
      testResult.value = resp.result
    } else {
      testResult.value = { ok: false, model: form.model, latencyMs: 0, reply: "", error: resp.error }
    }
  } finally {
    isTesting.value = false
  }
}

const saveSettings = async () => {
  isSaving.value = true
  try {
    const resp = await updateAdminAiSettings(buildPayload())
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
