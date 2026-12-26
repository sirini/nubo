import { siteInfo } from "../../app/utils/siteSeo"
import { buildLlmsText } from "../utils/llms"
import { loadSitemap, siteOrigin } from "../utils/sitemap"

export default defineCachedEventHandler(
  async (event) => {
    const config = useRuntimeConfig(event)
    const origin = siteOrigin(String(config.public.domain), String(config.app.baseURL || "/"))
    if (!origin) throw createError({ statusCode: 404 })
    const { source, pages } = await loadSitemap(event)
    const rssBase = `${new URL(origin).origin}/${config.public.goapiBase}/rss`
    setHeader(event, "content-type", "text/plain; charset=utf-8")
    return buildLlmsText(origin, siteInfo(config.public), String(config.public.siteAbout || ""), source, pages, rssBase)
  },
  { maxAge: 600, swr: false, getKey: () => "llms" },
)
