import { mountSuspended } from "@nuxt/test-utils/runtime"
import { defineComponent, h, nextTick } from "vue"
import { describe, expect, it, vi } from "vitest"
import LegalLinks from "../../app/components/legal/LegalLinks.vue"

describe("reactive i18n switching", () => {
  it("immediately updates rendered UI when locale switches between ko and en", async () => {
    const Harness = defineComponent({
      setup() {
        const { locale, setLocale } = useI18n()
        return { locale, setLocale }
      },
      render() {
        return h("div", [
          h(LegalLinks),
          h(
            "button",
            {
              type: "button",
              "data-testid": "switch-en",
              onClick: () => this.setLocale("en", { syncServer: false }),
            },
            "EN",
          ),
          h(
            "button",
            {
              type: "button",
              "data-testid": "switch-ko",
              onClick: () => this.setLocale("ko", { syncServer: false }),
            },
            "KO",
          ),
        ])
      },
    })

    const wrapper = await mountSuspended(Harness)
    expect(wrapper.text()).toContain("이용약관")
    expect(wrapper.text()).toContain("개인정보처리방침")

    await wrapper.get('[data-testid="switch-en"]').trigger("click")
    // 처음 고른 언어는 언어팩을 받은 뒤에 바뀐다.
    await vi.waitFor(() => expect(wrapper.text()).toContain("Terms of Service"))
    expect(wrapper.text()).toContain("Privacy Policy")

    await wrapper.get('[data-testid="switch-ko"]').trigger("click")
    await nextTick()
    expect(wrapper.text()).toContain("이용약관")
    expect(wrapper.text()).toContain("개인정보처리방침")
  })
})
