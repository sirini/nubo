import { describe, expect, it } from "vitest"
import { formatCamera, formatExposure, formatShooting } from "../../app/utils/exif"

const exif = {
  make: "SONY", model: "ILCE-7M4", aperture: 800, iso: 100, focalLength: 24,
  exposure: 1250, width: 7008, height: 4672, date: 0,
}

describe("photo exif formatting", () => {
  it("converts GOAPI integer factors to photographic notation", () => {
    expect(formatShooting(exif)).toEqual(["24mm", "f/8", "1/800s", "ISO 100"])
    expect(formatShooting({ ...exif, aperture: 280 })[1]).toBe("f/2.8")
    expect(formatExposure(30_000_000)).toBe("30s")
  })

  it("omits values the camera did not record", () => {
    expect(formatShooting({ ...exif, aperture: 0, exposure: 0, focalLength: 0 })).toEqual(["ISO 100"])
    expect(formatShooting(null)).toEqual([])
    expect(formatCamera(null)).toBe("")
  })

  it("does not repeat a maker already present in the model", () => {
    expect(formatCamera({ make: "Canon", model: "Canon EOS 5D" })).toBe("Canon EOS 5D")
    expect(formatCamera(exif)).toBe("SONY ILCE-7M4")
  })
})
