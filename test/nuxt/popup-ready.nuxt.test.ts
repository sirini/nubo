import { mountSuspended } from "@nuxt/test-utils/runtime"
import { afterEach, describe, expect, it, vi } from "vitest"
import { nextTick, ref, type Ref } from "vue"
import ReactionPicker from "../../app/components/reaction/ReactionPicker.vue"
import CommonVConfirmDialog from "../../app/components/common/CommonVConfirmDialog.vue"
import { REACTION_STATE } from "../../app/types/reaction"

type PopupApp = ReturnType<typeof useNuxtApp> & { _nuboPopupReady?: Ref<boolean> }

describe("popups before the page is ready", () => {
  afterEach(() => {
    delete (useNuxtApp() as PopupApp)._nuboPopupReady
    document.body.innerHTML = ""
  })

  it("renders only the trigger first and opens normally once ready", async () => {
    const ready = ref(false)
    ;(useNuxtApp() as PopupApp)._nuboPopupReady = ready
    const wrapper = await mountSuspended(ReactionPicker, {
      props: { state: structuredClone(REACTION_STATE), disabled: false },
      attachTo: document.body,
    })
    try {
      const before = wrapper.get("button.trigger")
      expect(before.attributes("type")).toBe("button")
      expect(before.attributes("aria-label")).toBeTruthy()
      expect(before.attributes("aria-haspopup")).toBeUndefined()

      ready.value = true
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
    const ready = ref(false)
    ;(useNuxtApp() as PopupApp)._nuboPopupReady = ready
    const wrapper = await mountSuspended(CommonVConfirmDialog, { props: { modelValue: true, title: "지울까요?" } })
    try {
      expect(document.querySelector('[role="alertdialog"]')).toBeNull()
      ready.value = true
      await vi.waitFor(() => expect(document.querySelector('[role="alertdialog"]')?.textContent).toContain("지울까요?"))
    } finally {
      wrapper.unmount()
    }
  })
})
