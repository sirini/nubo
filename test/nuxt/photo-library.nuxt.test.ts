import { mockNuxtImport, mountSuspended } from "@nuxt/test-utils/runtime"
import { flushPromises } from "@vue/test-utils"
import { beforeEach, describe, expect, it, vi } from "vitest"
import PhotoLibrary from "~/components/editor/PhotoLibrary.vue"
import type { Photo } from "~/types/photo"

const { api } = vi.hoisted(() => ({ api: { reqGet: vi.fn(), reqPatch: vi.fn(), reqDelete: vi.fn(), reqPost: vi.fn(), reqPut: vi.fn() } }))
mockNuxtImport("useApi", () => () => api)

const photo = (uid: number, extra: Partial<Photo> = {}): Photo => ({
  uid, path: `/upload/images/${uid}-w2048.webp`, name: "", alt: "", width: 2048, height: 1365, created: 1, boardId: "blog", boardName: "블로그", ...extra,
})
const ok = (result: unknown) => ({ success: true, error: "", code: 0, result })

beforeEach(() => {
  vi.clearAllMocks()
  api.reqPatch.mockResolvedValue(ok(null))
  api.reqGet.mockImplementation(async (url: string) =>
    url === "/editor/photos"
      ? ok({ photos: [photo(3, { alt: "비 &amp; 바다" }), photo(2), photo(1)], total: 3, more: false })
      : ok({ posts: [{ uid: 9, title: "바다 글", boardId: "blog" }], drafts: 1 }),
  )
})

describe("내 사진", () => {
  it("고른 차례대로 대체 텍스트과 크기를 함께 넣는다", async () => {
    const view = await mountSuspended(PhotoLibrary)
    await flushPromises()
    const pictures = view.findAll("ul button")
    await pictures[2]!.trigger("click")
    await pictures[0]!.trigger("click")
    expect(pictures[0]!.attributes("aria-label")).toBe("비 & 바다")
    expect(pictures.map((item) => item.attributes("aria-pressed"))).toEqual(["true", "false", "true"])
    await view.findAll("button").find((item) => item.text().includes("2장"))!.trigger("click")
    expect(view.emitted("insert")![0]).toEqual([
      [
        { src: "/upload/images/1-w2048.webp", alt: "", pixels: { width: 2048, height: 1365 } },
        { src: "/upload/images/3-w2048.webp", alt: "비 & 바다", pixels: { width: 2048, height: 1365 } },
      ],
      false,
    ])
  })

  it("적던 대체 텍스트을 저장하고 그대로 넣는다", async () => {
    const view = await mountSuspended(PhotoLibrary)
    await flushPromises()
    await view.findAll("ul button")[1]!.trigger("click")
    await view.find("input[id$='-alt']").setValue(" 노을 ")
    await view.findAll("button").find((item) => item.text().includes("1장"))!.trigger("click")
    expect(api.reqPatch).toHaveBeenCalledWith("/editor/photo", { uid: 2, name: "", alt: "노을" })
    expect(view.emitted("insert")![0]![0]).toMatchObject([{ alt: "노을" }])
  })

  it("지우기 전에 이 사진을 쓴 글을 알린다", async () => {
    const view = await mountSuspended(PhotoLibrary, { attachTo: document.body })
    await flushPromises()
    await view.findAll("ul button")[0]!.trigger("click")
    await view.findAll("section button")[0]!.trigger("click")
    await flushPromises()
    await vi.waitFor(() => expect(document.body.textContent).toContain("바다 글"))
    expect(api.reqDelete).not.toHaveBeenCalled()
    view.unmount()
  })
})
