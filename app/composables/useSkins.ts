import type { AdminSkinInfo, AdminSkinType } from "~/types/admin"
import type { Resp } from "~/types/common"
import type { Component } from "vue"
import { z } from "zod"

const defaults: Record<AdminSkinType, string> = {
  layout: "nubo-minimal-layout",
  home: "nubo-minimal-home",
  admin: "nubo-minimal-admin",
  login: "nubo-minimal-login",
  profile: "nubo-minimal-profile",
  privacy: "nubo-minimal-privacy",
  error: "nubo-minimal-error",
  board: "nubo-minimal-board",
}

const manifests = import.meta.glob("~/skins/*/skin.json", { eager: true, import: "default" })
const components = import.meta.glob("~/skins/*/*.vue")
const manifestSchema = z.object({
  key: z.string().regex(/^[a-z0-9_-]{3,80}$/),
  name: z.string().min(1),
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  author: z.string().min(1),
  website: z.string().url(),
  description: z.string().min(1),
  preview: z.string().min(1),
  screenshots: z.array(z.string().min(1)).max(9).optional(),
  features: z.array(z.string()),
  // 홈 스킨이 pages/에 둔 화면 가운데 메뉴에 보일 것
  menu: z.array(z.object({ path: z.string().regex(/^\/[\w/-]+$/), label: z.record(z.string(), z.string().min(1)) })).optional(),
  // 사이트맵에 넣을 홈 스킨 화면의 주소. 제목을 함께 적으면 /llms.txt에도 나온다.
  sitemap: z
    .array(z.union([z.string().regex(/^\/[\w/-]+$/), z.object({ path: z.string().regex(/^\/[\w/-]+$/), title: z.string().min(1), text: z.string().optional() })]))
    .optional(),
  min_nubo_version: z.string().regex(/^\d+\.\d+\.\d+$/),
})

const builtInBoardSkin = (entry: string) => {
  if (entry.startsWith("Blog")) return "nubo-minimal-blog"
  if (entry.startsWith("Gallery")) return "nubo-minimal-gallery"
  if (entry.startsWith("Trade")) return "nubo-minimal-trade"
  if (entry.startsWith("Deal")) return "nubo-minimal-deal"
  return "nubo-minimal-board"
}

export const resolveSkinComponentPath = (skinKey: string, entry: string, fallbackEntry = entry) => {
  const find = (key: string, filename: string) =>
    Object.keys(components).find((path) => path.endsWith(`/skins/${key}/${filename}.vue`))
  const builtIn = builtInBoardSkin(entry)

  // 1. 선택한 스킨의 종류별 엔트리를 가장 먼저 존중한다.
  // 2. 분리 전 기본 key(nubo-minimal-board)나 구형 nubo-basic-*/nubo-advance-* DB 값은 대응 미니멀 스킨으로 안전하게 호환한다.
  // 3. 사용자 스킨의 Default* fallback을 유지한 뒤 공식 미니멀 스킨을 최종 안전망으로 쓴다.
  return (
    find(skinKey, entry) ||
    (skinKey === "nubo-minimal-board" && builtIn !== skinKey ? find(builtIn, entry) : undefined) ||
    find(skinKey, fallbackEntry) ||
    find(builtIn, entry) ||
    find(builtIn, fallbackEntry) ||
    find("nubo-minimal-board", entry) ||
    find("nubo-minimal-board", fallbackEntry)
  )
}

export const resolveSkinComponent = (skinKey: string, entry: string, fallbackEntry = entry) => {
  const path = resolveSkinComponentPath(skinKey, entry, fallbackEntry)
  const loader = path ? components[path] : undefined
  return loader ? defineAsyncComponent(loader as () => Promise<{ default: Component }>) : null
}

