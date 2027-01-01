import { arrangeGroups, arrangeLinks, parseSiteMenu } from "~/utils/siteMenu"

/** 관리 화면에서 정한 순서와 이름을 입힌 메뉴 */
export const useSiteMenu = () => {
  const home = useHomeStore()
  const { t } = useI18n()
  const { values } = useSiteNotices()
  const { hasItems } = useItemKinds()
  const { available: hasInstallGuide } = useInstallGuide()
  const { links: skinLinks } = useSkinPages()

  const menu = computed(() => parseSiteMenu(values.value.siteMenu))
  // 사이트가 쓰는 기능만 담긴다.
  const builtInLinks = computed(() => [
    ...skinLinks.value,
    ...(hasItems.value ? [{ key: "items", label: t("item.listTitle"), to: "/item" }] : []),
    ...(hasInstallGuide.value ? [{ key: "install", label: t("hub.navInstall"), to: "/install" }] : []),
  ])

  return {
    menu,
    builtInLinks,
    menus: computed(() => arrangeGroups(home.menus, menu.value)),
    links: computed(() => arrangeLinks(builtInLinks.value, menu.value)),
  }
}
