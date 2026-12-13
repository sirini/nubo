import { describe, expect, it } from "vitest"
import { useNuxtApp } from "#imports"

describe("board write and edit route resolution (SSR refresh safe)", () => {
  it("resolves /board/:id/write to the dedicated write route instead of [postUid]", () => {
    const router = useNuxtApp().$router
    const resolved = router.resolve("/board/free/write")

    expect(resolved.name).toBe("board-id-write")
    expect(resolved.params.id).toBe("free")
  })

  it("resolves /board/:id/:editTargetUid/edit to the dedicated edit route", () => {
    const router = useNuxtApp().$router
    const resolved = router.resolve("/board/free/123/edit")

    expect(resolved.name).toBe("board-id-editTargetUid-edit")
    expect(resolved.params.id).toBe("free")
    expect(resolved.params.editTargetUid).toBe("123")
  })
})
