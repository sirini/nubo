import { mockNuxtImport } from "@nuxt/test-utils/runtime"
import { createPinia, setActivePinia } from "pinia"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const api = vi.hoisted(() => ({ saveDraft: vi.fn(), removeDraft: vi.fn(), loadDraft: vi.fn(), publishDraft: vi.fn() }))
const editor = vi.hoisted(() => ({ writeNewPost: vi.fn() }))
mockNuxtImport("usePostTools", () => () => api)
mockNuxtImport("useEditor", () => () => editor)

const ok = (result: unknown) => ({ success: true, error: "", code: 0, result })

describe("올린 글을 고치다가 나갔을 때", () => {
  let edit: ReturnType<typeof useEditorStore>
  const open = () => {
    setActivePinia(createPinia())
    edit = useEditorStore()
    edit.postUid = 5
    edit.title = "처음 제목"
    edit.content = "<p>처음</p>"
    edit.startEditSession()
  }
  const type = (title: string) => {
    edit.title = title
    edit.saveEdit()
    vi.advanceTimersByTime(1000)
  }
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
    open()
  })
  afterEach(() => vi.useRealTimers())

  it("이어서 고칠지 고르기 전에 글자를 쳐도 지난번 내용을 덮어쓰지 않는다", () => {
    type("오래 고친 제목")
    vi.advanceTimersByTime(5000)
    open()
    expect(edit.keptEdit?.draft.title).toBe("오래 고친 제목")
    type("글자 하나")
    // 여기서 탭이 죽어도 둘 다 남는다. 최근 것부터 묻고, 버리면 그 전 것을 묻는다.
    vi.advanceTimersByTime(5000)
    open()
    expect(edit.keptEdit?.draft.title).toBe("글자 하나")
    edit.discardEdit()
    expect(edit.keptEdit?.draft.title).toBe("오래 고친 제목")
    edit.restoreEdit()
    expect([edit.title, edit.keptEdit]).toEqual(["오래 고친 제목", null])
    vi.advanceTimersByTime(5000)
    open()
    expect(edit.keptEdit?.draft.title).toBe("오래 고친 제목")
  })

  it("글을 올리면 남긴 내용을 모두 지우고, 고치지 않으면 남기지 않는다", () => {
    type("고침")
    edit.endEditSession(true)
    open()
    expect(edit.keptEdit).toBeNull()
    type("처음 제목")
    edit.endEditSession()
    open()
    expect(edit.keptEdit).toBeNull()
  })
})

describe("예약한 글을 바로 올릴 때", () => {
  it("예약을 먼저 풀고, 풀지 못하면 올리지 않는다", async () => {
    setActivePinia(createPinia())
    const edit = useEditorStore()
    edit.config.uid = 3
    edit.config.id = "talk"
    api.loadDraft.mockResolvedValue(ok({ uid: 5, modified: 50, publishAt: 99, data: JSON.stringify({ boardId: "talk", title: "예약한 글", content: "<p>본문입니다</p>", tags: [] }) }))
    api.publishDraft.mockResolvedValue({ success: false, error: "draft not found", code: 1, result: null })
    editor.writeNewPost.mockResolvedValue({ success: false, error: "x", code: 1, result: null })
    await edit.openDraft(5)
    expect(edit.draftPublishAt).toBe(99)
    await edit.submit()
    expect(editor.writeNewPost).not.toHaveBeenCalled()
    api.publishDraft.mockResolvedValue(ok(null))
    await edit.submit()
    expect(api.publishDraft).toHaveBeenLastCalledWith(5, 0)
    expect(editor.writeNewPost).toHaveBeenCalledTimes(1)
    expect(edit.draftPublishAt).toBe(0)
  })
})
