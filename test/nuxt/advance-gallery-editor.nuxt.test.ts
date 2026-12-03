import { mountSuspended } from "@nuxt/test-utils/runtime"
import { afterEach, describe, expect, it, vi } from "vitest"
import { defineComponent, h, nextTick, provide } from "vue"
import { nuboEditorKey } from "~/providers/contexts/editor"
import { nuboWriteKey } from "~/providers/contexts/write"
import { useEditorProvider } from "~/providers/editor"
import { useWriteProvider } from "~/providers/write"
import AdvanceGalleryEditor from "~/skins/nubo-advance-gallery/components/AdvanceGalleryEditor.vue"

const noop = () => {}

const mountEditor = async (mode: "write" | "modify") => {
  const save = vi.fn<(tags: string[]) => void>()
  const wrapper = await mountSuspended(
    defineComponent({
      setup() {
        const edit = useEditorStore()
        edit.resetForm()
        if (mode === "modify") {
          edit.files = [{ uid: 10, name: "기존 사진.jpg", size: 1024 }]
          edit.thumbnails = [{ fileUid: 10, thumbnail: "/uploaded.webp", isPopOver: false }]
        }
        const write = useWriteProvider()
        provide(nuboEditorKey, useEditorProvider())
        provide(nuboWriteKey, {
          ...write,
          [mode === "write" ? "writeNewPost" : "modifyExistPost"]: async () => save([...edit.tags]),
        })
        return () => h(AdvanceGalleryEditor, { mode })
      },
    }),
    { attachTo: document.body, global: { stubs: { NuboTiptapEditor: true } } },
  )
  return { wrapper, save }
}

const press = async (input: HTMLInputElement, key: string, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init })
  input.dispatchEvent(event)
  await nextTick()
  return event.defaultPrevented
}

describe("advance gallery editor", () => {
  afterEach(() => {
    document.body.innerHTML = ""
    vi.restoreAllMocks()
  })

  it.each(["write", "modify"] as const)("adds tags without submitting in %s mode", async (mode) => {
    const { wrapper, save } = await mountEditor(mode)
    const field = wrapper.get<HTMLInputElement>("#advance-gallery-tag")
    try {
      expect(await press(field.element, "Enter")).toBe(true)
      await field.setValue("서울")
      expect(await press(field.element, "Enter", { isComposing: true })).toBe(false)
      expect(field.element.value).toBe("서울")
      expect(await press(field.element, "Enter")).toBe(true)
      expect(field.element.value).toBe("")
      await field.setValue("야경")
      expect(await press(field.element, ",")).toBe(true)
      await field.setValue("필름")
      expect(await press(field.element, " ")).toBe(true)
      await field.setValue("인물")
      const space = new InputEvent("beforeinput", {
        inputType: "insertText",
        data: " ",
        bubbles: true,
        cancelable: true,
      })
      field.element.dispatchEvent(space)
      await nextTick()
      expect(space.defaultPrevented).toBe(true)

      const paste = new Event("paste", { bubbles: true, cancelable: true })
      Object.defineProperty(paste, "clipboardData", { value: { getData: () => "#서울, #한강\ntravel" } })
      field.element.dispatchEvent(paste)
      await nextTick()
      expect(paste.defaultPrevented).toBe(true)
      expect(field.element.value).toBe("")
      expect(save).not.toHaveBeenCalled()

      await wrapper.get('button[aria-label="야경 태그 삭제"]').trigger("click")
      await field.setValue("마지막")
      await wrapper.get("form").trigger("submit")
      expect(save).toHaveBeenCalledExactlyOnceWith(["서울", "필름", "인물", "한강", "travel", "마지막"])
    } finally {
      wrapper.unmount()
    }
  })

  it("previews selected photos by file identity and previews existing photos on focus", async () => {
    const first = new File(["first"], "사진.jpg", { type: "image/jpeg" })
    const second = new File(["second"], "사진.jpg", { type: "image/jpeg" })
    vi.spyOn(URL, "createObjectURL").mockReturnValueOnce("blob:first").mockReturnValueOnce("blob:second")
    const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(noop)
    const { wrapper, save } = await mountEditor("modify")
    try {
      const picker = wrapper.get<HTMLInputElement>('input[type="file"]')
      Object.defineProperty(picker.element, "files", { value: [first, second] })
      await picker.trigger("change")

      const triggers = wrapper.findAll<HTMLElement>('[data-slot="tooltip-trigger"]')
      expect(triggers).toHaveLength(3)
      triggers[1]!.element.dispatchEvent(new PointerEvent("pointermove", { pointerType: "mouse" }))
      await vi.waitFor(() => expect(document.querySelector('img[src="blob:second"]')).not.toBeNull())
      await wrapper.findAll('button[aria-label="선택한 파일 제거"]')[0]!.trigger("click")
      expect(revoke).toHaveBeenCalledWith("blob:first")

      const existingTrigger = wrapper.findAll<HTMLElement>('[data-slot="tooltip-trigger"]')[1]!
      existingTrigger.element.focus()
      await vi.waitFor(() => {
        expect(document.querySelector('[data-slot="tooltip-content"] img[src="/uploaded.webp"]')).not.toBeNull()
      })
      expect(save).not.toHaveBeenCalled()
    } finally {
      wrapper.unmount()
    }
  })
})
