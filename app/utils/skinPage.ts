export type SkinPageMatch = { file: string; params: Record<string, string> }

// "guide/index", "guide/[slug]" 같은 파일 이름에서 주소에 맞는 화면을 찾는다.
// 이름이 정확히 같은 파일이 [변수] 파일보다 먼저다.
export const matchSkinPage = (files: string[], path: string): SkinPageMatch | null => {
  const target = path.split("/").filter(Boolean)
  const matches = files.flatMap((file) => {
    const segments = file.replace(/(^|\/)index$/, "").split("/").filter(Boolean)
    if (!segments.length || segments.length !== target.length) return []
    const params: Record<string, string> = {}
    for (const [index, segment] of segments.entries()) {
      const name = segment.match(/^\[(\w+)\]$/)?.[1]
      if (name) params[name] = target[index]!
      else if (segment !== target[index]) return []
    }
    return [{ file, params }]
  })
  return matches.sort((a, b) => Object.keys(a.params).length - Object.keys(b.params).length)[0] || null
}
