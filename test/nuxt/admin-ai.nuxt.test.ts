import { mountSuspended, registerEndpoint } from "@nuxt/test-utils/runtime"
import { readBody } from "h3"
import { describe, expect, it, vi } from "vitest"
import AdminAi from "../../app/skins/nubo-minimal-admin/Ai.vue"

const savedBodies: Record<string, unknown>[] = []

const baseConfig = {
  enabled: false,
  apiKeyConfigured: true,
  provider: "openai",
  baseUrl: "",
  model: "gpt-6-luna",
  reasoningEffort: "none",
  customHeaders: [],
  insecureSkipVerify: false,
  monthlyBudgetUsd: 5,
  inputCostPer1mUsd: 0.1,
  outputCostPer1mUsd: 0.5,
  dailyLimitPerUser: 20,
  pointCosts: { outline: 10, review: 15, polish: 10, deal: 0 },
  reactionRewardPoint: 2,
  reactionDailyLimit: 10,
}

const baseUsage = {
  monthStartMs: 0,
  totalCalls: 0,
  totalInputTokens: 0,
  totalOutputTokens: 0,
  totalCostMicroUsd: 0,
  totalCostUsd: 0,
  totalPointsSpent: 0,
}

registerEndpoint("/api/admin/ai/settings", {
  method: "GET",
  handler: () => ({
    success: true,
    error: "",
    code: 0,
    result: { config: baseConfig, monthlyUsage: baseUsage },
  }),
})

registerEndpoint("/api/admin/ai/settings", {
  method: "PUT",
  handler: async (event) => {
    const body = await readBody(event)
    savedBodies.push(body)
    return {
      success: true,
      error: "",
      code: 0,
      result: {
        config: { ...baseConfig, ...body, apiKeyConfigured: true },
        monthlyUsage: baseUsage,
      },
    }
  },
})

describe("Admin AI policy panel", () => {
  it("renders real accessible ON/OFF switches and persists enabled=true on save", async () => {
    savedBodies.length = 0
    const wrapper = await mountSuspended(AdminAi)
    try {
      await vi.waitFor(() => expect(wrapper.findAll('button[role="switch"]').length).toBe(2))

      const masterSwitch = wrapper.findAll('button[role="switch"]')[0]!
      expect(masterSwitch.attributes("aria-checked")).toBe("false")
      expect(wrapper.text()).toContain("OFF · 꺼짐 (비용 없음)")

      await masterSwitch.trigger("click")
      expect(masterSwitch.attributes("aria-checked")).toBe("true")
      expect(wrapper.text()).toContain("ON · 활성화됨")
      expect(wrapper.text()).toContain("변경 사항이 아직 저장되지 않았습니다")

      await wrapper.find("form").trigger("submit")
      await vi.waitFor(() => expect(savedBodies.length).toBe(1))
      expect(savedBodies[0]).toMatchObject({ pointCosts: { deal: 0 } })
      expect(savedBodies[0]?.enabled).toBe(true)
      expect(wrapper.text()).not.toContain("변경 사항이 아직 저장되지 않았습니다")
    } finally {
      wrapper.unmount()
    }
  })
})
