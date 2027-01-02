import { mockNuxtImport, mountSuspended, registerEndpoint } from "@nuxt/test-utils/runtime"
import { flushPromises } from "@vue/test-utils"
import { beforeEach, describe, expect, it, vi } from "vitest"
import CommentForm from "../../app/components/comment/CommentForm.vue"
import loginReturn from "../../app/middleware/login-return.global"
import { nuboEditorKey, type NuboEditorContext } from "../../app/providers/contexts/editor"
import { nuboViewKey, type NuboViewContext } from "../../app/providers/contexts/view"
import { BOARD_VIEW_RESULT, type BoardViewResult } from "../../app/types/board"
import { COMMENT_RESULT } from "../../app/types/comment"
import { commentHtml, readPendingComment, savePendingComment } from "../../app/utils/pendingComment"

const { navigateToMock } = vi.hoisted(() => ({ navigateToMock: vi.fn((to: unknown) => to) }))
mockNuxtImport("navigateTo", () => navigateToMock)
let providers: string[] = []
registerEndpoint("/api/auth/signup/status", () => ({
  success: true, error: "", code: 0,
  result: { mode: "verified_email", mailConfigured: true, oauthRegistrationAllowed: true, oauthProviders: providers },
}))

const mount = async (options: { loggedIn?: boolean; level?: number; reply?: number } = {}) => {
  const view = structuredClone(BOARD_VIEW_RESULT) as BoardViewResult
  view.post.uid = 12
  view.config.level.comment = options.level ?? 1
  const content = ref("")
  const target = ref({ reply: options.reply ?? 0, remove: 0, modify: 0 })
  const write = vi.fn(async () => true)
  const wrapper = await mountSuspended(CommentForm, {
    global: {
      stubs: { NuboTiptapEditor: true, StickerPicker: true },
      provide: {
        [nuboEditorKey as symbol]: { content } as unknown as NuboEditorContext,
        [nuboViewKey as symbol]: {
          view: computed(() => view), config: computed(() => view.config), isLoggedIn: computed(() => options.loggedIn ?? false),
          commentTarget: target, commentSecret: ref(false),
          comments: computed(() => [{ ...structuredClone(COMMENT_RESULT), uid: 5, content: "<p>원래 댓글</p>" }]),
          findComment: async (uid: number) => uid === 5,
          setReplyComment: (uid: number, html: string) => {
            target.value.reply = uid
            content.value = `<blockquote>${html}</blockquote><p>&nbsp;</p>`
          },
          writeNewComment: write, writeReplyComment: write,
        } as unknown as NuboViewContext,
      },
    },
  })
  await flushPromises()
  return { wrapper, content, target, write }
}

describe("a comment written before signing in", () => {
  beforeEach(() => {
    localStorage.clear()
    clearNuxtState("signup-status")
    providers = ["google", "kakao"]
  })

  it("is kept and continues with a sign-in that comes back here", async () => {
    const { wrapper } = await mount({ reply: 5 })
    const button = () => wrapper.findAll("button").find((item) => /댓글 남기기|답글 남기기/.test(item.text()))
    await wrapper.get("textarea").setValue("짧은 글")
    expect(button()?.attributes("disabled")).toBeDefined()
    await wrapper.get("textarea").setValue("로그인하기 전에 쓴 댓글입니다")
    await button()?.trigger("click")
    await vi.waitFor(() => expect(wrapper.findAll("a[href*='/request']")).toHaveLength(2))
    expect(wrapper.html()).not.toContain("auth/naver/request")
    expect(readPendingComment(12)).toMatchObject({ reply: 5, text: "로그인하기 전에 쓴 댓글입니다" })

    await wrapper.get("textarea").setValue("로그인하기 전에 고쳐 쓴 댓글입니다")
    expect(readPendingComment(12)?.text).toContain("고쳐 쓴")
  })

  it("waits for the member after signing in and is not posted by itself", async () => {
    savePendingComment({ postUid: 12, reply: 0, text: "첫 줄 <b>\n\n셋째 줄" })
    const { wrapper, content, write } = await mount({ loggedIn: true })
    expect(content.value).toBe("<p>첫 줄 &lt;b&gt;</p><p>&nbsp;</p><p>셋째 줄</p>")
    expect(wrapper.get('[role="status"]').text()).toContain("쓰던 댓글을 가져왔습니다")
    expect(write).not.toHaveBeenCalled()
    expect(readPendingComment(12)).toBeNull()
  })

  it("is still an answer to the same comment", async () => {
    savePendingComment({ postUid: 12, reply: 5, text: "답글입니다" })
    const { content, target } = await mount({ loggedIn: true })
    expect(target.value.reply).toBe(5)
    expect(content.value).toBe("<blockquote><p>원래 댓글</p></blockquote><p>답글입니다</p>")
  })

  it("does not ask for a comment a new member could not post", async () => {
    const { wrapper } = await mount({ level: 3 })
    expect(wrapper.find("textarea").exists()).toBe(false)
    expect(wrapper.find('a[href="/auth/login"]').exists()).toBe(true)
  })

  it("stays with its post and is forgotten after an hour", () => {
    savePendingComment({ postUid: 12, reply: 0, text: "글" }, 1_000)
    expect(readPendingComment(13, 2_000)).toBeNull()
    expect(readPendingComment(12, 2_000)?.text).toBe("글")
    expect(readPendingComment(12, 1_000 + 61 * 60 * 1000)).toBeNull()
    expect(localStorage.length).toBe(0)
    expect(commentHtml("<img src=x onerror=alert(1)>")).not.toContain("<img")
  })
})

describe("sign-in links remember where they were", () => {
  type Route = Parameters<typeof loginReturn>[0]
  const at = (fullPath: string) => {
    const url = new URL(fullPath, "http://a")
    return { path: url.pathname, fullPath, query: Object.fromEntries(url.searchParams), hash: url.hash } as unknown as Route
  }
  const go = (to: string, from: string) => (loginReturn(at(to), at(from)) as { query: Record<string, string> } | undefined)?.query.redirect

  it("adds the current screen and carries it through the sign-up screen", () => {
    expect(go("/auth/login", "/board/free/12?page=2")).toBe("/board/free/12?page=2")
    expect(go("/auth/join", "/auth/login?redirect=/board/free/12")).toBe("/board/free/12")
    expect(go("/auth/login", "/auth/logout")).toBeUndefined()
    expect(go("/auth/login", "/")).toBeUndefined()
    expect(go("/auth/login?redirect=/admin", "/board/free/12")).toBeUndefined()
    expect(go("/auth/login", "/auth/login")).toBeUndefined()
  })
})
