import { toast } from "vue-sonner"
import { BOARD, SEARCH, type Search } from "~/types/board"
import type { NotificationItem } from "~/types/home"
import { getNotificationTarget } from "~/utils/notification"
import type { NuboLayoutContext } from "./contexts/layout"

export const useLayoutProvider = (): NuboLayoutContext => {
  const router = useRouter()
  const auth = useAuthStore()
  const home = useHomeStore()
  const { t } = useI18n()
  const { hasItems } = useItemKinds()
  const { available: hasInstallGuide } = useInstallGuide()
  const { links: skinLinks } = useSkinPages()

  return {
    isAdmin: computed(() => auth.isAdmin),
    isLoggedIn: computed(() => auth.isLoggedIn),
    user: computed(() => auth.user),
    menus: computed(() => home.menus),
    siteLinks: computed(() => [
      ...skinLinks.value,
      ...(hasItems.value ? [{ key: "items", label: t("item.listTitle"), to: "/item" }] : []),
      ...(hasInstallGuide.value ? [{ key: "install", label: t("hub.navInstall"), to: "/install" }] : []),
    ]),
    accountLinks: computed(() => [
      { key: "new", label: t("feed.title"), to: "/new" },
      ...(home.menus.some((group) => group.boards.some((board) => board.type === BOARD.TRADE))
        ? [{ key: "trades", label: t("trade.myTrades"), to: "/trade" }]
        : []),
    ]),
    searchOptions: computed(() => [
      { label: t("search.optionTitle"), value: SEARCH.TITLE },
      { label: t("search.optionAll"), value: SEARCH.TITLE_CONTENT },
      { label: t("search.optionContent"), value: SEARCH.CONTENT },
      { label: t("search.optionWriter"), value: SEARCH.WRITER },
      { label: t("search.optionTag"), value: SEARCH.TAG },
      { label: t("search.optionImage"), value: SEARCH.IMAGEDESC },
    ]),
    searchOption: computed({ get: () => home.option, set: (val: Search) => (home.option = val) }),
    searchKeyword: computed({
      get: () => home.keyword,
      set: (val: string) => (home.keyword = val),
    }),
    notifications: computed(() => home.notifications),
    search: (event: Event) => {
      event.preventDefault()
      if (home.keyword.length < 2) {
        toast(t("search.minLengthToast"))
        return
      }
      router.push(`/search/${home.optionLabels[home.option]}/${encodeURIComponent(home.keyword)}`)
    },
    moveTop: () => {
      if (import.meta.client) {
        window.scrollTo({ top: 0, behavior: "smooth" })
      }
    },
    loadNotifications: async (limit: number) => {
      await home.loadNoti(limit)
    },
    openNotification: async (notification: NotificationItem) => {
      const markReadRequest = home.markNotiRead(notification.uid)
      const target = getNotificationTarget(notification)
      if (!target) {
        await markReadRequest
        toast(t("noti.targetMissing"))
        return
      }
      await Promise.all([markReadRequest, router.push(target)])
    },
    readAllNotifications: () => home.markAllNotiRead(),
  }
}
