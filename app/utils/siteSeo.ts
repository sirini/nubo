// 사이트 자체를 소개하는 값. 운영자가 NUXT_PUBLIC_SITE_*에 적는다.
export type SiteInfo = {
  title: string
  tagline: string
  description: string
  image: string
  icon: string
  links: string[]
}

type SiteConfig = Record<
  "title" | "siteTagline" | "siteDescription" | "siteImage" | "siteIcon" | "siteLinks" | "iosAppUrl" | "androidAppUrl",
  unknown
>

const text = (value: unknown) => String(value ?? "").trim()

export const siteInfo = (config: SiteConfig): SiteInfo => ({
  title: text(config.title),
  tagline: text(config.siteTagline),
  description: text(config.siteDescription),
  image: text(config.siteImage),
  icon: text(config.siteIcon) || "/android-chrome-512x512.png",
  links: [...new Set([...text(config.siteLinks).split(/[\s,]+/), text(config.iosAppUrl), text(config.androidAppUrl)])].filter((link) =>
    /^https:\/\//.test(link),
  ),
})

// 제목에 </script>가 들어 있어도 문서가 깨지지 않게 <를 바꾼다.
export const jsonLdText = (value: unknown) => JSON.stringify(value).replaceAll("<", "\\u003c")

// 첫 화면에 넣는 사이트 이름과 공식 채널. 네이버의 연관 채널과 구글의 사이트 이름이 이 값을 읽는다.
export const siteJsonLd = (site: SiteInfo, url: string, icon: string, language: string) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${url}#website`,
      name: site.title,
      url,
      inLanguage: language,
      ...(site.tagline ? { alternateName: `${site.title} ${site.tagline}` } : {}),
      ...(site.description ? { description: site.description } : {}),
      publisher: { "@id": `${url}#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${url}#organization`,
      name: site.title,
      url,
      logo: icon,
      ...(site.description ? { description: site.description } : {}),
      ...(site.links.length ? { sameAs: site.links } : {}),
    },
  ],
})

// 검색 결과에 주소 대신 보이는 화면의 위치
export const breadcrumbJsonLd = (crumbs: { name: string; url: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map(({ name, url }, index) => ({ "@type": "ListItem", position: index + 1, name, item: url })),
})
