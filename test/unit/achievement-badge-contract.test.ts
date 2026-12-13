import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8")

describe("achievement badge contract", () => {
  it("keeps achievements distinct from current admin status", () => {
    const types = read("app/types/user.ts")

    expect(types).toContain("export type UserBadge")
    expect(types).toContain("badges: UserBadge[]")
    expect(types).toContain("admin: boolean")
  })

  it("uses the server description for an accessible inline tooltip", () => {
    const inline = read("app/components/user/UserInlineBadges.vue")

    expect(inline).toContain(':content="badge.description"')
    expect(inline).toContain(':aria-label="`${badge.name}: ${badge.description}`"')
    expect(inline).toContain('tabindex="0"')
  })

  it("renders all profile achievements and only API-provided inline badges", () => {
    const shelf = read("app/components/user/UserAchievementShelf.vue")
    const inline = read("app/components/user/UserInlineBadges.vue")

    expect(shelf).toContain('v-for="badge in badges"')
    expect(inline).toContain('v-for="badge in badges"')
    expect(inline).not.toContain("sensta-app")
  })

  it("lets administrators create permanent achievements and grant them from a user profile", () => {
    const api = read("app/composables/useAdmin.ts")
    const badgeAdmin = read("app/skins/nubo-minimal-admin/Badge.vue")
    const userManager = read("app/skins/nubo-minimal-admin/components/UserBadgeManager.vue")

    expect(api).toContain('"/admin/badge/definition"')
    expect(api).toContain('"/admin/badge/grant"')
    expect(read("server/api/admin/badge/grant.post.ts")).toContain("/admin/badge/grant")
    expect(badgeAdmin).toContain("단계형 활동 수치나 현재 상태가 아닌, 영구적인 업적만")
    expect(userManager).toContain("선택한 업적 수여")
    expect(userManager).not.toContain("revoke")
  })

  it("shows each newly acquired achievement once and supports reduced motion", () => {
    const inbox = read("app/composables/useAchievementInbox.ts")
    const celebration = read("app/components/user/UserAchievementCelebration.client.vue")
    const layout = read("app/layouts/default.vue")

    expect(inbox).toContain('method: "GET"')
    expect(inbox).toContain('method: "PATCH"')
    expect(layout).toContain("<UserAchievementCelebration />")
    expect(celebration).toContain("새로운 업적")
    expect(celebration).toContain("prefers-reduced-motion: reduce")
  })

  it("shows API-selected inline achievements beside minimal-gallery comment writers", () => {
    const comments = read(
      "app/skins/nubo-minimal-gallery/components/MinimalGalleryComments.vue",
    )
    const node = read("app/components/comment/CommentNode.vue")

    expect(comments).toContain("<CommentNode")
    expect(node).toContain(':badges="comment.writer.badges"')
    expect(node).not.toContain("sensta-app")
  })
})
