export type AiAssistAction = "outline" | "review" | "polish" | "deal"
export type AiPolishTone = "warm" | "essay" | "informative" | "concise"
export type AiProviderKey = "openai" | "openrouter" | "gemini" | "ollama" | "custom"
export type AiReasoningEffort = "" | "auto" | "none" | "minimal" | "low" | "medium" | "high"

export type AiCustomHeader = {
  key: string
  value: string
}

export type AiPointCosts = {
  outline: number
  review: number
  polish: number
  // 이 기능을 모르는 예전 서버는 보내지 않는다.
  deal?: number
}

export type AiEditorStatus = {
  enabled: boolean
  providerConfigured: boolean
  available: boolean
  unavailableReason: "" | "disabled" | "budget_exhausted" | "daily_limit"
  model: string
  userPoint: number
  pointCosts: AiPointCosts
  dailyLimit: number
  dailyUsed: number
  dailyRemaining: number
  monthlyBudgetUsd: number
  monthlySpentUsd: number
  budgetUnlimited: boolean
  reactionRewardPoint: number
  reactionDailyLimit: number
}

export type AiAssistRequest = {
  boardUid: number
  action: AiAssistAction
  locale?: string
  boardType?: string
  topic?: string
  memo?: string
  title?: string
  content?: string
  tags?: string[]
  selectedText?: string
  tone?: AiPolishTone
  deal?: AiDealInput
}

// 구매 정보를 채울 때 AI에게 보여 줄 자료
export type AiDealInput = {
  url: string
  officialUrl: string
  note: string
  image: string
  current: string
  now: string
}

// 작성자가 확인하고 쓰는 후보값
export type AiDealResult = {
  title: string
  shop: string
  price: number
  originalPrice: number
  currency: string
  coupon: string
  ends: string
  productName: string
  description: string
  brand: string
  model: string
  highlights: string[]
  tags: string[]
  warnings: string[]
  url: string
  officialUrl: string
  previewImage: string
  affiliate: boolean
  shopRead: boolean
  officialRead: boolean
}

export type AiOutlineSection = {
  heading: string
  hint: string
}

export type AiOutlineResult = {
  titles: string[]
  outline: AiOutlineSection[]
  openingIdeas: string[]
}

export type AiSpellingFix = {
  original: string
  suggestion: string
  reason: string
}

export type AiReviewResult = {
  summary: string
  encouragement: string
  spellingFixes: AiSpellingFix[]
  structureTips: string[]
  titleSuggestions: string[]
  tagSuggestions: string[]
}

export type AiPolishResult = {
  polished: string
  note: string
}

export type AiAssistResponse = {
  action: AiAssistAction
  model: string
  outline?: AiOutlineResult
  review?: AiReviewResult
  polish?: AiPolishResult
  deal?: AiDealResult
  pointsCharged: number
  remainingPoint: number
  dailyRemaining: number
}

export type AiMonthlyUsageSummary = {
  monthStartMs: number
  totalCalls: number
  totalInputTokens: number
  totalOutputTokens: number
  totalCostMicroUsd: number
  totalCostUsd: number
  totalPointsSpent: number
}

export type AdminAiSettingsConfig = {
  enabled: boolean
  apiKeyConfigured: boolean
  provider: AiProviderKey | string
  baseUrl: string
  model: string
  reasoningEffort: AiReasoningEffort | string
  customHeaders: AiCustomHeader[]
  insecureSkipVerify: boolean
  monthlyBudgetUsd: number
  inputCostPer1mUsd: number
  outputCostPer1mUsd: number
  dailyLimitPerUser: number
  pointCosts: AiPointCosts
  reactionRewardPoint: number
  reactionDailyLimit: number
}

export type AdminAiSettingsResult = {
  config: AdminAiSettingsConfig
  monthlyUsage: AiMonthlyUsageSummary
}

export type AdminAiSettingsUpdateParam = {
  enabled: boolean
  provider: AiProviderKey | string
  baseUrl: string
  model: string
  reasoningEffort: AiReasoningEffort | string
  customHeaders: AiCustomHeader[]
  insecureSkipVerify: boolean
  monthlyBudgetUsd: number
  inputCostPer1mUsd: number
  outputCostPer1mUsd: number
  dailyLimitPerUser: number
  pointCosts: AiPointCosts
  reactionRewardPoint: number
  reactionDailyLimit: number
}

export type AdminAiTestResult = {
  ok: boolean
  model: string
  latencyMs: number
  reply: string
  error: string
}
