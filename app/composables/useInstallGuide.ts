import type { MessageKey } from "~/locales"

// 설치 안내는 홈 스킨이 Install.vue를 함께 제공할 때만 열린다. 다른 사이트에는 메뉴도 주소도 생기지 않는다.
const modules = import.meta.glob("~/skins/*/Install.vue")
// 머리줄에서 설치 안내와 함께 묶어 보여 줄 곳. 스킨이 installLinks.ts로 정한다.
const linkModules = import.meta.glob<InstallLink[]>("~/skins/*/installLinks.ts", { eager: true, import: "default" })

export type InstallLink = { label: MessageKey; text: MessageKey; to: string }

export const useInstallGuide = () => {
  const { settings } = useSkins()
  const loader = computed(
    () => Object.entries(modules).find(([path]) => path.endsWith(`/${settings.value.home}/Install.vue`))?.[1],
  )
  const available = computed(() => Boolean(loader.value))
  const component = computed(() => (loader.value ? defineAsyncComponent(loader.value as () => Promise<Component>) : null))
  const links = computed(() => Object.entries(linkModules).find(([path]) => path.endsWith(`/${settings.value.home}/installLinks.ts`))?.[1] ?? [])
  return { available, component, links }
}
