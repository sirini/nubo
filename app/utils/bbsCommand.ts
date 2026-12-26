// 파란 화면 스킨의 명령줄. PC통신처럼 번호나 go 낱말로 옮겨 가고, 그 밖의 글자는 검색어로 본다.
export type BbsTarget = { to: string; label: string; word: string }
export type BbsCommand =
  | { kind: "go"; to: string }
  | { kind: "search"; keyword: string }
  | { kind: "unknown"; word: string }
  | { kind: "empty" }

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

export const parseBbsCommand = (line: string, targets: BbsTarget[], currentBoardId = ""): BbsCommand => {
  const text = line.trim()
  if (!text) return { kind: "empty" }

  // 번호: 목록의 순서
  if (/^\d{1,2}$/.test(text)) {
    const target = targets[Number(text) - 1]
    return target ? { kind: "go", to: target.to } : { kind: "unknown", word: text }
  }

  const [head = "", ...rest] = text.split(/\s+/)
  const tail = rest.join(" ")
  const command = head.toLowerCase()

  // go 낱말: 게시판 id나 이름
  if (command === "go" || command === "가기") {
    if (!tail) return { kind: "empty" }
    const target =
      targets.find((item) => same(item.word, tail) || same(item.label, tail)) ||
      targets.find((item) => item.label.toLowerCase().includes(tail.toLowerCase()))
    return target ? { kind: "go", to: target.to } : { kind: "unknown", word: tail }
  }
  if (!tail && (command === "t" || command === "top" || command === "home")) return { kind: "go", to: "/" }
  if (!tail && command === "w") {
    return currentBoardId ? { kind: "go", to: `/board/${currentBoardId}/write` } : { kind: "unknown", word: head }
  }
  if (command === "s" && tail) return tail.length >= 2 ? { kind: "search", keyword: tail } : { kind: "empty" }

  // 게시판 id나 이름을 그대로 적어도 간다.
  const direct = targets.find((item) => same(item.word, text) || same(item.label, text))
  if (direct) return { kind: "go", to: direct.to }
  return text.length >= 2 ? { kind: "search", keyword: text } : { kind: "empty" }
}
