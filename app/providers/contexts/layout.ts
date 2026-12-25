import type { HomeSidebarGroupResult, NotificationItem } from "~/types/home"
import type { UserMyResult } from "~/types/user"

// 게시판이 아닌 화면으로 가는 메뉴
export type LayoutLink = { key: string; label: string; to: string }

// [레이아웃] 화면에서 필요한 변수 & 함수들 정의
export interface NuboLayoutContext {
  isAdmin: ComputedRef<boolean>
  isLoggedIn: ComputedRef<boolean>
  user: ComputedRef<UserMyResult>
  menus: ComputedRef<HomeSidebarGroupResult[]>
  // 사이트가 쓰는 기능만 담긴다. 주 메뉴(siteLinks)와 회원 메뉴(accountLinks)에 그대로 나열하면 된다.
  siteLinks: ComputedRef<LayoutLink[]>
  accountLinks: ComputedRef<LayoutLink[]>
  searchOptions: ComputedRef<{ label: string; value: number }[]>
  searchOption: WritableComputedRef<number>
  searchKeyword: WritableComputedRef<string>
  notifications: ComputedRef<NotificationItem[]>
  search: (event: Event) => void
  moveTop: () => void
  loadNotifications: (limit: number) => Promise<void>
  openNotification: (notification: NotificationItem) => Promise<void>
  readAllNotifications: () => Promise<boolean>
}

export const nuboLayoutKey: InjectionKey<NuboLayoutContext> = Symbol("nuboLayoutContext")

// [레이아웃] 화면에 필요한 변수 & 함수들 가져오기
export const useNuboLayoutContext = () => {
  const context = inject(nuboLayoutKey)
  if (!context) {
    throw new Error("useNuboLayoutContext must be used within a proper provider")
  }
  return context
}
