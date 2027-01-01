import { mockNuxtImport, mountSuspended, registerEndpoint } from "@nuxt/test-utils/runtime"
import { getQuery, readBody, type H3Event } from "h3"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { useViewProvider } from "~/providers/view"
import { BOARD_VIEW_RESULT, STATUS, type BoardViewResult } from "~/types/board"
import { COMMENT_RESULT, type CommentResult } from "~/types/comment"
import VConfirmDialog from "../../app/components/common/CommonVConfirmDialog.vue"
import BoardAnonymous from "../../app/skins/nubo-minimal-admin/components/BoardAnonymous.vue"

const editorApi = vi.hoisted(() => ({
  getBoardConfig: vi.fn(), getInsertedImages: vi.fn(), getSuggestionTags: vi.fn(), getSuggestionTitles: vi.fn(), getThumbnailImage: vi.fn(),
  loadOriginalPost: vi.fn(), modifyPrevPost: vi.fn(), editorRemoveAttachedFile: vi.fn(), removeInsertedImage: vi.fn(), uploadEditorImages: vi.fn(), writeNewPost: vi.fn(),
}))
mockNuxtImport("useEditor", () => () => editorApi)
mockNuxtImport("navigateTo", () => () => undefined)

const STORAGE = "nubo-anonymous-keys"
const ok = (result: unknown) => ({ success: true, error: "", code: 0, result })
// 시험용 서버는 헤더 이름의 대문자를 그대로 둔다.
const keyIn = (event: H3Event) => new Headers(event.node.req.headers as Record<string, string>).get("x-nubo-anonymous-key") ?? undefined
const sent: { path: string; key?: string; userUid: unknown }[] = []
let stored: CommentResult[] = []
const comment = (uid: number, name: string): CommentResult => ({
  ...structuredClone(COMMENT_RESULT), uid, replyUid: uid, postUid: 9, writer: { uid: 50, name, profile: "" },
})
registerEndpoint("/api/comment/list", () => ok({ comments: stored, totalCommentCount: stored.length }))
registerEndpoint("/api/comment/write", {
  method: "POST",
  handler: async (event) => {
    sent.push({ path: "write", key: keyIn(event), userUid: (await readBody(event)).userUid })
    stored = [...stored, comment(stored.length + 1, "익명 2")]
    return ok(stored.length)
  },
})
registerEndpoint("/api/comment/remove", {
  method: "DELETE",
  handler: (event) => {
    sent.push({ path: "remove", key: keyIn(event), userUid: getQuery(event).userUid })
    return ok(null)
  },
})
let state = { boardUid: 3, anonymous: false, hasPosts: false, typeOk: true }
registerEndpoint("/api/admin/board/anonymous", { method: "GET", handler: () => ok(state) })
registerEndpoint("/api/admin/board/anonymous", { method: "PUT", handler: () => ok({ ...state, anonymous: true }) })

const open = async (change: object = {}, isAdmin = false) => {
  const view = structuredClone(BOARD_VIEW_RESULT) as BoardViewResult
  view.config.anonymous = true
  view.isAdmin = isAdmin
  Object.assign(view.post, { uid: 9, writer: { uid: 50, name: "익명", profile: "" } }, change)
  useBoardStore().view = view
  useAuthStore().user.uid = 7
  await useCommentStore().getInitComments(view)
  let provider!: ReturnType<typeof useViewProvider>
  await mountSuspended(defineComponent({ setup: () => ((provider = useViewProvider()), () => null) }), { route: "/board/whisper/9" })
  return provider
}

