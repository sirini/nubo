import { mountSuspended, registerEndpoint } from "@nuxt/test-utils/runtime"
import { readBody } from "h3"
import { beforeEach, describe, expect, it, vi } from "vitest"
import BoardManager from "../../app/components/board/manage/BoardManager.vue"
import PostFields from "../../app/components/board/view/PostFields.vue"
import PostPoll from "../../app/components/board/view/PostPoll.vue"
import ScrapButton from "../../app/components/board/view/ScrapButton.vue"
import PostExtrasEditor from "../../app/components/editor/PostExtrasEditor.vue"
import UserNotiCard from "../../app/components/user/UserNotiCard.vue"
import UserScrapCard from "../../app/components/user/UserScrapCard.vue"
import UserSessionCard from "../../app/components/user/UserSessionCard.vue"
import { nuboViewKey, type NuboViewContext } from "../../app/providers/contexts/view"
import BoardCategoryEditor from "../../app/skins/nubo-minimal-admin/components/BoardCategoryEditor.vue"
import BoardExtraFields from "../../app/skins/nubo-minimal-admin/components/BoardExtraFields.vue"
import { BOARD_CONFIG, BOARD_LIST_ITEM, type BoardViewResult } from "../../app/types/board"
import { categoryEditOf, categoryRow, type CategoryRow } from "../../app/types/category"
import { emptyPoll, pollParamOf, type Poll } from "../../app/types/extra"

const ok = (result: unknown) => ({ success: true, error: "", code: 0, result })
const sent: { path: string; body: unknown }[] = []
const accept = (path: string, method: "PUT" | "POST" | "DELETE", reply: (body: Record<string, never>) => unknown = () => null) =>
  registerEndpoint(`/api${path}`, {
    method,
    handler: async (event) => {
      const body = method === "DELETE" ? Object.fromEntries(new URL(event.path, "http://a").searchParams) : await readBody(event)
      sent.push({ path, body })
      return ok(reply(body))
    },
  })
const poll: Poll = { question: "점심 &amp; 저녁", max: 1, ends: 0, closed: false, voters: 3, mine: [], choices: [{ uid: 1, label: "국수", votes: 2 }, { uid: 2, label: "밥", votes: 1 }] }
accept("/board/poll/vote", "PUT", () => ({ ...poll, voters: 4, mine: [2], choices: [poll.choices[0], { uid: 2, label: "밥", votes: 2 }] }))
accept("/board/scrap", "PUT")
accept("/board/manage", "POST", (body) => ({ done: body.postUids, failed: 0 }))
accept("/home/noti/setting", "PUT")
accept("/admin/board/fields", "PUT", (body) => body.fields)
accept("/auth/user/session", "DELETE")
registerEndpoint("/api/board/scrap", { method: "GET", handler: () => ok({ folders: [{ uid: 4, name: "여행", count: 1 }], total: 1, hasNext: false, items: [{ postUid: 7, boardId: "talk", boardName: "이야기", title: "다시 볼 글", writer: "글쓴이", cover: "", folderUid: 4, created: 1, submitted: 1 }] }) })
registerEndpoint("/api/editor/config", () => ok({ config: { ...BOARD_CONFIG, uid: 3, id: "talk", useCategory: true }, isAdmin: false, categories: [{ uid: 7, name: "이야기" }, { uid: 8, name: "소식" }], fields: [] }))
registerEndpoint("/api/board/move/list", () => ok([{ uid: 9, name: "보관함" }]))
registerEndpoint("/api/board/trash", () => ok({ items: [{ postUid: 8, title: "지운 글", writer: "글쓴이", remover: "운영자", reason: "광고", removed: 1, expires: 2 }], total: 1, hasNext: false }))
registerEndpoint("/api/home/noti/setting", { method: "GET", handler: () => ok({ muted: [0, 1] }) })
registerEndpoint("/api/admin/board/fields", { method: "GET", handler: () => ok([{ uid: 3, name: "지역", kind: "select", options: ["서울", "부산 &amp; 경남"], hint: "", required: true }]) })
registerEndpoint("/api/auth/user/sessions", () => ok([{ id: "a", device: "Chrome · Windows", created: 1, used: 2, current: true }, { id: "b", device: "Safari · iPhone", created: 1, used: 1, current: false }]))

const viewOf = (over: Partial<BoardViewResult>) => ({
  global: { provide: { [nuboViewKey as symbol]: { view: computed(() => ({ post: { uid: 7 }, ...over })) } as unknown as NuboViewContext } },
})
const press = (root: ParentNode, text: string) => [...root.querySelectorAll<HTMLElement>("button")].find((button) => button.textContent?.includes(text))!.click()

