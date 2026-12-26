// 캔버스로 다시 저장한 JPEG에는 촬영 정보가 없다. 원본에서 필요한 항목만 골라 옮긴다.
// 원본 EXIF를 통째로 옮기지 않는 이유: 자르기 전 모습이 담긴 작은 미리보기와 촬영 위치가 함께 남는다.

type Entry = { tag: number; type: number; count: number; bytes: Uint8Array }

const TYPE_SIZE: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 }
const EXIF_POINTER = 0x8769
const PIXEL_X = 0xa002
const PIXEL_Y = 0xa003
// 제조사, 모델, 날짜, 작가, 저작권
const MAIN_TAGS = new Set([0x010f, 0x0110, 0x0132, 0x013b, 0x8298])
// 노출, 조리개, 감도, 촬영 시각, 노출 보정, 측광, 플래시, 초점 거리, 렌즈
const SHOOTING_TAGS = new Set([
  0x829a, 0x829d, 0x8822, 0x8827, 0x9003, 0x9011, 0x9204, 0x9207, 0x9209, 0x920a, 0xa405, 0xa433,
  0xa434,
])
const MAX_VALUE = 1024

const findTiff = (jpeg: Uint8Array) => {
  if (jpeg[0] !== 0xff || jpeg[1] !== 0xd8) return null
  let offset = 2
  while (offset + 4 <= jpeg.length && jpeg[offset] === 0xff) {
    const marker = jpeg[offset + 1]!
    if (marker === 0xda || marker === 0xd9) return null
    const length = (jpeg[offset + 2]! << 8) | jpeg[offset + 3]!
    if (length < 2) return null
    const body = jpeg.subarray(offset + 4, offset + 2 + length)
    if (marker === 0xe1 && String.fromCharCode(...body.subarray(0, 6)) === "Exif\0\0") {
      return body.subarray(6)
    }
    offset += 2 + length
  }
  return null
}

const readEntries = (tiff: Uint8Array, offset: number, little: boolean): Entry[] => {
  const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength)
  if (offset < 8 || offset + 2 > tiff.length) return []
  const entries: Entry[] = []
  const total = view.getUint16(offset, little)
  for (let i = 0; i < total; i++) {
    const at = offset + 2 + i * 12
    if (at + 12 > tiff.length) break
    const type = view.getUint16(at + 2, little)
    const count = view.getUint32(at + 4, little)
    const length = (TYPE_SIZE[type] ?? 0) * count
    if (length < 1 || length > MAX_VALUE) continue
    const from = length > 4 ? view.getUint32(at + 8, little) : at + 8
    if (from + length > tiff.length) continue
    entries.push({
      tag: view.getUint16(at, little),
      type,
      count,
      bytes: tiff.slice(from, from + length),
    })
  }
  return entries
}

const directorySize = (entries: Entry[]) =>
  6 +
  entries.length * 12 +
  entries.reduce((sum, { bytes }) => sum + (bytes.length > 4 ? bytes.length + (bytes.length % 2) : 0), 0)

const writeEntries = (target: Uint8Array, offset: number, entries: Entry[], little: boolean) => {
  const view = new DataView(target.buffer)
  view.setUint16(offset, entries.length, little)
  let valueAt = offset + 6 + entries.length * 12
  entries.forEach(({ tag, type, count, bytes }, index) => {
    const at = offset + 2 + index * 12
    view.setUint16(at, tag, little)
    view.setUint16(at + 2, type, little)
    view.setUint32(at + 4, count, little)
    if (bytes.length <= 4) {
      target.set(bytes, at + 8)
      return
    }
    view.setUint32(at + 8, valueAt, little)
    target.set(bytes, valueAt)
    valueAt += bytes.length + (bytes.length % 2)
  })
}

const longEntry = (tag: number, value: number, little: boolean): Entry => {
  const bytes = new Uint8Array(4)
  new DataView(bytes.buffer).setUint32(0, value, little)
  return { tag, type: 4, count: 1, bytes }
}

// 편집한 JPEG에 원본의 촬영 정보를 붙인다. 옮길 것이 없으면 그대로 돌려준다.
export const copyShootingExif = (
  original: Uint8Array,
  edited: Uint8Array,
  size: { width: number; height: number },
): Uint8Array => {
  const tiff = findTiff(original)
  if (!tiff || tiff.length < 14 || edited[0] !== 0xff || edited[1] !== 0xd8) return edited
  const order = String.fromCharCode(tiff[0]!, tiff[1]!)
  if (order !== "II" && order !== "MM") return edited
  const little = order === "II"
  const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength)

  const all = readEntries(tiff, view.getUint32(4, little), little)
  const pointer = all.find((entry) => entry.tag === EXIF_POINTER)
  const shootingAt = pointer ? new DataView(pointer.bytes.buffer).getUint32(0, little) : 0
  const main = all.filter((entry) => MAIN_TAGS.has(entry.tag))
  const shooting = readEntries(tiff, shootingAt, little).filter((entry) => SHOOTING_TAGS.has(entry.tag))
  if (main.length + shooting.length < 1) return edited

  shooting.push(longEntry(PIXEL_X, size.width, little), longEntry(PIXEL_Y, size.height, little))
  main.push(longEntry(EXIF_POINTER, 0, little))
  const byTag = (a: Entry, b: Entry) => a.tag - b.tag
  main.sort(byTag)
  shooting.sort(byTag)

  const shootingOffset = 8 + directorySize(main)
  const pointerEntry = main.find((entry) => entry.tag === EXIF_POINTER)!
  new DataView(pointerEntry.bytes.buffer).setUint32(0, shootingOffset, little)

  const block = new Uint8Array(shootingOffset + directorySize(shooting))
  block.set(tiff.subarray(0, 4))
  new DataView(block.buffer).setUint32(4, 8, little)
  writeEntries(block, 8, main, little)
  writeEntries(block, shootingOffset, shooting, little)

  const length = block.length + 8
  const header = [0xff, 0xe1, length >> 8, length & 0xff, 0x45, 0x78, 0x69, 0x66, 0, 0]
  const result = new Uint8Array(edited.length + header.length + block.length)
  result.set(edited.subarray(0, 2))
  result.set(header, 2)
  result.set(block, 2 + header.length)
  result.set(edited.subarray(2), 2 + header.length + block.length)
  return result
}
