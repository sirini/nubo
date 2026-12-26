// 사진 둘레의 조명. 흰 종이와 회색 벽은 밝은 화면, 암실은 어두운 화면이다.
export type FolioWall = "paper" | "gray" | "dark"
const ORDER: FolioWall[] = ["paper", "gray", "dark"]

export const useFolioWall = () => {
  const colorMode = useColorMode()
  // 서버에서도 같은 벽으로 그리도록 쿠키에 둔다.
  const gray = useCookie<string | null>("nubo-folio-wall", { maxAge: 60 * 60 * 24 * 365, path: "/", sameSite: "lax" })

  const wall = computed<FolioWall>(() => {
    const dark = colorMode.preference === "dark" || (colorMode.preference !== "light" && colorMode.value === "dark")
    return dark ? "dark" : gray.value === "gray" ? "gray" : "paper"
  })
  const setWall = (next: FolioWall) => {
    gray.value = next === "gray" ? "gray" : null
    colorMode.preference = next === "dark" ? "dark" : "light"
  }
  const cycleWall = () => setWall(ORDER[(ORDER.indexOf(wall.value) + 1) % ORDER.length]!)
  return { wall, setWall, cycleWall, grayCookie: gray }
}
