import { copyFile } from "node:fs/promises"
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

// 서버에서 화면을 그릴 때만 라이브러리의 반복 작업을 줄인다. 결과는 원래와 같다.
// 고칠 자리는 정확히 한 번 나와야 한다. 라이브러리의 모양이 바뀌면 경고하고 그 라이브러리는 원래대로 둔다.
type ServerPatch = { name: string; file: RegExp; steps: [from: string, to: string][] }
const serverPatches: ServerPatch[] = [
  {
    // 작은 UI 부품은 컴포넌트를 만들지 않고 HTML을 바로 적는다(app/ssr/fastRender.ts). 모르는 것은 Vue가 그린다.
    name: "Vue 서버 렌더러",
    file: /@vue\/server-renderer\/dist\/server-renderer\.esm-bundler\.js/,
    steps: [
      [
        "function renderComponentVNode(vnode, parentComponent = null, slotScopeId) {",
        `function renderComponentVNode(vnode, parentComponent = null, slotScopeId) {
  const renderFast = globalThis.__nuboRenderFast;
  return (renderFast && renderFast(vnode, parentComponent, slotScopeId, renderComponentWithVue)) || renderComponentWithVue(vnode, parentComponent, slotScopeId);
}
function renderComponentWithVue(vnode, parentComponent = null, slotScopeId) {`,
      ],
      [
        "function ssrRenderComponent(comp, props = null, children = null, parentComponent = null, slotScopeId) {",
        `function ssrRenderComponent(comp, props = null, children = null, parentComponent = null, slotScopeId) {
  const direct = globalThis.__nuboRenderDirect && globalThis.__nuboRenderDirect(comp, props, children, parentComponent, slotScopeId);
  if (direct) return direct;`,
      ],
    ],
  },
  {
    // 컴포넌트의 속성과 옵션을 해석한 결과를 앱마다, 곧 요청마다 버린다. 컴포넌트가 같으면 결과도 같으므로 함께 쓴다.
    // 전역 mixin을 넣은 앱은 결과가 달라질 수 있어 따로 둔다.
    // data나 methods 같은 옵션이 하나도 없는 컴포넌트는 옵션을 적용하는 단계도 건너뛴다.
    name: "Vue",
    file: /@vue\/runtime-core\/dist\/runtime-core\.esm-bundler\.js/,
    steps: [
      ["    optionsCache: /* @__PURE__ */ new WeakMap(),", "    optionsCache: (globalThis.__nuboVueCaches ??= [new WeakMap(), new WeakMap(), new WeakMap()])[0],"],
      ["    propsCache: /* @__PURE__ */ new WeakMap(),", "    propsCache: globalThis.__nuboVueCaches[1],"],
      ["    emitsCache: /* @__PURE__ */ new WeakMap()", "    emitsCache: globalThis.__nuboVueCaches[2]"],
      [
        "context.mixins.push(mixin);",
        "context.mixins.push(mixin); context.optionsCache = new WeakMap(); context.propsCache = new WeakMap(); context.emitsCache = new WeakMap();",
      ],
      [
        "function finishComponentSetup(instance, isSSR, skipOptions) {",
        `const nuboPlainKeys = new Set(["name", "__name", "__file", "__scopeId", "__ssrInlineRender", "__asyncLoader", "__asyncHydrate", "__asyncResolved", "props", "emits", "slots", "inheritAttrs", "setup", "render", "ssrRender"]);
const nuboOptions = new WeakMap();
function nuboHasOptions({ type, appContext }) {
  if (appContext.mixins.length) return true;
  let found = nuboOptions.get(type);
  if (found === undefined) nuboOptions.set(type, (found = Object.keys(type).some((key) => !nuboPlainKeys.has(key))));
  return found;
}
function finishComponentSetup(instance, isSSR, skipOptions) {`,
      ],
      ["if (__VUE_OPTIONS_API__ && true) {", "if (__VUE_OPTIONS_API__ && nuboHasOptions(instance)) {"],
    ],
  },
  {
    // 저장소의 값을 반응형 프록시에 한 번, 원본에 한 번 넣는다. 서버는 화면을 다시 그리지 않으므로 원본에만 넣는다.
    name: "Pinia",
    file: /\/pinia\/dist\/pinia\.m?js/,
    steps: [
      ["assign(store, setupStore);\n\tassign(toRaw(store), setupStore);", "assign(toRaw(store), setupStore);"],
      ["pinia.state.value[$id][key] = prop;", "(isRef(prop) ? toRaw(pinia.state.value[$id]) : pinia.state.value[$id])[key] = prop;"],
    ],
  },
  {
    // 요청마다 라우터를 새로 만들면서 모든 주소 규칙을 다시 해석한다. 해석한 결과는 바뀌지 않으므로 다시 쓴다.
    name: "Vue Router",
    file: /\/vue-router\/dist\/.*\.m?js/,
    steps: [
      [
        "function createRouteRecordMatcher(record, parent, options) {\n\tconst parser = tokensToParser(tokenizePath(record.path), options);",
        `const nuboParsers = new Map();
function nuboParser(path, options) {
  const key = JSON.stringify([path, options.strict, options.start, options.end, options.sensitive]);
  let parser = nuboParsers.get(key);
  if (!parser) {
    parser = tokensToParser(tokenizePath(path), options);
    if (nuboParsers.size < 1000) nuboParsers.set(key, parser);
  }
  return assign({}, parser);
}
function createRouteRecordMatcher(record, parent, options) {
	const parser = nuboParser(record.path, options);`,
      ],
      [
        "const matcher = options.matcher || createRouterMatcher(options.routes, options);",
        "const matcher = options.matcher || (globalThis.__nuboMatcher ??= createRouterMatcher(options.routes, options));",
      ],
    ],
  },
  {
    // 주소 규칙을 요청끼리 함께 쓰므로 화면이 등록하는 '떠나기 전에' 함수를 담아 두지 않는다. 서버에서는 화면을 떠나는 일이 없다.
    name: "Vue Router의 이동 확인",
    file: /\/vue-router\/dist\/.*\.m?js/,
    steps: [["function registerGuard(activeRecordRef, name, guard) {", "function registerGuard(activeRecordRef, name, guard) {\n\treturn;"]],
  },
  {
    // 화면 자료의 글자와 숫자 하나하나를 사용자 정의 변환기 여덟 개에 물어본다. 변환기는 객체만 다룬다.
    // GOAPI가 준 자료는 평범한 객체와 배열뿐이므로(ssrFetch의 plain) 리액션 개수표 변환기에만 물어본다.
    name: "devalue",
    file: /\/devalue\/src\/stringify\.js/,
    steps: [["for (const { key, fn } of custom) {", "if (type !== 'string' && type !== 'number' && type !== 'boolean') for (const { key, fn } of thing !== null && Object.hasOwn(thing, '__v_skip') ? custom.filter((item) => item.key === 'Reactions') : custom) {"]],
  },
]
const serverPatchPlugin = () => {
  const applied = new Set<string>()
  return {
    name: "nubo:server-patches",
    transform(code: string, id: string) {
      const patch = serverPatches.find(({ file, steps }) => file.test(id) && steps.every(([from]) => code.split(from).length === 2))
      if (!patch) return
      applied.add(patch.name)
      return { code: patch.steps.reduce((result, [from, to]) => result.replace(from, () => to), code), map: null }
    },
    buildEnd() {
      for (const { name } of serverPatches) if (!applied.has(name)) console.warn(`[nubo] ${name}의 모양이 바뀌어 원래 방식으로 둡니다.`)
    },
  }
}

