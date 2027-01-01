import type { AdminMenu } from "./admin"
import type { MemberBoard } from "./memberGroup"

// localStorage 키 값 정의
export const USER_INFO_KEY = "nuboUserInfo"

// (로그인 한) 내 정보 타입 정의
export type UserMyResult = UserInfoResult & {
  id: string
  point: number
  locale?: string
  token: string
  refresh: string
  /** 일부 관리 메뉴만 맡은 회원에게만 있다. */
  adminMenus?: AdminMenu[]
  /** 회원 그룹에만 연 게시판 가운데 내가 들어갈 수 있는 것 */
  memberBoards?: MemberBoard[]
}

// (공개된) 사용자 정보 기본값
export const USER_INFO_RESULT: UserInfoResult = {
  uid: 0,
  name: "",
  profile: "",
  level: 0,
  signature: "",
  signup: Date.now(),
  signin: Date.now(),
  admin: false,
  blocked: false,
  badges: [],
}

// 한 번 획득하면 유지되는 사용자 업적입니다. 관리자 여부 같은 현재 상태는 포함하지 않습니다.
export type UserBadge = {
  key: string
  name: string
  description: string
  iconKey: string
  earnedAt: number
}

// (로그인 한) 내 정보 타입 기본값
export const MY_INFO_RESULT: UserMyResult = {
  ...USER_INFO_RESULT,
  id: "",
  point: 0,
  locale: "",
  token: "",
  refresh: "",
}

// 사용자의 최소 기본 정보들 타입 정의
export type UserBasicInfo = {
  uid: number
  name: string
  profile: string
  badges?: UserBadge[]
}

// 사용자의 최소 기본 정보 기본값 정의
export const USER_BASIC_INFO = {
  uid: 0,
  name: "",
  profile: "",
}

// 내가 신고한 사용자인지, 내 블랙리스트에 있는 사용자인지 확인한 결과들 타입 정의
export type UserCheckReportResult = {
  isReported: boolean
  isBannedByMe: boolean
}

// (공개된) 사용자 정보 타입 정의
export type UserInfoResult = {
  uid: number
  name: string
  profile: string
  level: number
  signature: string
  signup: number
  signin: number
  admin: boolean
  blocked: boolean
  badges: UserBadge[]
  // 익명 게시판의 글에 함께 쓰는 이름. 회원이 아니다.
  anonymous?: boolean
}

// 사용자 정보 수정에 필요한 파라미터 정의
export type UpdateMyInfoParam = {
  currentPassword: string
  name: string
  signature: string
  password: string
  profile: File | null
}

// 사용자의 권한 정보들 타입 정의
export type UserPermissionResult = {
  writePost: boolean
  writeComment: boolean
  sendChatMessage: boolean
  sendReport: boolean
}

// 사용자 권한 및 로그인, 신고 내역 정의
export type UserPermissionManageParam = UserPermissionResult & {
  login: boolean
  userUid: number
  response: string
}

// 사용자 권한 및 로그인, 신고 내역 기본값
export const USER_PERMISSION_MANAGE_PARAM: UserPermissionManageParam = {
  writePost: true,
  writeComment: true,
  sendChatMessage: true,
  sendReport: true,
  login: true,
  userUid: 0,
  response: "",
}

// 프로필 수정 시 필요한 입력값들 정의
export type EditProfileParam = {
  currentPassword: string
  password1: string
  password2: string
  nickname: string
  profile: string
  signature: string
  newProfile: File | null
  fileInput: HTMLInputElement | null
}

// 프로필 수정 시 필요한 타입의 기본값
export const EDIT_PROFILE_PARAM: EditProfileParam = {
  currentPassword: "",
  password1: "",
  password2: "",
  nickname: "",
  profile: "",
  signature: "",
  newProfile: null,
  fileInput: null,
}

// 사용자의 비밀번호를 새 걸로 변경할 때 필요한 파라미터 정의
export type UserChangePasswordParam = {
  code: string
  password: string
  target: number
}

// 사용자 정보 수정하기 시 필요한 파라미터 정의
export type UpdateUserInfoParam = {
  userUid: number
  name: string
  signature: string
  password: string
  profile: File | null
  oldProfile: string
}

// 다른 회원에게 붙인 메모. firstName은 처음 메모할 때의 이름이다.
export type UserMemo = {
  userUid: number
  name: string
  firstName: string
  memo: string
  updated: number
}
