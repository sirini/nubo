import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8")

describe("purchase link disclosure", () => {
  it("marks every purchase link as sponsored and labels affiliate links in plain text", () => {
    const panel = source("app/components/deal/DealPanel.vue")
    expect(panel).toContain(':href="deal.url"')
    expect(panel).toContain('rel="sponsored nofollow noopener"')
    expect(panel).toContain('v-if="deal.affiliate"')
    expect(panel).toContain('t("deal.affiliateNotice")')
  })

  it("does not send the visitor's address to external preview images", () => {
    for (const path of [
      "app/components/deal/DealFields.vue",
      "app/components/item/ItemThumb.vue",
      "app/skins/nubo-minimal-deal/DealView.vue",
      "app/skins/nubo-minimal-deal/components/DealRow.vue",
    ]) {
      expect(source(path), path).toContain('referrerpolicy="no-referrer"')
    }
  })

  it("tells traders that the site does not guarantee the trade", () => {
    expect(source("app/skins/nubo-minimal-trade/TradeView.vue")).toContain("<TradeSafetyNotice")
  })
})
