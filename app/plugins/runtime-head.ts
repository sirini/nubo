// prebuilt 실행 시 주입한 커뮤니티 이름과 아이콘을 SSR과 브라우저 문서 제목에 반영합니다.
export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const base = String(config.app.baseURL || "/").replace(/\/$/, "")
  const icon = String(config.public.siteIcon || "").trim()
  const iconUrl = icon.startsWith("/") ? `${base}${icon}` : icon
  useHead({
    title: () => config.public.title,
    link: iconUrl
      ? [
          { rel: "icon", href: iconUrl },
          { rel: "apple-touch-icon", href: iconUrl },
        ]
      : [
          { rel: "icon", href: `${base}/favicon.ico`, sizes: "48x48" },
          { rel: "icon", type: "image/png", sizes: "192x192", href: `${base}/android-chrome-192x192.png` },
          { rel: "apple-touch-icon", href: `${base}/apple-touch-icon.png` },
        ],
  })
})
