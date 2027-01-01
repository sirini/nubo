import { mountSuspended } from "@nuxt/test-utils/runtime"
import { afterEach, describe, expect, it, vi } from "vitest"
import { useSiteNotices } from "#imports"
import SiteNotice from "../../app/components/consent/SiteNotice.client.vue"
import { legalVersions } from "../../app/utils/legalVersions"

const day = (after: number) => new Date(Date.now() + after * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
const show = async (terms: string, privacy: string) => {
  localStorage.clear()
  const { values } = useSiteNotices()
  const schedule = { terms: { [legalVersions.terms[0]!.version]: terms }, privacy: { [legalVersions.privacy[0]!.version]: privacy } }
  values.value = { ...values.value, legalSchedule: JSON.stringify(schedule) }
  const wrapper = await mountSuspended(SiteNotice, { route: "/" })
  await vi.waitFor(() => expect(wrapper.text()).toContain("확인했어요"))
  const text = wrapper.text()
  wrapper.unmount()
  return text
}

describe("policy notice card", () => {
  afterEach(() => {
    const { values } = useSiteNotices()
    values.value = { ...values.value, legalSchedule: "" }
  })

  it("shows one date when both documents start together", async () => {
    const text = await show(day(5), day(5))
    expect(text.match(/부터 적용해요/g)).toHaveLength(1)
  })

  it("puts each date after its own sentence when they differ", async () => {
    const text = await show(day(5), day(9))
    expect(text.match(/요\. \d+월 \d+일부터 적용해요\./g)).toHaveLength(2)
  })
})
