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

        <template v-if="hasNameRules">
          <div class="space-y-1.5">
            <label class="text-xs font-medium text-foreground" for="forbiddenNames">{{ t("admin.policyNamesLabel") }}</label>
            <Textarea id="forbiddenNames" v-model="names.forbiddenNames" rows="2" :placeholder="t('admin.policyNamesPlaceholder')" class="resize-y text-sm" />
            <p class="text-[11px] text-muted-foreground">{{ t("admin.policyNamesHint") }}</p>
          </div>
          <div class="space-y-1.5 sm:max-w-[50%]">
            <label class="text-xs font-medium text-foreground" for="nameChangeDays">{{ t("admin.policyNameDaysLabel") }}</label>
            <Input id="nameChangeDays" v-model.number="names.nameChangeDays" type="number" min="0" max="365" class="h-9 text-sm" />
          </div>
        </template>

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
          <h3 class="text-sm font-semibold text-foreground">{{ t("admin.policyNewMemberSection") }}</h3>
          <p class="text-xs leading-relaxed text-muted-foreground">{{ t("admin.policyNewMemberDesc") }}</p>
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div v-for="field in newMemberFields" :key="field.key" class="space-y-1.5">
            <label class="text-xs font-medium text-foreground" :for="field.key">{{ t(field.label) }}</label>
            <Input :id="field.key" v-model.number="form[field.key]" type="number" min="0" :max="field.max" class="h-9 text-sm" :disabled="field.key !== 'newMemberDays' && !(form.newMemberDays > 0)" />
          </div>
        </div>
        <div class="space-y-1.5">
          <label class="text-xs font-medium text-foreground" for="moderationContact">{{ t("admin.policyContactLabel") }}</label>
          <Input id="moderationContact" v-model="form.moderationContact" maxlength="200" class="h-9 text-sm" />
          <p class="text-[11px] text-muted-foreground">{{ t("admin.policyContactHint") }}</p>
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

      <div v-if="hasActivityPolicy" class="space-y-4 rounded-xl border border-border/80 bg-card p-5">
        <div class="space-y-1">
          <h3 class="text-sm font-semibold text-foreground">{{ t("admin.policyActivitySection") }}</h3>
          <p class="text-xs leading-relaxed text-muted-foreground">{{ t("admin.policyActivityDesc") }}</p>
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div v-for="field in activityFields" :key="field.key" class="space-y-1.5">
            <label class="text-xs font-medium text-foreground" :for="field.key">{{ t(field.label) }}</label>
            <Input :id="field.key" v-model.number="activity[field.key]" type="number" min="0" :max="field.max" class="h-9 text-sm" />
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
    <LegalSchedule />
  </div>
</template>

<script setup lang="ts">
import LegalSchedule from "./components/LegalSchedule.vue"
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
  newMemberDays: number
  newMemberMaxLinks: number
  newMemberChatPartners: number
  newMemberTradePosts: number
  moderationContact: string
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
  newMemberDays: 0,
  newMemberMaxLinks: 1,
  newMemberChatPartners: 5,
  newMemberTradePosts: 3,
  moderationContact: "",
})

const newMemberFields = [
  { key: "newMemberDays", label: "admin.policyNewMemberDays", max: 365 },
  { key: "newMemberMaxLinks", label: "admin.policyNewMemberLinks", max: 100 },
  { key: "newMemberChatPartners", label: "admin.policyNewMemberChats", max: 100 },
  { key: "newMemberTradePosts", label: "admin.policyNewMemberTrades", max: 100 },
] as const

const activityFields = [
  { key: "affiliateMinLevel", label: "admin.policyAffiliateLevel", max: 9 },
  { key: "checkinPoint", label: "admin.policyCheckinPoint", max: 1000 },
  { key: "streakBonusPoint", label: "admin.policyStreakPoint", max: 1000 },
  { key: "missionPoint", label: "admin.policyMissionPoint", max: 1000 },
  { key: "dealRewardCount", label: "admin.policyDealRewardCount", max: 1000 },
  { key: "dealRewardPoint", label: "admin.policyDealRewardPoint", max: 1000 },
  { key: "dealReportCount", label: "admin.policyDealReportCount", max: 100 },
  { key: "dealReportPoint", label: "admin.policyDealReportPoint", max: 1000 },
  { key: "stickerMinLevel", label: "admin.policyStickerLevel", max: 9 },
  { key: "stickerPrice", label: "admin.policyStickerPrice", max: 1000 },
  { key: "stickerCreatorPoint", label: "admin.policyStickerCreator", max: 1000 },
  { key: "spotlightMinLevel", label: "admin.policySpotlightLevel", max: 9 },
] as const
type ActivityPolicy = Record<(typeof activityFields)[number]["key"], number>
// 이 설정을 모르는 이전 GOAPI에서는 보여 주지 않고 저장할 때도 보내지 않는다.
const activity = reactive<Partial<ActivityPolicy>>({})
const hasActivityPolicy = computed(() => activity.affiliateMinLevel !== undefined)

const names = reactive<{ forbiddenNames?: string; nameChangeDays?: number }>({})
const hasNameRules = computed(() => names.forbiddenNames !== undefined)

const applyPolicy = (p: CommunityPolicy & Partial<ActivityPolicy> & typeof names) => {
  names.forbiddenNames = p.forbiddenNames
  names.nameChangeDays = p.nameChangeDays
  for (const { key } of activityFields) activity[key] = p[key]
  form.siteTitle = p.siteTitle
  form.siteDescription = p.siteDescription
  form.forbiddenWords = p.forbiddenWords
  form.postCooldownSec = p.postCooldownSec
  form.commentCooldownSec = p.commentCooldownSec
  form.levelThresholds = p.levelThresholds
  form.helpfulRewardPoint = p.helpfulRewardPoint
  // 예전 GOAPI가 주지 않는 값은 화면 기본값을 그대로 둔다.
  form.newMemberDays = p.newMemberDays ?? form.newMemberDays
  form.newMemberMaxLinks = p.newMemberMaxLinks ?? form.newMemberMaxLinks
  form.newMemberChatPartners = p.newMemberChatPartners ?? form.newMemberChatPartners
  form.newMemberTradePosts = p.newMemberTradePosts ?? form.newMemberTradePosts
  form.moderationContact = p.moderationContact ?? form.moderationContact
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
    const resp = await reqPut<Resp<CommunityPolicy>>("/admin/system/policy", { ...form, ...names, ...activity })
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
