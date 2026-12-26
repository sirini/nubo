import { siteOrigin } from "../utils/sitemap"

export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event)
  const base = String(config.app.baseURL || "/").replace(/\/$/, "")
  const origin = siteOrigin(String(config.public.domain), base)
  setHeader(event, "content-type", "text/plain; charset=utf-8")
  return [
    "User-agent: *",
    `Disallow: ${base}/admin`,
    `Disallow: ${base}/auth/`,
    ...(origin ? ["", `Sitemap: ${origin}/sitemap.xml`, `# AI 도우미용 안내: ${origin}/llms.txt`] : []),
    "",
  ].join("\n")
})
