// 로그인해 있는 기기 하나
export type UserSession = {
  // 기기 이름을 저장하기 전에 로그인한 것이면 비어 있다.
  id: string
  device: string
  created: number
  used: number
  current: boolean
}
