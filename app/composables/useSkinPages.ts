import type { Component } from "vue"
import type { LayoutLink } from "~/providers/contexts/layout"
import { matchSkinPage } from "~/utils/skinPage"

type SkinMenuItem = { path: string; label: Record<string, string> }

// 홈 스킨이 pages/ 아래에 둔 화면. 고른 홈 스킨의 것만 열리므로 다른 사이트에는 주소도 메뉴도 생기지 않는다.
const modules = import.meta.glob("~/skins/*/pages/**/*.vue")
const manifests = import.meta.glob("~/skins/*/skin.json", { eager: true, import: "default" })

export const useSkinPages = () => {
  const { settings } = useSkins()
  const { locale } = useI18n()

  const files = computed(() => {
    const marker = `/skins/${settings.value.home}/pages/`
    return Object.fromEntries(
      Object.entries(modules)
        .filter(([path]) => path.includes(marker))
        .map(([path, loader]) => [path.slice(path.indexOf(marker) + marker.length, -".vue".length), loader]),
    )
  })

  const resolvePage = (path: string) => {
    const match = matchSkinPage(Object.keys(files.value), path)
    const loader = match && files.value[match.file]
    return loader ? { load: loader as () => Promise<{ default: Component }>, params: match.params } : null
  }

  const links = computed<LayoutLink[]>(() => {
    const manifest = Object.entries(manifests).find(([path]) => path.endsWith(`/${settings.value.home}/skin.json`))?.[1]
    const menu = (manifest as { menu?: SkinMenuItem[] } | undefined)?.menu || []
    return menu
      .filter((item) => resolvePage(item.path))
      .map((item) => ({
        key: `page:${item.path}`,
        label: item.label[locale.value] || Object.values(item.label)[0] || item.path,
        to: item.path,
      }))
  })

  return { links, resolvePage }
}