const entryByType: Record<AdminSkinType, string[]> = {
  layout: ["Layout.vue"], home: ["Home.vue"], admin: ["Admin.vue"],
  login: ["Login.vue"], profile: ["Profile.vue"], privacy: ["Privacy.vue"],
  error: ["Error.vue"], board: ["DefaultList.vue", "BoardList.vue", "GalleryList.vue", "BlogList.vue", "TradeList.vue", "DealList.vue"],
}

const versionAtLeast = (current: string, minimum: string) => {
  const left = current.replace(/^v/, "").split(".").map(Number)
  const right = minimum.replace(/^v/, "").split(".").map(Number)
  for (let i = 0; i < 3; i++) {
    if ((left[i] || 0) !== (right[i] || 0)) return (left[i] || 0) > (right[i] || 0)
  }
  return true
}

const readRegistry = (currentVersion: string) => Object.entries(manifests).map(([path, value]) => {
  const directoryKey = path.split("/").slice(-2)[0] || ""
  const parsed = manifestSchema.safeParse(value)
  if (!parsed.success) return { path, issues: [`manifest 형식 오류: ${parsed.error.issues[0]?.message || "알 수 없는 오류"}`], skins: [] as AdminSkinInfo[] }
  const manifest = parsed.data
  const issues: string[] = []
  if (manifest.key !== directoryKey) issues.push(`key(${manifest.key})와 폴더명(${directoryKey})이 다릅니다`)
  if (!versionAtLeast(currentVersion, manifest.min_nubo_version)) issues.push(`NUBO ${manifest.min_nubo_version} 이상이 필요합니다`)
  const skins = (Object.keys(entryByType) as AdminSkinType[])
    .filter((type) => entryByType[type].some((entry) => Object.keys(components).some((componentPath) => componentPath.endsWith(`/skins/${directoryKey}/${entry}`))))
    .map((type) => ({ ...manifest, key: directoryKey, type }))
  if (!skins.length) issues.push("지원되는 Vue 엔트리 파일이 없습니다")
  return { path, issues, skins: issues.length ? [] : skins }
})

// 설치된 스킨은 실행 중에 바뀌지 않는다. 요청마다 모든 manifest를 다시 검사하지 않고 한 번만 읽는다.
let registry: { version: string; items: ReturnType<typeof readRegistry> } | undefined
const skinRegistry = (currentVersion: string) => {
  if (registry?.version !== currentVersion) registry = { version: currentVersion, items: readRegistry(currentVersion) }
  return registry.items
}

export const useSkins = () => {
  const config = useRuntimeConfig()
  const requestFetch = useSsrFetch()
  // 버전 누락은 호환성 문제를 숆기지 않도록 최소 버전으로 취급해 issues로 드러낸다.
  const currentVersion = String(config?.public?.version || "0.0.0")
  const settings = useState<Record<AdminSkinType, string>>("skin-settings", () => ({ ...defaults }))
  const loaded = useState("skin-settings-loaded", () => false)

  const installed = computed<AdminSkinInfo[]>(() => skinRegistry(currentVersion).flatMap((item) => item.skins))
  const manifestIssues = computed(() => skinRegistry(currentVersion).flatMap((item) => item.issues.map((issue) => `${item.path}: ${issue}`)))

  const loadSettings = async () => {
    if (loaded.value) return
    try {
      const response = await requestFetch<Resp<Partial<Record<AdminSkinType, string>>>>("/skin/settings", {
        baseURL: config.public.apiBase,
      })
      if (response.success) {
        for (const type of Object.keys(defaults) as AdminSkinType[]) {
          const requested = response.result?.[type]
          settings.value[type] = requested && installed.value.some((skin) => skin.type === type && skin.key === requested) ? requested : defaults[type]
        }
      }
    } catch (error) {
      // Older GOAPI binaries do not expose the skin settings endpoint yet.
      // Keep the built-in defaults so a backend upgrade never blocks the whole site.
      console.warn("Skin settings could not be loaded; using built-in defaults.", error)
    } finally {
      loaded.value = true
    }
  }

  return { defaults, installed, loadSettings, manifestIssues, settings }
}
