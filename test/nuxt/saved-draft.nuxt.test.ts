import { mockNuxtImport } from "@nuxt/test-utils/runtime"
import { createPinia, setActivePinia } from "pinia"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const api = vi.hoisted(() => ({ saveDraft: vi.fn(), removeDraft: vi.fn(), loadDraft: vi.fn(), loadDrafts: vi.fn() }))
mockNuxtImport("usePostTools", () => () => api)

const ok = (result: unknown) => ({ success: true, error: "", code: 0, result })
const fail = (error: string) => ({ success: false, error, code: 1, result: null })
const settle = () => vi.advanceTimersByTimeAsync(0)

describe("서버에 두는 임시 저장", () => {
  let edit: ReturnType<typeof useEditorStore>
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
    for (const mock of Object.values(api)) mock.mockReset()
    api.removeDraft.mockResolvedValue(ok(null))
    setActivePinia(createPinia())
    edit = useEditorStore()
    edit.draftPost = null
    edit.config.uid = 3
    edit.config.id = "talk"
    edit.startDraftSession()
  })
  afterEach(() => vi.useRealTimers())

  const type = async (title: string) => {
    edit.title = title
    edit.saveDraft()
    await vi.advanceTimersByTimeAsync(1000)
  }

  it("쓰는 동안 몇 초에 한 번 같은 자리에 저장한다", async () => {
    api.saveDraft.mockImplementation((uid: number) => Promise.resolve(ok({ uid: uid || 7, modified: 100 })))
    await type("하나")
    await type("하나 둘")
    expect(api.saveDraft).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(5000)
    expect(api.saveDraft).toHaveBeenCalledTimes(1)
    expect(api.saveDraft.mock.calls[0]!.slice(0, 3)).toEqual([0, 3, "하나 둘"])
    expect(edit.draftUid).toBe(7)
    expect(edit.draftState).toBe("saved")
    await type("하나 둘 셋")
    await vi.advanceTimersByTimeAsync(5000)
    expect(api.saveDraft.mock.calls[1]![0]).toBe(7)
  })

  it("글을 올리면 보내던 저장이 끝난 뒤에 보관본을 지운다", async () => {
    let finish: (value: unknown) => void = () => {}
    api.saveDraft.mockReturnValue(new Promise((resolve) => (finish = resolve)))
    await type("올릴 글")
    await vi.advanceTimersByTimeAsync(5000)
    edit.clear()
    await settle()
    expect(api.removeDraft).not.toHaveBeenCalled()
    finish(ok({ uid: 9, modified: 1 }))
    await settle()
    expect(api.removeDraft).toHaveBeenCalledWith(9)
    expect(edit.draftUid).toBe(0)
  })

  it("다른 기기에서 지운 글은 스스로 되살리지 않는다", async () => {
    api.saveDraft.mockResolvedValue(fail("draft not found"))
    await type("지운 글")
    await vi.advanceTimersByTimeAsync(5000)
    await type("지운 글을 더 씀")
    await vi.advanceTimersByTimeAsync(20000)
    expect(api.saveDraft).toHaveBeenCalledTimes(1)
    expect(edit.draftState).toBe("failed")
    api.saveDraft.mockResolvedValue(ok({ uid: 11, modified: 1 }))
    await edit.keepDraft()
    expect(edit.draftUid).toBe(11)
  })

  it("저장하지 못하면 쓰던 글을 비우지 않는다", async () => {
    api.saveDraft.mockRejectedValue(new Error("offline"))
    edit.title = "소중한 글"
    expect(await edit.leaveDraft()).toBe(false)
    expect(edit.title).toBe("소중한 글")
    api.saveDraft.mockResolvedValue(ok({ uid: 12, modified: 1 }))
    expect(await edit.leaveDraft()).toBe(true)
    expect(edit.title).toBe("")
  })

  it("양식만 있는 새 글은 저장하지 않는다", async () => {
    edit.template = "<p>기종:</p>"
    edit.startDraftSession()
    expect(edit.content).toBe("<p>기종:</p>")
    edit.saveDraft()
    await vi.advanceTimersByTimeAsync(10000)
    expect(api.saveDraft).not.toHaveBeenCalled()
  })

  it("서버에서 연 글을 이어 쓴다", async () => {
    api.loadDraft.mockResolvedValue(ok({ uid: 5, modified: 50, data: JSON.stringify({ boardId: "talk", title: "이어 쓸 글", content: "<p>본문</p>", tags: ["a"] }) }))
    await edit.openDraft(5)
    expect([edit.title, edit.content, edit.draftUid]).toEqual(["이어 쓸 글", "<p>본문</p>", 5])
  })
})
