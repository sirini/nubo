import { describe, expect, it } from "vitest"
import { exposureScales } from "../../app/utils/exposureScale"
import { histogramPath, luminanceBins } from "../../app/utils/histogram"

const exif = {
  make: "SONY", model: "ILCE-7M4", aperture: 800, iso: 100, focalLength: 24,
  exposure: 1250, width: 7008, height: 4672, date: 0,
}

describe("exposure scales", () => {
  it("places each value on its engraved stop", () => {
    const scales = exposureScales(exif)
    expect(scales.map((scale) => scale.key)).toEqual(["focal", "aperture", "shutter", "iso"])
    expect(scales.map((scale) => scale.value)).toEqual(["24mm", "f/8", "1/800s", "ISO 100"])
    for (const scale of scales) {
      const tick = scale.ticks.find((item) => Math.abs(item.at - scale.at) < 0.03)
      if (scale.key !== "shutter") expect(tick, scale.key).toBeDefined()
      expect(scale.at).toBeGreaterThan(0)
      expect(scale.at).toBeLessThan(1)
    }
    const aperture = scales[1]!
    expect(aperture.ticks.find((tick) => tick.label === "8")!.at).toBeCloseTo(aperture.at, 5)
  })

  it("runs slow to fast and keeps out-of-range values on the scale", () => {
    const [slow] = exposureScales({ ...exif, aperture: 0, iso: 0, focalLength: 0, exposure: 30_000_000 })
    const [fast] = exposureScales({ ...exif, aperture: 0, iso: 0, focalLength: 0, exposure: 31 })
    expect(slow!.at).toBeLessThan(0.1)
    expect(fast!.at).toBe(1)
    expect(slow!.ticks[0]!.label).toBe("30″")
  })

  it("leaves out values the camera did not record", () => {
    expect(exposureScales({ ...exif, aperture: 0, exposure: 0 }).map((scale) => scale.key)).toEqual(["focal", "iso"])
    expect(exposureScales(null)).toEqual([])
  })
})

describe("photo histogram", () => {
  it("counts pixels by brightness", () => {
    const pixels = [0, 0, 0, 255, 255, 255, 255, 255, 255, 255, 255, 255]
    expect(luminanceBins(pixels, 4)).toEqual([1, 0, 0, 2])
  })

  it("draws a closed shape and nothing for an empty image", () => {
    expect(histogramPath([1, 0, 4], 10)).toBe("M0 10 L0 5.00 L1 5.00 L1 10.00 L2 10.00 L2 0.00 L3 0.00 L3 10 Z")
    expect(histogramPath([0, 0], 10)).toBe("")
  })
})
