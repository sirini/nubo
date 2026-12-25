import { mountSuspended } from "@nuxt/test-utils/runtime"
import { afterEach, beforeAll, describe, expect, it } from "vitest"
import Install from "../../app/skins/nubo-block-hub-home/Install.vue"
import BlockStack from "../../app/skins/nubo-block-hub-home/components/BlockStack.vue"

describe("NUBO introduction home", () => {
  let settings: ReturnType<typeof useSkins>["settings"]
  let original = ""
  beforeAll(() => {
    settings = useSkins().settings
    original = settings.value.home
  })
  afterEach(() => (settings.value.home = original))

  it("stacks and removes blocks but always keeps one", async () => {
    const wrapper = await mountSuspended(BlockStack)
    const buttons = wrapper.findAll("button")
    expect(wrapper.findAll(".stack-block")).toHaveLength(5)
    await buttons.at(-1)!.trigger("click")
    expect(wrapper.findAll(".stack-block")).toHaveLength(6)
    for (const button of buttons) await button.trigger("click")
    expect(wrapper.findAll(".stack-block")).toHaveLength(1)
    wrapper.unmount()
  })

  it("shows the install steps in order with commands to copy", async () => {
    const wrapper = await mountSuspended(Install)
    expect(wrapper.findAll("ol > li")).toHaveLength(6)
    expect(wrapper.findAll("pre").map((item) => item.text())).toContain("./bin/nubo download\nNUBO_ENV_FILE=.env.goapi ./bin/goapi install")
    expect(wrapper.html()).toContain("docs/GETTING_STARTED.md")
    wrapper.unmount()
  })

  it("opens the install page only for home skins that provide one", async () => {
    const { available } = useInstallGuide()
    settings.value.home = "nubo-minimal-home"
    expect(available.value).toBe(false)
    settings.value.home = "nubo-block-hub-home"
    expect(available.value).toBe(true)
  })
})
