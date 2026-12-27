import type { AdminSkinType } from "~/types/admin"

type SkinEntry = { key: string; name: string; type: AdminSkinType }
export type SkinSet = { prefix: string; label: string; members: Partial<Record<AdminSkinType, string>>; types: AdminSkinType[] }

const order: AdminSkinType[] = ["layout", "home", "board", "profile", "login", "privacy", "error", "admin"]

// 레이아웃 스킨마다 한 계열로 보고, 이름 앞부분이 같은 스킨을 종류별로 하나씩 모은다(nubo-bbs-layout → nubo-bbs-home, nubo-bbs-login …).
export const skinSetsOf = (installed: SkinEntry[]): SkinSet[] =>
  installed
    .filter((skin) => skin.type === "layout" && skin.key.endsWith("-layout"))
    .map((layout) => {
      const prefix = layout.key.slice(0, -"layout".length)
      const members: SkinSet["members"] = {}
      for (const type of order) {
        if (installed.some((skin) => skin.type === type && skin.key === `${prefix}${type}`)) members[type] = `${prefix}${type}`
      }
      return { prefix, label: `${layout.name} (${prefix}*)`, members, types: order.filter((type) => members[type]) }
    })
    .filter((set) => set.types.length > 1)

// 지금 설정에서 바꿔야 할 것만 고른다. 이미 같은 계열의 다른 스킨(예: 소개 홈)을 쓰는 자리는 그대로 둔다.
export const skinSetChanges = (set: SkinSet | undefined, current: Record<AdminSkinType, string>) =>
  set
    ? set.types
        .filter((type) => !current[type]?.startsWith(set.prefix))
        .map((type) => ({ type, key: set.members[type]! }))
    : []
