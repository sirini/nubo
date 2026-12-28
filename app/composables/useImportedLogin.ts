/** 예전 아이디로도 로그인할 수 있는 사이트인지. 로그인 양식이 알아내고, 입력값 검사가 함께 쓴다. */
export const useImportedLogin = () => useState("imported-login", () => false)
