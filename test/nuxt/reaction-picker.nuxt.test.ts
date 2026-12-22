import { mockNuxtImport, mountSuspended } from "@nuxt/test-utils/runtime"
import { afterEach, describe, expect, it, vi } from "vitest"
import { nextTick } from "vue"
import ReactionPicker from "../../app/components/reaction/ReactionPicker.vue"
import { REACTION_STATE } from "../../app/types/reaction"

const { navigateToMock } = vi.hoisted(() => ({ navigateToMock: vi.fn() }))
mockNuxtImport("navigateTo", () => navigateToMock)

describe("reaction picker", () => {
  afterEach(() => {
    document.body.innerHTML = ""
    navigateToMock.mockClear()
  })

  it("opens the choices and emits the selected reaction", async () => {
    const wrapper = await mountSuspended(ReactionPicker, {
      props: { state: structuredClone(REACTION_STATE), disabled: false },
      attachTo: document.body,
    })
    try {
      await wrapper.get("button.trigger").trigger("click")
      await vi.waitFor(() =>
        expect(document.querySelector('[role="group"][aria-label="리액션 선택"]')).not.toBeNull(),
      )
      expect(navigateToMock).not.toHaveBeenCalled()

      const choice = document.querySelector<HTMLButtonElement>('button[aria-label^="최고 선택"]')
      expect(choice).not.toBeNull()
      choice?.click()
      await nextTick()
      expect(wrapper.emitted("select")?.[0]).toEqual(["best"])
    } finally {
      wrapper.unmount()
    }
  })

  it("offers the extended reaction kinds", async () => {
    const wrapper = await mountSuspended(ReactionPicker, {
      props: { state: structuredClone(REACTION_STATE), disabled: false },
      attachTo: document.body,
    })

    await wrapper.get("button.trigger").trigger("click")
    await nextTick()
    for (const label of ["웃겨요", "축하해요", "응원해요", "주목해요", "공감해요", "잘 찍었어요", "수고했어요"]) {
      expect(document.querySelector(`button[aria-label^="${label} 선택"]`)).not.toBeNull()
    }
    const choice = document.querySelector<HTMLButtonElement>('button[aria-label^="웃겨요 선택"]')
    choice?.click()
    await nextTick()
    expect(wrapper.emitted("select")?.[0]).toEqual(["laugh"])
    wrapper.unmount()
  })

  it("shows reaction choices before asking an anonymous visitor to log in", async () => {
    const wrapper = await mountSuspended(ReactionPicker, {
      props: { state: structuredClone(REACTION_STATE), disabled: true },
      attachTo: document.body,
    })

    await wrapper.get("button.trigger").trigger("click")
    await nextTick()
    expect(document.querySelector('[role="group"][aria-label="리액션 선택"]')).not.toBeNull()
    expect(navigateToMock).not.toHaveBeenCalled()

    const choice = document.querySelector<HTMLButtonElement>('button[aria-label^="최고 선택"]')
    expect(choice).not.toBeNull()
    choice?.click()
    await vi.waitFor(() => expect(navigateToMock).toHaveBeenCalledWith({
      path: "/auth/login",
      query: { redirect: "/" },
    }))
    expect(wrapper.emitted("select")).toBeUndefined()
    wrapper.unmount()
  })

  it("shows given reactions as toggles and keeps an empty heart for likes", async () => {
    const state = structuredClone(REACTION_STATE)
    Object.assign(state.reactions, { fire: 2, laugh: 1 })
    state.myReaction = "fire"
    const wrapper = await mountSuspended(ReactionPicker, { props: { state, disabled: false } })

    const chips = wrapper.findAll("button.chip:not(.trigger)")
    expect(chips).toHaveLength(3)
    expect(chips[0]!.find("svg.heart").exists()).toBe(true)
    expect(chips.map((chip) => chip.attributes("aria-pressed"))).toEqual(["false", "false", "true"])
    expect(chips[2]!.text()).toContain("2")

    await chips[1]!.trigger("click")
    await chips[2]!.trigger("click")
    expect(wrapper.emitted("select")).toEqual([["laugh"], [null]])
    wrapper.unmount()
  })

  it("folds extra kinds but never hides the visitor's own reaction", async () => {
    const state = structuredClone(REACTION_STATE)
    Object.assign(state.reactions, { laugh: 5, fire: 4, eyes: 3, sad: 1 })
    state.myReaction = "sad"
    const wrapper = await mountSuspended(ReactionPicker, { props: { state, max: 2 } })

    expect(wrapper.findAll("button.chip:not(.trigger)").map((chip) => chip.attributes("aria-label")))
      .toEqual(["좋아요 선택, 0개", "웃겨요 선택, 5개", "슬퍼요 1개, 선택 취소"])
    expect(wrapper.get("button.trigger").text()).toBe("+2")
    wrapper.unmount()
  })

  it("opens on mouse hover and stays open when the button is then pressed", async () => {
    vi.useFakeTimers()
    const wrapper = await mountSuspended(ReactionPicker, {
      props: { state: structuredClone(REACTION_STATE) },
      attachTo: document.body,
    })
    try {
      const menu = () => document.querySelector('[role="group"][aria-label="리액션 선택"]')
      const trigger = wrapper.get("button.trigger")
      const pointer = (type: string, pointerType = "mouse") =>
        trigger.element.dispatchEvent(new PointerEvent(type, { pointerType }))

      pointer("pointerenter", "touch")
      await vi.advanceTimersByTimeAsync(300)
      expect(menu()).toBeNull()

      pointer("pointerenter")
      await vi.advanceTimersByTimeAsync(300)
      expect(menu()).not.toBeNull()

      pointer("pointerdown")
      await trigger.trigger("click")
      pointer("pointerleave")
      await vi.advanceTimersByTimeAsync(500)
      expect(menu()).not.toBeNull()
    } finally {
      wrapper.unmount()
      vi.useRealTimers()
    }
  })
})
