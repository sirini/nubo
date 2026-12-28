/** 소식 받기를 바꾸면 처리한 날짜와 결과를 바로 알려 준다. */
export const useNewsletterToast = () => {
  const { t, locale } = useI18n()
  const newsletterToast = (granted: boolean) =>
    t(granted ? "consent.newsletterOn" : "consent.newsletterOff", {
      date: new Intl.DateTimeFormat(locale.value, { dateStyle: "long" }).format(new Date()),
    })
  return { newsletterToast }
}
