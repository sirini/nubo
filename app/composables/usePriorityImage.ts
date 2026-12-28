/**
 * 화면에서 먼저 보여야 하는 사진을 문서 머리에서 먼저 알린다. 그러지 않으면 스크립트 수십 개 뒤에 줄을 선다.
 * 서버가 그린 첫 화면에만 필요하다. 65는 스타일시트(60)와 스크립트 미리 받기(70) 사이다.
 */
export function usePriorityImage(source: () => CoverImage[]) {
  if (!import.meta.server) return
  const link = source()
    .filter((image) => !!image.src)
    .map((image) => ({
      rel: "preload" as const,
      as: "image" as const,
      href: image.src,
      imagesrcset: image.srcset,
      imagesizes: image.sizes,
      fetchpriority: "high" as const,
      tagPriority: 65,
    }))
  if (link.length) useHead({ link })
}
