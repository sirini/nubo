import { mountSuspended, registerEndpoint } from "@nuxt/test-utils/runtime"
import { flushPromises } from "@vue/test-utils"
import { readBody } from "h3"
import { beforeEach, describe, expect, it, vi } from "vitest"
import BoardRefused from "../../app/components/board/BoardRefused.vue"
import BoardGate from "../../app/skins/nubo-minimal-admin/components/BoardGate.vue"
import MemberGroups from "../../app/skins/nubo-minimal-admin/components/MemberGroups.vue"
import UserGroups from "../../app/skins/nubo-minimal-admin/components/UserGroups.vue"

const ok = (result: unknown) => ({ success: true, error: "", code: 0, result })
const sent: { path: string; body: unknown }[] = []
const accept = (path: string, reply: (body: Record<string, never>) => unknown) =>
  registerEndpoint(`/api${path}`, {
    method: "PUT",
    handler: async (event) => {
      const body = await readBody(event)
      sent.push({ path, body })
      return ok(reply(body))
    },
  })
const groups = [{ uid: 1, name: "정회원 &amp; 벗", memo: "", created: 1, members: 2, boards: ["모임방"] }, { uid: 2, name: "운영진", memo: "", created: 1, members: 0, boards: [] }]
registerEndpoint("/api/admin/member-group/list", () => ok(groups))
registerEndpoint("/api/admin/member-group/user", { method: "GET", handler: () => ok([1]) })
registerEndpoint("/api/admin/member-group/users", { method: "GET", handler: () => ok({ items: [{ uid: 9, name: "벗", profile: "", id: "friend@example.test", level: 1, added: 1 }], total: 1 }) })
registerEndpoint("/api/admin/user/list", () => ok({ item: [{ uid: 12, name: "새 벗", profile: "", id: "new@example.test", level: 1, point: 0, signup: 1 }], total: 1 }))
registerEndpoint("/api/admin/board/gate", { method: "GET", handler: () => ok({ boardUid: 3, scope: 0, groups: [] }) })
accept("/admin/member-group/user", (body) => body.groups)
accept("/admin/member-group/users", () => null)
accept("/admin/member-group/save", () => groups)
accept("/admin/board/gate", (body) => body)

describe("member groups", () => {
  beforeEach(() => void (sent.length = 0))

  it("opens a board to the chosen groups only", async () => {
    const gate = await mountSuspended(BoardGate, { props: { boardUid: 3 } })
    await vi.waitFor(() => expect(gate.get("button:last-of-type").attributes("disabled")).toBeUndefined())
    await gate.get("input[value='1']").setValue()
    expect(gate.text()).toContain("정회원 & 벗")
    expect(gate.text()).toContain("이미지의 주소를 아는 사람")
    const save = gate.findAll("button").find((button) => button.text() === "여는 범위 저장")!
    // 그룹을 고르지 않으면 아무도 못 들어오는 게시판이 되므로 저장할 수 없다.
    expect(save.attributes("disabled")).toBeDefined()
    await gate.findAll("[role=checkbox]")[1]!.trigger("click")
    await save.trigger("click")
    await vi.waitFor(() => expect(sent).toEqual([{ path: "/admin/board/gate", body: { boardUid: 3, scope: 1, groups: [2] } }]))
  })

  it("changes the groups of one member", async () => {
    const card = await mountSuspended(UserGroups, { props: { userUid: 9 } })
    await vi.waitFor(() => expect(card.findAll("[role=checkbox]")[0]!.attributes("aria-checked")).toBe("true"))
    await card.findAll("[role=checkbox]")[1]!.trigger("click")
    await card.get("button:not([role])").trigger("click")
    await vi.waitFor(() => expect(sent).toEqual([{ path: "/admin/member-group/user", body: { userUid: 9, groups: [1, 2] } }]))
  })

  it("finds a member and puts them into a group", async () => {
    const list = await mountSuspended(MemberGroups)
    await vi.waitFor(() => expect(list.text()).toContain("쓰는 게시판: 모임방"))
    const press = async (text: string) => list.findAll("button").find((button) => button.text() === text)!.trigger("click")
    await press("회원")
    await vi.waitFor(() => expect(list.text()).toContain("friend@example.test"))
    await list.get("#memberGroupFind").setValue("새 벗")
    await list.findAll("form")[0]!.trigger("submit")
    await vi.waitFor(() => expect(list.text()).toContain("new@example.test"))
    await press("넣기")
    await vi.waitFor(() => expect(sent).toEqual([{ path: "/admin/member-group/users", body: { groupUid: 1, users: [12], on: true } }]))
    await flushPromises()
    await vi.waitFor(() => expect(list.text()).not.toContain("new@example.test"))
  })
})

describe("a board that cannot be opened", () => {
  const refuse = (error: string) => ({ success: false, error, code: 1, result: null })
  registerEndpoint("/api/board/list", () => refuse("this board is open to member groups only"))

  it("keeps the reason and clears the last board", async () => {
    const board = useBoardStore()
    board.list = { ...board.list, totalPostCount: 7 } as typeof board.list
    await board.getInitList("staff")
    expect(board.listError).toBe("이 게시판은 정해진 회원 그룹만 쓸 수 있습니다.")
    expect(board.list.posts).toEqual([])
  })

  it("offers a way to log in", async () => {
    useAuthStore().user.uid = 0
    const notice = await mountSuspended(BoardRefused, { props: { message: "그룹만 쓸 수 있습니다.", listUrl: "/board/staff" } })
    expect(notice.text()).toContain("그룹만 쓸 수 있습니다.")
    expect(notice.findAll("a").map((link) => link.attributes("href")?.split("?")[0])).toEqual(["/auth/login", "/board/staff"])
  })
})
