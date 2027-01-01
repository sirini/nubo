import { mountSuspended, registerEndpoint } from "@nuxt/test-utils/runtime"
import { beforeEach, describe, expect, it, vi } from "vitest"
import PostRevisions from "../../app/components/board/view/PostRevisions.vue"
import { nuboViewKey, type NuboViewContext } from "../../app/providers/contexts/view"

const ok = (result: unknown) => ({ success: true, error: "", code: 0, result })
const row = { uid: 4, title: "처음 제목", content: "", editor: { uid: 5, name: "글쓴이" }, created: 1 }
const sent: string[] = []
registerEndpoint("/api/board/revisions", () => ok([row]))
registerEndpoint("/api/board/revision", { method: "GET", handler: () => ok({ ...row, content: '<p>처음 본문<img src="x" onerror="alert(1)"></p>' }) })
registerEndpoint("/api/board/revision", { method: "DELETE", handler: () => (sent.push("remove"), ok(null)) })
registerEndpoint("/api/board/revision/restore", { method: "POST", handler: () => (sent.push("restore"), ok(null)) })

const mount = (isWriter: boolean, modified = 2) =>
  mountSuspended(PostRevisions, {
    global: { provide: { [nuboViewKey as symbol]: { config: computed(() => ({ uid: 3 })), isAdmin: computed(() => false), isWriter: computed(() => isWriter), view: computed(() => ({ post: { uid: 7, modified } })) } as unknown as NuboViewContext } },
  })
const buttons = (text: string) => [...document.body.querySelectorAll<HTMLElement>("button")].filter((button) => button.textContent?.trim() === text)

describe("수정 기록 창", () => {
  beforeEach(() => {
    sent.length = 0
  })

  it("고친 글의 글쓴이와 관리자에게만 단추가 있다", async () => {
    expect((await mount(false)).find("button").exists()).toBe(false)
    expect((await mount(true, 0)).find("button").exists()).toBe(false)
  })

  // 확인 창은 닫힌 다음에 confirm을 보낸다. 예전에는 지우기를 눌러도 되돌리기가 실행됐다.
  it("지우기를 고르면 지우기만 한다", async () => {
    const card = await mount(true)
    await card.get("button").trigger("click")
    await vi.waitFor(() => expect(document.body.textContent).toContain("처음 제목"))
    document.body.querySelector<HTMLElement>("li button")!.click()
    await vi.waitFor(() => expect(document.body.textContent).toContain("처음 본문"))
    expect(document.body.innerHTML).not.toContain("onerror")
    buttons("이 기록 지우기")[0]!.click()
    await vi.waitFor(() => expect(buttons("이 기록 지우기")).toHaveLength(2))
    buttons("이 기록 지우기")[1]!.click()
    await vi.waitFor(() => expect(sent).toEqual(["remove"]))
    await new Promise((done) => setTimeout(done, 100))
    expect(sent).toEqual(["remove"])
    card.unmount()
  })
})
