import { mountSuspended } from "@nuxt/test-utils/runtime"
import { describe, expect, it } from "vitest"
import { nuboHomeKey } from "../../app/providers/contexts/home"
import { useHomeProvider } from "../../app/providers/home"
import MinimalHome from "../../app/skins/nubo-minimal-home/Home.vue"

describe("home policy links", () => {
  it("renders policy links inside the minimal home", async () => {
    const wrapper = await mountSuspended(MinimalHome, {
      global: {
        provide: {
          [nuboHomeKey as symbol]: useHomeProvider(),
        },
      },
    })
    for (const path of ["/terms", "/privacy", "/disclaimer"]) {
      expect(wrapper.find(`a[href="${path}"]`).exists()).toBe(true)
    }
    wrapper.unmount()
  })
})
