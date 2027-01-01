import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import {
  applyPhotoTone,
  autoPhotoTone,
  cropRect,
  cropSize,
  dragPhotoHandle,
  flipPhotoEdit,
  isPhotoEdited,
  maxPhotoZoom,
  newPhotoEdit,
  outputPhotoSize,
  rotatePhotoEdit,
  settlePhotoEdit,
  type PhotoEdit,
} from "../../app/utils/photo"
import { copyShootingExif } from "../../app/utils/photoExif"

const size = { width: 4000, height: 3000 }

// 자를 영역의 네 모서리가 모두 원본 안에 있는지 따로 계산해 확인한다.
const corners = (edit: PhotoEdit) => {
  const rect = cropRect(edit, size)
  const angle = ((edit.quarter * 90 + edit.tilt) * Math.PI) / 180
  return [
    [rect.left, rect.top],
    [rect.right, rect.top],
    [rect.left, rect.bottom],
    [rect.right, rect.bottom],
  ].map(([x = 0, y = 0]) => ({
    x: Math.abs(x * Math.cos(angle) + y * Math.sin(angle)),
    y: Math.abs(-x * Math.sin(angle) + y * Math.cos(angle)),
  }))
}
const isInside = (edit: PhotoEdit) =>
  corners(edit).every(({ x, y }) => x <= size.width / 2 + 0.1 && y <= size.height / 2 + 0.1)

describe("photo crop geometry", () => {
  it("starts with the whole photo, or the largest centered square for a profile", () => {
    const whole = newPhotoEdit(size)
    expect(cropSize(whole, size)).toEqual({ width: 4000, height: 3000 })
    expect(isPhotoEdited(whole, size)).toBe(false)
    expect(cropSize(newPhotoEdit(size, 1), size)).toEqual({ width: 3000, height: 3000 })
  })

  it("never lets the crop leave the photo", () => {
    for (const quarter of [0, 1, 2, 3]) {
      for (const tilt of [-20, -7.5, 0, 12]) {
        for (const aspect of [1, 4 / 3, 9 / 16, 5]) {
          for (const zoom of [0.2, 1, 2.5, 99]) {
            const edit = settlePhotoEdit(
              { ...newPhotoEdit(size, aspect), quarter, tilt, zoom, cx: 9000, cy: -9000 },
              size,
            )
            expect(isInside(edit)).toBe(true)
            expect(edit.zoom).toBeGreaterThanOrEqual(1)
            expect(edit.zoom).toBeLessThanOrEqual(maxPhotoZoom(edit, size))
          }
        }
      }
    }
  })

  it("gives the crop back when the tilt is undone", () => {
    const edit = settlePhotoEdit({ ...newPhotoEdit(size), tilt: 15 }, size)
    expect(cropSize(edit, size).width).toBeLessThan(4000)
    expect(cropSize(settlePhotoEdit({ ...edit, tilt: 0 }, size), size).width).toBeCloseTo(4000)
  })

  it("returns to the same crop after four turns or two flips", () => {
    const edit = settlePhotoEdit({ ...newPhotoEdit(size, 1), tilt: 5, zoom: 2, cx: 300, cy: -200 }, size)
    const turned = [1, 2, 3, 4].reduce((value) => rotatePhotoEdit(value), edit)
    const flipped = flipPhotoEdit(flipPhotoEdit(edit))
    for (const result of [turned, flipped]) {
      expect(result.quarter).toBe(edit.quarter)
      expect(result.cx).toBeCloseTo(edit.cx)
      expect(result.cy).toBeCloseTo(edit.cy)
      expect(result.aspect).toBeCloseTo(edit.aspect)
    }
  })

  it("moves only the dragged edge and stops at the photo border", () => {
    const edit = newPhotoEdit(size)
    const start = cropRect(edit, size)
    const cropped = dragPhotoHandle(edit, size, start, "e", -1000, 0, null)
    expect(cropRect(cropped, size)).toMatchObject({ left: -2000, right: 1000, top: -1500, bottom: 1500 })
    const over = dragPhotoHandle(cropped, size, cropRect(cropped, size), "e", 99999, 0, null)
    expect(cropRect(over, size).right).toBeCloseTo(2000, 0)
    expect(cropRect(over, size).left).toBeCloseTo(-2000, 0)
    const corner = dragPhotoHandle(cropped, size, cropRect(cropped, size), "se", 99999, -500, null)
    expect(cropRect(corner, size).right).toBeCloseTo(2000, 0)
    expect(cropRect(corner, size).bottom).toBeCloseTo(1000, 0)
  })

  it("keeps a fixed ratio while a corner is dragged", () => {
    const edit = newPhotoEdit(size, 1)
    const next = dragPhotoHandle(edit, size, cropRect(edit, size), "se", -600, -100, 1)
    const crop = cropSize(next, size)
    expect(crop.width).toBeCloseTo(2400)
    expect(crop.height).toBeCloseTo(2400)
    expect(cropRect(next, size).left).toBeCloseTo(-1500)
  })

  it("limits the saved size without enlarging small crops", () => {
    expect(outputPhotoSize(newPhotoEdit(size, 1), size, 1024)).toEqual({ width: 1024, height: 1024 })
    const small = { width: 300, height: 200 }
    expect(outputPhotoSize(newPhotoEdit(small), small)).toEqual(small)
    const huge = { width: 8000, height: 6000 }
    const output = outputPhotoSize(newPhotoEdit(huge), huge)
    expect(output.width * output.height).toBeLessThanOrEqual(16_010_000)
    expect(output.width / output.height).toBeCloseTo(4 / 3, 2)
  })
})

