import { describe, expect, it } from "vitest"
import type { AdminSkinType } from "~/types/admin"
import { skinSetChanges, skinSetsOf } from "~/utils/skinSet"

const skin = (key: string, type: AdminSkinType) => ({ key, name: key, type })
const installed = [
  skin("nubo-minimal-layout", "layout"),
  skin("nubo-minimal-home", "home"),
  skin("nubo-minimal-login", "login"),
  skin("nubo-bbs-layout", "layout"),
  skin("nubo-bbs-home", "home"),
  skin("nubo-bbs-hub-home", "home"),
  skin("nubo-bbs-board", "board"),
  skin("nubo-bbs-login", "login"),
  skin("solo-layout", "layout"),
]
const current = {
  layout: "nubo-minimal-layout", home: "nubo-bbs-hub-home", admin: "nubo-minimal-admin", login: "nubo-minimal-login",
  profile: "nubo-minimal-profile", privacy: "nubo-minimal-privacy", error: "nubo-minimal-error", board: "nubo-minimal-board",
}

describe("skin sets", () => {
  it("groups skins that share the layout's prefix and skips layouts that stand alone", () => {
    const sets = skinSetsOf(installed)
    expect(sets.map((set) => set.prefix)).toEqual(["nubo-minimal-", "nubo-bbs-"])
    expect(sets[1]?.members).toEqual({ layout: "nubo-bbs-layout", home: "nubo-bbs-home", board: "nubo-bbs-board", login: "nubo-bbs-login" })
  })

  it("changes only the places that are not in the set yet", () => {
    const bbs = skinSetsOf(installed)[1]
    // 홈은 이미 같은 계열의 소개 홈이므로 건드리지 않는다.
    expect(skinSetChanges(bbs, current)).toEqual([
      { type: "layout", key: "nubo-bbs-layout" },
      { type: "board", key: "nubo-bbs-board" },
      { type: "login", key: "nubo-bbs-login" },
    ])
  })
})