describe("post tools", () => {
  beforeEach(() => {
    sent.length = 0
    useAuthStore().user.uid = 5
  })

  it("votes once and shows the result", async () => {
    const card = await mountSuspended(PostPoll, viewOf({ poll }))
    expect(card.text()).toContain("점심 & 저녁")
    expect(card.text()).not.toContain("67%")
    expect(card.get("button[type=submit]").attributes("disabled")).toBeDefined()
    await card.findAll("input")[0]!.trigger("change")
    await card.findAll("input")[1]!.trigger("change")
    await card.get("form").trigger("submit")
    await vi.waitFor(() => expect(card.text()).toContain("내 선택"))
    expect(sent).toEqual([{ path: "/board/poll/vote", body: { postUid: 7, choices: [2] } }])
    expect(card.text()).toContain("4명 참여")
    expect(card.text()).toContain("50%")
  })

  it("shows only the result of a closed poll and asks guests to sign in", async () => {
    const closed = await mountSuspended(PostPoll, viewOf({ poll: { ...poll, closed: true } }))
    expect(closed.text()).toContain("67%")
    expect(closed.find("input").exists()).toBe(false)
    useAuthStore().user.uid = 0
    const guest = await mountSuspended(PostPoll, viewOf({ poll }))
    expect(guest.get("a").attributes("href")).toBe("/auth/login")
    expect((await mountSuspended(PostPoll, viewOf({}))).find("section").exists()).toBe(false)
  })

  it("lists field values without opening unsafe links", async () => {
    const list = await mountSuspended(PostFields, viewOf({ fields: [
      { uid: 1, name: "누리집", kind: "url", value: "https://example.com/?a=1&amp;b=2" },
      { uid: 2, name: "위험", kind: "url", value: "javascript:alert(1)" },
      { uid: 3, name: "종류", kind: "checkbox", value: "가\n다" },
    ] }))
    expect(list.findAll("a").map((link) => link.attributes("href"))).toEqual(["https://example.com/?a=1&b=2"])
    expect(list.text()).toContain("가, 다")
  })

  it("saves and removes a scrap", async () => {
    const button = await mountSuspended(ScrapButton, viewOf({ scrapped: true }))
    expect(button.text()).toContain("스크랩함")
    await button.get("button").trigger("click")
    await vi.waitFor(() => expect(button.get("button").attributes("aria-pressed")).toBe("false"))
    expect(sent).toEqual([{ path: "/board/scrap", body: { postUid: 7, on: false, folderUid: 0 } }])
  })

  it("moves a scrap between folders from the profile", async () => {
    const card = await mountSuspended(UserScrapCard)
    await vi.waitFor(() => expect(card.text()).toContain("다시 볼 글"))
    await card.get("select").setValue("0")
    await vi.waitFor(() => expect(sent).toEqual([{ path: "/board/scrap", body: { postUid: 7, on: true, folderUid: 0 } }]))
  })

  it("turns a kind of notification back on", async () => {
    const card = await mountSuspended(UserNotiCard)
    await vi.waitFor(() => expect(card.findAll("[role=switch]")).toHaveLength(8))
    const [like, comment] = card.findAll("[role=switch]")
    expect(like!.attributes("aria-checked")).toBe("false")
    await comment!.trigger("click")
    await vi.waitFor(() => expect(sent.at(-1)?.body).toEqual({ muted: [0, 1, 2, 3] }))
    await like!.trigger("click")
    await vi.waitFor(() => expect(sent.at(-1)?.body).toEqual({ muted: [2, 3] }))
  })

  it("signs out another device but not this one", async () => {
    const card = await mountSuspended(UserSessionCard)
    await vi.waitFor(() => expect(card.text()).toContain("Safari · iPhone"))
    expect(card.findAll("button")).toHaveLength(1)
    await card.get("button").trigger("click")
    await vi.waitFor(() => expect(card.text()).not.toContain("Safari · iPhone"))
    expect(sent).toEqual([{ path: "/auth/user/session", body: { id: "b" } }])
  })

  it("moves posts to the trash and restores them for managers", async () => {
    const board = useBoardStore()
    board.list = { ...board.list, config: { ...BOARD_CONFIG, uid: 3 }, posts: [{ ...BOARD_LIST_ITEM, uid: 11, title: "광고 글" }, { ...BOARD_LIST_ITEM, uid: 12, title: "보통 글" }], isAdmin: true }
    vi.spyOn(board, "getInitList").mockResolvedValue(undefined)
    const manager = await mountSuspended(BoardManager, { attachTo: document.body })
    await manager.get("button").trigger("click")
    const sheet = await vi.waitFor(() => {
      const found = document.querySelector<HTMLElement>("[role=dialog]")
      expect(found?.textContent).toContain("광고 글")
      return found!
    })
    sheet.querySelectorAll<HTMLInputElement>("li input")[0]!.click()
    await nextTick()
    press(sheet, "휴지통에 넣기")
    await vi.waitFor(() => expect(sent.at(-1)?.body).toMatchObject({ boardUid: 3, postUids: [11], action: "trash" }))
    const tab = [...sheet.querySelectorAll<HTMLElement>("[role=tab]")].find((item) => item.textContent === "휴지통")!
    tab.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0 }))
    await vi.waitFor(() => expect(sheet.querySelector("li")?.textContent).toContain("운영자"))
    sheet.querySelectorAll<HTMLInputElement>("li input")[0]!.click()
    await nextTick()
    press(sheet, "되살리기")
    await vi.waitFor(() => expect(sent.at(-1)?.body).toMatchObject({ postUids: [8], action: "restore" }))
    manager.unmount()
  })

  it("writes field values and a poll with the post", async () => {
    const editor = useEditorStore()
    editor.resetForm()
    editor.fields = [{ uid: 3, name: "지역", kind: "select", options: ["서울", "부산 &amp; 경남"], hint: "", required: true }, { uid: 4, name: "종류", kind: "checkbox", options: ["가", "나"], hint: "", required: false }]
    const form = await mountSuspended(PostExtrasEditor)
    await form.get("select").setValue("부산 & 경남")
    await form.findAll("input[type=checkbox]")[1]!.trigger("change")
    await form.findAll("input[type=checkbox]")[0]!.trigger("change")
    expect(editor.fieldValues).toEqual({ 3: "부산 & 경남", 4: "가\n나" })
    await form.findAll("button").find((button) => button.text().includes("투표 붙이기"))!.trigger("click")
    // 질문 하나와 보기 둘
    expect(form.findAll("[maxlength='150']")).toHaveLength(3)
    expect(pollParamOf(emptyPoll())).toBeNull()
    expect(pollParamOf({ question: "질문", choices: ["가", " 가 "], max: 1, ends: 0 })).toBeNull()
    expect(pollParamOf({ question: " 질문 ", choices: ["가", "", "나"], max: 9, ends: 0 })).toEqual({ question: "질문", choices: ["가", "나"], max: 2, ends: 0 })
    editor.resetForm()
    editor.fields = []
  })

  it("starts with the first category of the board and never keeps one from another board", async () => {
    const editor = useEditorStore()
    await editor.loadBoardConfig("talk")
    expect(editor.categoryUid).toBe(7)
    for (const [saved, shown] of [[8, 8], [1, 7], [0, 7]] as const) {
      editor.draftPost = { boardId: "talk", title: "임시 글", content: "<p>본문</p>", categoryUid: saved }
      editor.loadDraft()
      expect(editor.categoryUid).toBe(shown)
    }
    editor.draftPost = null
    editor.resetForm()
    editor.categories = []
  })

  it("explains server failures in the language of the screen", () => {
    const { t } = useI18n()
    expect(apiErrorText("the request could not be completed", t)).toBe("서버에서 문제가 생겨 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.")
    expect(apiErrorText("this board has no category", t)).toContain("분류가 없어")
  })

  it("lets an administrator define fields", async () => {
    const section = await mountSuspended(BoardExtraFields, { props: { boardUid: 3 } })
    await vi.waitFor(() => expect((section.get("textarea").element as HTMLTextAreaElement).value).toBe("서울\n부산 & 경남"))
    press(section.element as HTMLElement, "항목 저장")
    await vi.waitFor(() => expect(sent.at(-1)?.body).toMatchObject({ boardUid: 3, fields: [{ uid: 3, options: ["서울", "부산 & 경남"] }] }))
  })

  it("lets an administrator rename, order and remove categories", async () => {
    const rows = ref<CategoryRow[]>([categoryRow("질문", 1, 12), categoryRow("소식", 2, 3), categoryRow("잡담", 3)])
    const editor = await mountSuspended(BoardCategoryEditor, { props: { modelValue: rows.value } })
    const click = (label: string) => editor.get(`[aria-label="${label}"]`).trigger("click")
    await editor.get('[aria-label="분류 1 이름"]').setValue("Q&A")
    await click("Q&A 아래로")
    await click("Q&A 지우기")
    expect(editor.text()).toContain("글 12개를 옮길 분류")
    await editor.get("select").setValue(String(rows.value.find((row) => row.uid === 3)?.key))
    expect(categoryEditOf(rows.value)).toEqual({ items: [{ uid: 2, name: "소식" }, { uid: 3, name: "잡담" }], removed: [{ uid: 1, to: 1 }] })
    press(editor.element as HTMLElement, "되돌리기")
    await vi.waitFor(() => expect(categoryEditOf(rows.value).items.map((item) => item.name)).toEqual(["소식", "Q&A", "잡담"]))
    await editor.get('[aria-label="분류 1 이름"]').trigger("keydown", { key: "Enter" })
    expect(rows.value).toHaveLength(4)
  })
})