// 여러 화면이 나눠 쓰는 아이콘이 파일 하나씩이 되지 않게 한 파일로 모은다. Nuxt가 정한 묶음은 그대로 둔다.
// 다른 작은 부품까지 묶으면 그 부품이 쓰는 큰 코드를 모든 화면이 받게 되므로 아이콘만 묶는다.
const iconChunkPlugin = () => ({
  name: "nubo:icon-chunk",
  enforce: "post" as const,
  applyToEnvironment: (environment: { name: string }) => environment.name === "client",
  outputOptions(options: { codeSplitting?: unknown }) {
    const current = options.codeSplitting
    if (!current || typeof current !== "object" || !("groups" in current) || !Array.isArray(current.groups)) return
    const icons = { name: "icons", test: /lucide-vue-next.*icons/, minShareCount: 3 }
    return { ...options, codeSplitting: { ...current, groups: [...current.groups, icons] } }
  },
})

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
      contentInsertSize: env.NUXT_PUBLIC_CONTENT_INSERT_SIZE || "2048",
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
    plugins: [tailwindcss(), iconChunkPlugin()],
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
    externals: { inline: ["pinia", "vue-router", "devalue"] },
    rollupConfig: { plugins: [serverPatchPlugin()] },
    hooks: {
      compiled: (nitro) => copyFile("scripts/start-web.mjs", resolve(nitro.options.output.serverDir, "start.mjs")),
    },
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