describe("photo tone", () => {
  const none = { brightness: 0, contrast: 0, saturation: 0, warmth: 0 }
  const pixel = (...rgb: number[]) => new Uint8ClampedArray([...rgb, 255])

  it("leaves pixels alone at zero and keeps black, white and alpha when brightened", () => {
    const same = pixel(12, 130, 240)
    applyPhotoTone(same, none)
    expect([...same]).toEqual([12, 130, 240, 255])
    const ends = new Uint8ClampedArray([0, 0, 0, 40, 255, 255, 255, 255])
    applyPhotoTone(ends, { ...none, brightness: 60 })
    expect([...ends]).toEqual([0, 0, 0, 40, 255, 255, 255, 255])
  })

  it("moves each slider in the expected direction", () => {
    const bright = pixel(100, 100, 100)
    applyPhotoTone(bright, { ...none, brightness: 50 })
    expect(bright[0]).toBeGreaterThan(100)
    const grey = pixel(200, 80, 40)
    applyPhotoTone(grey, { ...none, saturation: -100 })
    expect(Math.abs(grey[0]! - grey[2]!)).toBeLessThanOrEqual(1)
    const warm = pixel(120, 120, 120)
    applyPhotoTone(warm, { ...none, warmth: 60 })
    expect(warm[0]).toBeGreaterThan(warm[2]!)
  })

  it("brightens a dark photo automatically but barely touches a balanced one", () => {
    const ramp = (from: number, to: number) => {
      const data = new Uint8ClampedArray(400 * 4)
      for (let i = 0; i < 400; i++) data.fill(from + ((to - from) * i) / 399, i * 4, i * 4 + 3)
      for (let i = 0; i < 400; i++) data[i * 4 + 3] = 255
      return data
    }
    const dark = autoPhotoTone(ramp(5, 90))
    expect(dark.brightness).toBeGreaterThan(20)
    expect(dark.contrast).toBeGreaterThan(10)
    const balanced = autoPhotoTone(ramp(0, 255))
    expect(Math.abs(balanced.brightness)).toBeLessThan(10)
    expect(balanced.contrast).toBeLessThan(5)
    expect(autoPhotoTone(new Uint8ClampedArray(16))).toEqual(none)
  })
})

