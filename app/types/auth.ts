import type { SignupConsent } from "~/types/consent"

// 회원 가입 시 인증 메일 요청 발송에 필요한 파라미터 정의
export type SignupParam = {
  id: string
  password: string
  name: string
  invite?: string
  consent?: SignupConsent
}

// 회원 가입 시 인증 메일 요청 후 받은 응답 정의
export type SignupResult = {
  target: number
  requiresVerification: boolean
  completed: boolean
}

export type SignupMode = "verified_email" | "invite_only" | "disabled"

export type SignupStatus = {
  mode: SignupMode
  mailConfigured: boolean
  oauthRegistrationAllowed: boolean
  // 다른 게시판 프로그램에서 옮겨 온 회원이 예전 아이디로도 로그인할 수 있다.
  importedLogin?: boolean
  // 켜 둔 소셜 로그인(google, naver, kakao). 이전 GOAPI에는 없다.
  oauthProviders?: string[]
}

export type SignupInvite = {
  uid: number
  email: string
  created: number
  expires: number
  used: number
  revoked: boolean
  createdBy: number
}

export type SignupInviteCreated = SignupInvite & {
  token: string
  url: string
}

// 비밀번호 초기화 요청 보낼 때의 파라미터 정의
export type ResetPasswordParam = {
  email: string
}

// 인증 코드를 포함해서 가입 완료 처리 시 필요한 파라미터 정의
export type VerifyParam = {
  id: string
  password: string
  name: string
  target: number
  code: string
  consent?: SignupConsent
}

// 네이버 계정 연결 상태 타입 정의
export type NaverLinkStatus = {
  available: boolean
  linked: boolean
}
