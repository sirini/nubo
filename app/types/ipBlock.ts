export type IpBlock = { uid: number; address: string; memo: string; created: number; expires: number }
/** current는 지금 보고 있는 관리자의 주소, unknown은 방문자 주소를 구분하지 못하는 서버라는 뜻이다. */
export type IpBlockList = { items: IpBlock[]; current: string; unknown: boolean }