describe("shooting information", () => {
  // 제조사, 방향, 촬영 정보, 위치(GPS), 작은 미리보기를 모두 가진 JPEG을 만든다.
  const makeJpeg = (little: boolean) => {
    const tiff = new Uint8Array(220)
    const view = new DataView(tiff.buffer)
    tiff.set(little ? [0x49, 0x49] : [0x4d, 0x4d])
    view.setUint16(2, 42, little)
    view.setUint32(4, 8, little)
    const entry = (at: number, tag: number, type: number, count: number, value: number) => {
      view.setUint16(at, tag, little)
      view.setUint16(at + 2, type, little)
      view.setUint32(at + 4, count, little)
      if (type === 3) view.setUint16(at + 8, value, little)
      else view.setUint32(at + 8, value, little)
    }
    view.setUint16(8, 4, little)
    entry(10, 0x010f, 2, 6, 120)
    entry(22, 0x0112, 3, 1, 6)
    entry(34, 0x8769, 4, 1, 70)
    entry(46, 0x8825, 4, 1, 150)
    view.setUint32(58, 180, little)
    view.setUint16(70, 3, little)
    entry(72, 0x829d, 5, 1, 130)
    entry(84, 0x8827, 3, 1, 400)
    entry(96, 0xa002, 4, 1, 4000)
    tiff.set(new TextEncoder().encode("SONY!\0"), 120)
    view.setUint32(130, 28, little)
    view.setUint32(134, 10, little)
    tiff.set(new TextEncoder().encode("GPSSECRET"), 150)
    tiff.set(new TextEncoder().encode("THUMBNAIL"), 190)
    const length = tiff.length + 8
    return new Uint8Array([
      0xff, 0xd8, 0xff, 0xe1, length >> 8, length & 0xff, 0x45, 0x78, 0x69, 0x66, 0, 0, ...tiff, 0xff, 0xd9,
    ])
  }
  const edited = new Uint8Array([0xff, 0xd8, 0xff, 0xda, 1, 2, 3, 0xff, 0xd9])

  it("keeps camera values but drops location, orientation and the old preview", () => {
    for (const little of [true, false]) {
      const result = copyShootingExif(makeJpeg(little), edited, { width: 1200, height: 800 })
      const text = new TextDecoder("latin1").decode(result)
      expect(text).toContain("SONY!")
      expect(text).not.toContain("GPSSECRET")
      expect(text).not.toContain("THUMBNAIL")
      expect([...result.slice(-7)]).toEqual([...edited.slice(-7)])

      const view = new DataView(result.buffer, 12)
      const tags = (at: number) =>
        Array.from({ length: view.getUint16(at, little) }, (_, i) => ({
          tag: view.getUint16(at + 2 + i * 12, little),
          at: at + 10 + i * 12,
        }))
      const main = tags(8)
      expect(main.map(({ tag }) => tag)).toEqual([0x010f, 0x8769])
      const shooting = tags(view.getUint32(main[1]!.at, little))
      expect(shooting.map(({ tag }) => tag)).toEqual([0x829d, 0x8827, 0xa002, 0xa003])
      expect(view.getUint32(shooting[2]!.at, little)).toBe(1200)
      expect(view.getUint32(shooting[3]!.at, little)).toBe(800)
      expect(view.getUint32(view.getUint32(shooting[0]!.at, little), little)).toBe(28)
    }
  })

  it("returns the edited photo unchanged when there is nothing to copy", () => {
    expect(copyShootingExif(edited, edited, size)).toBe(edited)
    expect(copyShootingExif(new Uint8Array([1, 2, 3]), edited, size)).toBe(edited)
    expect(copyShootingExif(makeJpeg(true).slice(0, 40), edited, size)).toBe(edited)
  })
})

describe("photo editor entry points", () => {
  const source = (path: string) => readFileSync(path, "utf8")

  it("offers editing in every built-in post editor", () => {
    for (const file of [
      "app/components/editor/PostAttachments.vue",
      "app/skins/nubo-minimal-board/components/MinimalBoardEditor.vue",
      "app/skins/nubo-minimal-gallery/components/MinimalGalleryEditor.vue",
      "app/skins/nubo-block-board/components/BlockBoardEditor.vue",
      "app/skins/nubo-exhibit-gallery/components/ExhibitGalleryEditor.vue",
    ]) {
      expect(source(file)).toContain("<PhotoAttachments />")
    }
    for (const file of ["app/components/editor/PostEditorForm.vue", "app/components/editor/PublishSheet.vue"]) {
      expect(source(file)).toContain("<PostAttachments ")
    }
  })

  it("does not stretch profile photos that are not square", () => {
    expect(source("app/components/ui/avatar/AvatarImage.vue")).toContain("object-cover")
  })
})
