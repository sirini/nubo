import tailwindcss from "@tailwindcss/vite"
import { readdirSync, readFileSync } from "node:fs"
import { resolve } from "pathe"
import { normalizeAppBaseURL } from "./app/utils/runtimePath"

const env = process.env
const GOAPI_PORT = env.NUXT_PUBLIC_GOAPI_PORT || "3006"
const GOAPI_PATH = env.NUXT_PUBLIC_GOAPI_BASE || env.NUXT_PUBLIC_GOAPI_PATH || "goapi"
const GOAPI_URL = env.NUXT_API_BASE_INTERNAL || `http://127.0.0.1:${GOAPI_PORT}/${GOAPI_PATH}`
const APP_BASE_URL = normalizeAppBaseURL(env.NUXT_APP_BASE_URL)

// 기본 스킨 설정
const defaultSkins = {
  admin: "nubo-minimal-admin",
  layout: "nubo-minimal-layout",
  home: "nubo-minimal-home",
  login: "nubo-minimal-login",
  profile: "nubo-minimal-profile",
  board: "nubo-minimal-board",
  privacy: "nubo-minimal-privacy",
  error: "nubo-minimal-error",
}

// 홈 스킨이 skin.json의 sitemap에 적은 주소. 서버가 스킨 파일을 읽지 않도록 빌드할 때 담는다.
const skinSitemaps = (): Record<string, (string | { path: string })[]> =>
  Object.fromEntries(
    readdirSync(resolve("app/skins"), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .flatMap((entry) => {
        try {
          const manifest = JSON.parse(readFileSync(resolve("app/skins", entry.name, "skin.json"), "utf8"))
          return Array.isArray(manifest.sitemap) ? [[entry.name, manifest.sitemap]] : []
        } catch {
          return []
        }
      }),
  )

// 서버에서 자주 그리는 작은 부품을 app/ssr/fastRender.ts가 먼저 그리게 한다.
// Vue가 바뀌어 넣을 자리를 찾지 못하면 빌드는 그대로 되고 모든 부품을 Vue가 그린다.
const fastRenderPlugin = () => {
  const target = /function renderComponentVNode\(vnode, parentComponent = null, slotScopeId\) \{/
  return {
    name: "nubo:fast-render",
    transform(code: string, id: string) {
      if (!/@vue\/server-renderer\/dist\/server-renderer\.esm-bundler\.js/.test(id)) return
      if (!target.test(code)) {
        console.warn("[nubo] Vue 서버 렌더러의 모양이 바뀌어 빠른 부품 그리기를 끕니다.")
        return
      }
      return {
        code: code.replace(
          target,
          `function renderComponentVNode(vnode, parentComponent = null, slotScopeId) {
  const renderFast = globalThis.__nuboRenderFast;
  return (renderFast && renderFast(vnode, parentComponent, slotScopeId, renderComponentWithVue)) || renderComponentWithVue(vnode, parentComponent, slotScopeId);
}
function renderComponentWithVue(vnode, parentComponent = null, slotScopeId) {`,
        ),
        map: null,
      }
    },
  }
}

export default defineNuxtConfig({
  srcDir: "app/",
  compatibilityDate: "2025-05-15",
  devtools: { enabled: false },

  app: {
    baseURL: APP_BASE_URL,
    head: {
      titleTemplate: "%s",
    },
  },

  // 실행 시 환경 변수 (env.NUXT_PUBLIC_ 으로 시작하는 변수들은 .env 파일에서 참조합니다)
  runtimeConfig: {
    apiBaseInternal: GOAPI_URL, // SSR에서 사용할 서버 측 주소
    skinSitemaps: skinSitemaps(),
    public: {
      // 빈 값이면 runtime-paths 플러그인이 현재 app.baseURL 아래의 /api로 계산합니다.
      apiBase: env.NUXT_PUBLIC_API_BASE || "",
      goapiBase: GOAPI_PATH,
      version: env.NUXT_PUBLIC_VERSION || "1.4.0",
      domain: env.NUXT_PUBLIC_DOMAIN || "https://nubohub.org",
      title: env.NUXT_PUBLIC_TITLE || "NUBO | A New Unified Board",
      // 검색 결과, 링크 미리보기, /llms.txt에 쓰는 사이트 소개 (선택 사항)
      siteTagline: env.NUXT_PUBLIC_SITE_TAGLINE || "",
      siteDescription: env.NUXT_PUBLIC_SITE_DESCRIPTION || "",
      siteAbout: env.NUXT_PUBLIC_SITE_ABOUT || "",
      siteImage: env.NUXT_PUBLIC_SITE_IMAGE || "",
      siteIcon: env.NUXT_PUBLIC_SITE_ICON || "",
      siteLinks: env.NUXT_PUBLIC_SITE_LINKS || "",
      adminId: env.NUXT_PUBLIC_ADMIN_ID || "example-admin@nubohub.org",
      // env.sample의 이름과 같은 1단계 키를 사용해야 prebuilt 실행 시 값이 덮어써진다.
      profileSize: env.NUXT_PUBLIC_PROFILE_SIZE || "256",
      contentInsertSize: env.NUXT_PUBLIC_CONTENT_INSERT_SIZE || "1024",
      thumbnailSize: env.NUXT_PUBLIC_THUMBNAIL_SIZE || "512",
      fullSize: env.NUXT_PUBLIC_FULL_SIZE || "2048",
      fileSizeLimit: env.NUXT_PUBLIC_FILE_SIZE_LIMIT || "104857600",
      accessHours: env.NUXT_PUBLIC_ACCESS_HOURS || "2",
      refreshDays: env.NUXT_PUBLIC_REFRESH_DAYS || "7",
      // 운영처별 법적 고지. prebuilt에서도 NUXT_PUBLIC_LEGAL_* 환경 변수로 덮어쓴다.
      legalOperator: "",
      legalOfficer: "",
      legalEmail: "",
      legalAddress: "",
      legalProcessingDetails: "",
      // 모바일 앱 스토어 링크 (선택 사항, prebuilt에서도 NUXT_PUBLIC_* 환경 변수로 덮어쓴다)
      androidAppUrl: env.NUXT_PUBLIC_ANDROID_APP_URL || "",
      iosAppUrl: env.NUXT_PUBLIC_IOS_APP_URL || "",
      // 기본 UI 언어 (미설정 시 브라우저 Accept-Language 감지 후 ko 폴백)
      defaultLocale: env.NUXT_PUBLIC_DEFAULT_LOCALE || "ko",
      skins: defaultSkins,
    },
  },

  // UI 스타일
  css: ["~/assets/css/theme.css", "~/assets/css/tailwind.css", "~/assets/css/font.css"],
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: [
        "clsx",
        "tailwind-merge",
        "vue-sonner",
        "lucide-vue-next",
        "class-variance-authority",
        "reka-ui",
        "embla-carousel-vue",
        "@tiptap/vue-3",
        "@tiptap/extension-blockquote",
        "@tiptap/extension-bold",
        "@tiptap/extension-bullet-list",
        "@tiptap/extension-code",
        "@tiptap/extension-code-block",
        "@tiptap/extension-color",
        "@tiptap/extension-document",
        "@tiptap/extension-dropcursor",
        "@tiptap/extension-gapcursor",
        "@tiptap/extension-hard-break",
        "@tiptap/extension-heading",
        "@tiptap/extension-highlight",
        "@tiptap/extension-history",
        "@tiptap/extension-horizontal-rule",
        "@tiptap/extension-image",
        "@tiptap/extension-italic",
        "@tiptap/extension-link",
        "@tiptap/extension-list-item",
        "@tiptap/extension-ordered-list",
        "@tiptap/extension-paragraph",
        "@tiptap/extension-strike",
        "@tiptap/extension-table",
        "@tiptap/extension-table-cell",
        "@tiptap/extension-table-header",
        "@tiptap/extension-table-row",
        "@tiptap/extension-text",
        "@tiptap/extension-text-style",
        "@tiptap/extension-typography",
        "@tiptap/extension-youtube",
        "isomorphic-dompurify",
        "@vee-validate/zod",
        "vee-validate",
        "zod",
        "@unovis/vue",
        "vaul-vue",
      ],
    },
  },
  colorMode: {
    preference: "light",
    fallback: "light",
    classSuffix: "",
    storageKey: "nubo-color-mode",
  },
  shadcn: { prefix: "", componentDir: "~/components/ui" },

  // Modules Configuration
  modules: [
    "@nuxt/eslint",
    "@nuxt/icon",
    "@nuxt/scripts",
    "shadcn-nuxt",
    "@nuxtjs/color-mode",
    "@pinia/nuxt",
    "@vueuse/nuxt",
  ],

  hooks: {
    // Nuxt는 앞으로 쓸지도 모를 화면의 스크립트까지 모두 미리 받게 하는 링크를 페이지마다 200개 넘게 넣는다.
    // 다른 화면의 스크립트는 링크가 보이거나 누를 때 받으므로, 지금 화면에 필요한 것만 남긴다.
    "build:manifest"(manifest) {
      for (const item of Object.values(manifest)) item.prefetch = false
    },
  },

  // 업로드 폴더 경로 설정
  nitro: {
    rollupConfig: { plugins: [fastRenderPlugin()] },
    // 스크립트와 스타일을 빌드할 때 압축해 둔다. 앞단 Nginx에 압축 설정이 없어도 4분의 1 크기로 나간다.
    compressPublicAssets: { gzip: true, brotli: true },
    publicAssets:
      process.env.NODE_ENV === "development"
        ? [
            {
              baseURL: "/upload",
              dir: resolve("./upload"),
              fallthrough: true,
            },
          ]
        : [],
  },
})
