/** 카카오톡, 네이버, 인스타그램 같은 앱 안에서 연 브라우저인지 */
export const isInAppBrowser = (userAgent: string) =>
  /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|\bLine\/|; wv\)/i.test(userAgent)
