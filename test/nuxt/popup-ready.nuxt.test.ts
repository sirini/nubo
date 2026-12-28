import { mockNuxtImport, mountSuspended } from "@nuxt/test-utils/runtime"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { defineComponent, h, nextTick } from "vue"
import ReactionPicker from "../../app/components/reaction/ReactionPicker.vue"
import Popover from "../../app/components/ui/popover/Popover.vue"
import PopoverTrigger from "../../app/components/ui/popover/PopoverTrigger.vue"
import CommonVConfirmDialog from "../../app/components/common/CommonVConfirmDialog.vue"
import { REACTION_STATE } from "../../app/types/reaction"

// 화면이 준비될 때까지 기다리게 하고, 준비됐다고 알리는 때를 시험이 정한다.
let pageReady: (() => void) | undefined
const { onReady } = vi.hoisted(() => ({ onReady: vi.fn() }))
mockNuxtImport("onNuxtReady", () => onReady)

describe("popups before the page is ready", () => {
  beforeEach(() => {
    pageReady = undefined
    onReady.mockImplementation((run: () => void) => { pageReady = run })
    useNuxtApp().isHydrating = true
  })
  afterEach(() => {
    useNuxtApp().isHydrating = false
    document.body.innerHTML = ""
  })

  it("renders only the trigger first and opens normally once ready", async () => {
    const wrapper = await mountSuspended(ReactionPicker, {
      props: { state: structuredClone(REACTION_STATE), disabled: false },
      attachTo: document.body,
    })
    try {
      const before = wrapper.get("button.trigger")
      expect(before.attributes("type")).toBe("button")
      expect(before.attributes("aria-label")).toBeTruthy()
      expect(before.attributes("aria-haspopup")).toBeUndefined()

      useNuxtApp().isHydrating = false
      pageReady!()
      await nextTick()
      expect(wrapper.findAll("button.trigger")).toHaveLength(1)
      expect(wrapper.get("button.trigger").attributes("aria-haspopup")).toBe("dialog")
      await wrapper.get("button.trigger").trigger("click")
      await vi.waitFor(() => expect(document.querySelector('[data-slot="popover-content"]')).not.toBeNull())
    } finally {
      wrapper.unmount()
    }
  })

  it("shows a dialog that was asked to open before the page was ready", async () => {
    const wrapper = await mountSuspended(CommonVConfirmDialog, { props: { modelValue: true, title: "지울까요?" } })
    try {
      expect(document.querySelector('[role="alertdialog"]')).toBeNull()
      useNuxtApp().isHydrating = false
      pageReady!()
      await vi.waitFor(() => expect(document.querySelector('[role="alertdialog"]')?.textContent).toContain("지울까요?"))
    } finally {
      wrapper.unmount()
    }
  })

  it("prepares many popups in turns, and all at once when the visitor touches the page", async () => {
    const slow = vi.spyOn(performance, "now")
    let clock = 0
    slow.mockImplementation(() => (clock += 5))
    const idle: (() => void)[] = []
    vi.stubGlobal("requestIdleCallback", (run: () => void) => idle.push(run))
    const wrapper = await mountSuspended(defineComponent(() => () =>
      Array.from({ length: 9 }, (_, index) => h(Popover, { key: index }, () => h(PopoverTrigger, null, () => index)))))
    const prepared = () => wrapper.findAll('[aria-haspopup="dialog"]').length
    try {
      expect(prepared()).toBe(0)
      useNuxtApp().isHydrating = false
      pageReady!()
      await vi.waitFor(() => expect(idle).toHaveLength(1))
      const first = prepared()
      expect(first).toBeGreaterThan(0)
      expect(first).toBeLessThan(9)
      window.dispatchEvent(new Event("pointerdown"))
      await nextTick()
      expect(prepared()).toBe(9)
    } finally {
      slow.mockRestore()
      vi.unstubAllGlobals()
      wrapper.unmount()
    }
  })
})
