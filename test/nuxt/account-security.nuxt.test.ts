import { mockNuxtImport, mountSuspended, registerEndpoint } from "@nuxt/test-utils/runtime"
import { flushPromises } from "@vue/test-utils"
import { beforeEach, describe, expect, it, vi } from "vitest"
import UserNaverLink from "../../app/components/user/UserNaverLink.vue"
import { useProfileProvider } from "../../app/providers/profile"

const { navigateToMock, update } = vi.hoisted(() => ({ navigateToMock: vi.fn(), update: vi.fn() }))
mockNuxtImport("navigateTo", () => navigateToMock)

let status = { available: true, linked: false }
registerEndpoint("/api/auth/naver/status", () => ({ success: true, error: "", code: 0, result: status }))
registerEndpoint("/api/auth/naver/link", {
  method: "POST",
  handler: () => ({ success: true, error: "", code: 0, result: { url: "https://nid.naver.com/oauth2.0/authorize?state=x" } }),
})

describe("Naver account link", () => {
  beforeEach(() => navigateToMock.mockClear())

  it("starts linking from the signed-in profile", async () => {
    status = { available: true, linked: false }
    const wrapper = await mountSuspended(UserNaverLink)
    await vi.waitFor(() => expect(wrapper.text()).toContain("네이버 계정 연결"))
    await wrapper.get("button").trigger("click")
    await vi.waitFor(() =>
      expect(navigateToMock).toHaveBeenCalledWith("https://nid.naver.com/oauth2.0/authorize?state=x", { external: true }),
    )
  })

  it("stays hidden when the site has no Naver login", async () => {
    status = { available: false, linked: false }
    const wrapper = await mountSuspended(UserNaverLink)
    await flushPromises()
    expect(wrapper.find("button").exists()).toBe(false)
  })
})

describe("password change", () => {
  it("asks for the current password before sending the update", async () => {
    const auth = useAuthStore()
    auth.update = update
    Object.assign(auth.editProfile, { nickname: "member", password1: "NewPass!1", password2: "NewPass!1", currentPassword: "" })
    const { updateMyProfile } = useProfileProvider()
    await updateMyProfile()
    expect(update).not.toHaveBeenCalled()
    auth.editProfile.currentPassword = "Current!1"
    await updateMyProfile()
    expect(update).toHaveBeenCalledTimes(1)
  })
})