describe("anonymous board", () => {
  beforeEach(() => {
    localStorage.clear()
    useAnonymousKeyStore().keys = {}
    sent.length = 0
    stored = [comment(1, "글쓴이")]
  })

  it("writes comments of one post with one key and shows the name the server gave", async () => {
    const provider = await open()
    const editor = useEditorStore()
    for (let i = 0; i < 2; i++) {
      editor.content = "<p>열 글자가 넘는 댓글입니다</p>"
      expect(await provider.writeNewComment()).toBe(true)
    }
    expect(sent[0]!.key).toMatch(/^[0-9a-f]{64}$/)
    expect(sent[1]!.key).toBe(sent[0]!.key)
    // 회원 번호를 함께 보내면 웹 서버의 기록에 글과 회원이 이어진다.
    expect(sent.map((item) => item.userUid)).toEqual([0, 0])
    const comments = provider.comments.value
    expect(comments.map((item) => item.writer.name)).toEqual(["글쓴이", "익명 2", "익명 2"])
    expect(comments.map((item) => provider.commentRights(item).modify)).toEqual([false, true, true])

    provider.confirmRemoveComment(2)
    expect(await provider.removeComment()).toBe(true)
    expect(sent[2]).toEqual({ path: "remove", key: sent[0]!.key, userUid: "0" })
  })

  it("lets only the writing browser edit, and managers only delete", async () => {
    const reader = await open()
    expect([reader.isWriter.value, reader.canEditPost.value]).toEqual([false, false])
    const manager = await open({}, true)
    expect([manager.isWriter.value, manager.canEditPost.value]).toEqual([false, false])
    expect(manager.commentRights(stored[0]!)).toEqual({ own: false, modify: false, remove: true })
    // 관리자의 공지는 익명이 아니다.
    expect((await open({ status: STATUS.NOTICE, writer: { uid: 7, name: "운영자", profile: "" } }, true)).canEditPost.value).toBe(true)
    localStorage.setItem(STORAGE, JSON.stringify({ 9: { key: "ab".repeat(32), post: true, comments: [] } }))
    const writer = await open()
    await vi.waitFor(() => expect([writer.isWriter.value, writer.canEditPost.value]).toEqual([true, true]))
  })

  it("keeps the key of a new post and never sends what is being typed", async () => {
    const edit = useEditorStore()
    edit.config = { ...edit.config, uid: 3, id: "whisper", anonymous: true }
    editorApi.writeNewPost.mockResolvedValue(ok(12))
    edit.title = "제목입니다"
    edit.content = "<p>내용입니다</p>"
    await edit.searchTitles()
    await edit.loadInsertedImages()
    expect(editorApi.getSuggestionTitles).not.toHaveBeenCalled()
    expect(editorApi.getInsertedImages).not.toHaveBeenCalled()
    await edit.submit()
    const key = editorApi.writeNewPost.mock.calls[0]![1]
    expect(key).toMatch(/^[0-9a-f]{64}$/)
    expect(JSON.parse(localStorage.getItem(STORAGE)!)).toEqual({ 12: { key, post: true, comments: [] } })

    // 관리자의 공지는 자기 이름으로 올라가므로 열쇠가 없다.
    Object.assign(edit, { title: "공지입니다", content: "<p>내용입니다</p>", isAdmin: true, isNotice: true })
    await edit.submit()
    expect(editorApi.writeNewPost.mock.calls[1]![1]).toBeUndefined()
  })

  it("ignores broken keys", () => {
    const key = "0f".repeat(32)
    expect(readAnonymousKeys("{")).toEqual({})
    expect(readAnonymousKeys("null")).toEqual({})
    expect(readAnonymousKeys(JSON.stringify({ 1: { key, post: 1, comments: [3, "x"] }, 2: { key: "short" }, a: { key }, 3: null }))).toEqual({
      1: { key, post: false, comments: [3] },
    })
  })

  it("turns on only for a board that never had posts", async () => {
    state = { ...state, hasPosts: true }
    const closed = await mountSuspended(BoardAnonymous, { props: { boardUid: 3 } })
    await vi.waitFor(() => expect(closed.text()).toContain("글이 있었던 게시판은 익명으로 바꿀 수 없습니다"))
    expect(closed.findAll("button")).toHaveLength(0)
    state = { ...state, hasPosts: false }
    const empty = await mountSuspended(BoardAnonymous, { props: { boardUid: 3 } })
    await vi.waitFor(() => expect(empty.find("button").exists()).toBe(true))
    expect(empty.text()).toContain("운영자도 글쓴이를 알 수 없습니다")
    expect(empty.text()).toContain("공지는 익명이 아니라")
    await empty.get("button").trigger("click")
    empty.findComponent(VConfirmDialog).vm.$emit("confirm")
    await vi.waitFor(() => expect(empty.emitted("enabled")).toBeTruthy())
  })
})
