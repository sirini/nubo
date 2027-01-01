import { mountSuspended } from "@nuxt/test-utils/runtime"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { useSiteNotices, useState } from "#imports"
import NoticeWindow from "../../app/components/site/NoticeWindow.client.vue"

const popup = (uid: number, title: string, content = "<p>내용</p>") => ({ uid, title, content, starts: 0, ends: 0, enabled: true, homeOnly: true })
const show = (popups: object[]) => {
  const { values } = useSiteNotices()
  values.value = { ...values.value, sitePopups: JSON.stringify(popups) }
}
const dialog = () => document.querySelector<HTMLElement>("[role=dialog]")
const press = (text: string) => [...document.querySelectorAll<HTMLElement>("[role=dialog] button")].find((button) => button.textContent?.trim() === text)!.click()

describe("notice window", () => {
  beforeEach(() => {
    localStorage.clear()
    useState<number[]>("closed-popups").value = []
  })
  afterEach(() => show([]))

  it("opens the next window when one is closed and remembers the ones hidden for today", async () => {
    show([popup(1, "첫 공지", '<p>점검</p><img src="x" onerror="alert(1)">'), popup(2, "둘째 공지")])
    const wrapper = await mountSuspended(NoticeWindow, { route: "/" })
    await vi.waitFor(() => expect(dialog()?.textContent).toContain("첫 공지"))
    expect(dialog()!.innerHTML).not.toContain("onerror")
    press("닫기")
    await vi.waitFor(() => expect(dialog()?.textContent).toContain("둘째 공지"))
    press("오늘 하루 보지 않기")
    await vi.waitFor(() => expect(dialog()).toBeNull())
    wrapper.unmount()

    // 다시 들어오면 닫기만 한 창은 또 보이고, 오늘 그만 보기로 한 창은 보이지 않는다.
    useState<number[]>("closed-popups").value = []
    const again = await mountSuspended(NoticeWindow, { route: "/" })
    await vi.waitFor(() => expect(dialog()?.textContent).toContain("첫 공지"))
    press("닫기")
    await vi.waitFor(() => expect(dialog()).toBeNull())
    again.unmount()
  })

  it("does not cover sign-in or writing", async () => {
    show([{ ...popup(1, "모든 화면"), homeOnly: false }])
    const wrapper = await mountSuspended(NoticeWindow, { route: "/auth/login" })
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(dialog()).toBeNull()
    wrapper.unmount()
  })
})
