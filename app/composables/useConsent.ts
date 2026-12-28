import type { Resp } from "~/types/common"
import type { ConsentItem, ConsentSource, ConsentState, NewsletterTokenState } from "~/types/consent"
import { needsTermsAgreement } from "~/utils/legalVersions"

/** 내 약관 동의, 소식 받기, 연락받을 메일 */
export const useConsent = () => {
  const { reqGet, reqPost, reqDelete } = useApi()
  const { legal } = useSiteNotices()
  const auth = useAuthStore()
  const state = useState<ConsentState | null>("my-consent", () => null)
  const owner = useState("my-consent-owner", () => 0)

  const keep = (response: Resp<ConsentState>) => {
    if (response.success) {
      state.value = response.result
      owner.value = auth.user.uid
    }
    return response
  }
  const mine = computed(() => (auth.isLoggedIn && owner.value === auth.user.uid ? state.value : null))

  return {
    state: mine,
    needsAgreement: computed(
      () =>
        !!mine.value &&
        needsTermsAgreement(mine.value.latest.terms?.version ?? "", mine.value.newMember, legal("terms").current),
    ),
    load: async () => keep(await reqGet<Resp<ConsentState>>("/auth/user/consent", {})),
    save: async (items: ConsentItem[], source: ConsentSource) =>
      keep(await reqPost<Resp<ConsentState>>("/auth/user/consent", { items, source })),
    requestContact: (email: string) => reqPost<Resp<null>>("/auth/user/contact", { email }),
    verifyContact: async (code: string) => keep(await reqPost<Resp<ConsentState>>("/auth/user/contact/verify", { code })),
    removeContact: async () => keep(await reqDelete<Resp<ConsentState>>("/auth/user/contact", {})),
    loadByToken: (token: string) => reqGet<Resp<NewsletterTokenState>>("/auth/newsletter", { token }),
    saveByToken: (token: string, granted: boolean) =>
      reqPost<Resp<NewsletterTokenState>>("/auth/newsletter", { token, granted }),
  }
}

/** 글을 올린 직후처럼 소식 받기를 권하기 좋은 때를 안내 카드에 알린다. */
export const useNewsletterOffer = () => useState("newsletter-offer", () => false)
