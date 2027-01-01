import {
  AwardIcon,
  FileTextIcon,
  LightbulbIcon,
  LayoutDashboardIcon,
  MailIcon,
  MessageCircleWarningIcon,
  PackageIcon,
  PanelsTopLeftIcon,
  PaletteIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  SmilePlusIcon,
  SparklesIcon,
  UsersIcon,
} from "lucide-vue-next"
import type { Component } from "vue"
import type { AdminMenu } from "~/types/admin"
import { adminMenuPaths } from "~/utils/adminRoutes"

export type AdminMenuItem = { label: string; value: AdminMenu; icon: Component; to: string; number: number }
export type AdminMenuGroup = { key: "overview" | "community" | "system"; title: string; items: AdminMenuItem[] }

// 관리 화면의 메뉴 구성. 관리 화면 스킨은 틀만 다르게 그리고 메뉴는 여기서 함께 받는다.
export const useAdminMenu = (current: MaybeRefOrGetter<AdminMenu>) => {
  const { t } = useI18n()
  const auth = useAuthStore()
  // 일부 메뉴만 맡은 회원에게는 맡은 것만 보인다.
  const allowed = (menu: AdminMenu) => auth.isAdmin || !!auth.adminMenus?.includes(menu)

  const groups = computed<AdminMenuGroup[]>(() => {
    const source: { key: AdminMenuGroup["key"]; title: string; items: [string, AdminMenu, Component][] }[] = [
      { key: "overview", title: t("admin.groupOverview"), items: [[t("admin.menuDashboard"), "Dashboard", LayoutDashboardIcon]] },
      {
        key: "community",
        title: t("admin.groupCommunity"),
        items: [
          [t("admin.menuBoard"), "Board", FileTextIcon],
          [t("admin.menuUser"), "User", UsersIcon],
          [t("admin.menuBadge"), "Badge", AwardIcon],
          [t("admin.menuReport"), "Report", MessageCircleWarningIcon],
          [t("adminItem.title"), "Item", PackageIcon],
          [t("adminSticker.title"), "Sticker", SmilePlusIcon],
          [t("adminSuggestion.title"), "Suggestion", LightbulbIcon],
          [t("admin.menuMail"), "Mail", MailIcon],
        ],
      },
      {
        key: "system",
        title: t("admin.groupSystem"),
        items: [
          [t("admin.menuSystem"), "System", SlidersHorizontalIcon],
          [t("admin.menuSite"), "Site", PanelsTopLeftIcon],
          [t("admin.menuAi"), "Ai", SparklesIcon],
          [t("admin.menuLogs"), "Logs", ShieldCheckIcon],
          [t("admin.menuSkin"), "Skin", PaletteIcon],
        ],
      },
    ]
    let number = 0
    return source.map((group) => ({
      key: group.key,
      title: group.title,
      items: group.items.filter(([, value]) => allowed(value)).map(([label, value, icon]) => ({ label, value, icon, to: adminMenuPaths[value], number: ++number })),
    })).filter((group) => group.items.length)
  })

  const items = computed(() => groups.value.flatMap((group) => group.items))
  const active = computed(() => items.value.find((item) => item.value === toValue(current)) ?? items.value[0]!)

  return { groups, items, active }
}
