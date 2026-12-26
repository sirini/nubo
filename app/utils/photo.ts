// 사진 편집 창의 계산을 모은다. 화면과 무관한 순수 함수만 둔다.

export type PhotoSize = { width: number; height: number }

// 자를 영역은 "돌린 사진"의 한가운데를 원점으로 하는 좌표(원본 픽셀 단위)로 다룬다.
// 크기는 저장하지 않고 비율과 확대 배율에서 구하므로, 기울기를 되돌리면 영역도 원래대로 돌아온다.
export type PhotoEdit = {
  quarter: number
  tilt: number
  flip: boolean
  aspect: number
  zoom: number
  cx: number
  cy: number
  brightness: number
  contrast: number
  saturation: number
  warmth: number
}

export type PhotoTone = Pick<PhotoEdit, "brightness" | "contrast" | "saturation" | "warmth">
export type PhotoRect = { left: number; top: number; right: number; bottom: number }
export type PhotoHandle = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw"

export const PHOTO_MAX_ZOOM = 10
export const PHOTO_MAX_TILT = 20
// 오래된 iPad의 Safari는 이보다 큰 캔버스를 빈 그림으로 만든다.
export const PHOTO_MAX_PIXELS = 16_000_000
const MIN_CROP = 32

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const radian = (edit: Pick<PhotoEdit, "quarter" | "tilt">) =>
  ((edit.quarter * 90 + edit.tilt) * Math.PI) / 180

export const newPhotoEdit = (size: PhotoSize, aspect = size.width / size.height): PhotoEdit => ({
  quarter: 0,
  tilt: 0,
  flip: false,
  aspect,
  zoom: 1,
  cx: 0,
  cy: 0,
  brightness: 0,
  contrast: 0,
  saturation: 0,
  warmth: 0,
})

// 돌린 사각형을 감싸는, 원본 방향의 반폭과 반높이
const halfExtent = (width: number, height: number, angle: number) => {
  const cos = Math.abs(Math.cos(angle))
  const sin = Math.abs(Math.sin(angle))
  return { x: (width * cos + height * sin) / 2, y: (width * sin + height * cos) / 2 }
}

// 지금 기울기에서 빈 곳 없이 자를 수 있는 가장 큰 영역
const coverCrop = (edit: PhotoEdit, size: PhotoSize): PhotoSize => {
  const half = halfExtent(edit.aspect, 1, radian(edit))
  const height = Math.min(size.width / 2 / half.x, size.height / 2 / half.y)
  return { width: height * edit.aspect, height }
}

export const cropSize = (edit: PhotoEdit, size: PhotoSize): PhotoSize => {
  const cover = coverCrop(edit, size)
  return { width: cover.width / edit.zoom, height: cover.height / edit.zoom }
}

export const maxPhotoZoom = (edit: PhotoEdit, size: PhotoSize) => {
  const cover = coverCrop(edit, size)
  return clamp(Math.min(cover.width, cover.height) / MIN_CROP, 1, PHOTO_MAX_ZOOM)
}

// 확대 배율과 위치를 사진 안으로 되돌린다.
export const settlePhotoEdit = (edit: PhotoEdit, size: PhotoSize): PhotoEdit => {
  const tilt = clamp(edit.tilt, -PHOTO_MAX_TILT, PHOTO_MAX_TILT)
  const next = { ...edit, tilt }
  next.zoom = clamp(edit.zoom, 1, maxPhotoZoom(next, size))
  const crop = cropSize(next, size)
  const angle = radian(next)
  const half = halfExtent(crop.width, crop.height, angle)
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const roomX = Math.max(0, size.width / 2 - half.x)
  const roomY = Math.max(0, size.height / 2 - half.y)
  const x = clamp(edit.cx * cos + edit.cy * sin, -roomX, roomX)
  const y = clamp(-edit.cx * sin + edit.cy * cos, -roomY, roomY)
  next.cx = x * cos - y * sin
  next.cy = x * sin + y * cos
  return next
}

// 보이는 화면 그대로 오른쪽으로 90도 돌린다.
export const rotatePhotoEdit = (edit: PhotoEdit): PhotoEdit => ({
  ...edit,
  quarter: (edit.quarter + 1) % 4,
  aspect: 1 / edit.aspect,
  cx: -edit.cy,
  cy: edit.cx,
})

// 보이는 화면 그대로 좌우를 뒤집는다.
export const flipPhotoEdit = (edit: PhotoEdit): PhotoEdit => ({
  ...edit,
  quarter: (4 - edit.quarter) % 4,
  tilt: -edit.tilt,
  flip: !edit.flip,
  cx: -edit.cx,
})

export const cropRect = (edit: PhotoEdit, size: PhotoSize): PhotoRect => {
  const crop = cropSize(edit, size)
  return {
    left: edit.cx - crop.width / 2,
    right: edit.cx + crop.width / 2,
    top: edit.cy - crop.height / 2,
    bottom: edit.cy + crop.height / 2,
  }
}

const rectInside = (rect: PhotoRect, edit: PhotoEdit, size: PhotoSize) => {
  const angle = radian(edit)
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const slack = 0.01
  return [rect.left, rect.right].every((x) =>
    [rect.top, rect.bottom].every(
      (y) =>
        Math.abs(x * cos + y * sin) <= size.width / 2 + slack &&
        Math.abs(-x * sin + y * cos) <= size.height / 2 + slack,
    ),
  )
}

// 자르기 틀의 손잡이를 끈 만큼 영역을 바꾼다. lock이 있으면 그 비율을 지킨다.
export const dragPhotoHandle = (
  edit: PhotoEdit,
  size: PhotoSize,
  start: PhotoRect,
  handle: PhotoHandle,
  dx: number,
  dy: number,
  lock: number | null,
): PhotoEdit => {
  const west = handle.includes("w")
  const north = handle.includes("n")
  let moveX = dx
  let moveY = dy
  if (lock) {
    // 비율을 지킬 때는 더 많이 끈 방향에 나머지를 맞춘다.
    const outX = dx * (west ? -1 : 1)
    const outY = dy * (north ? -1 : 1) * lock
    const grow = Math.abs(outX) > Math.abs(outY) ? outX : outY
    moveX = grow * (west ? -1 : 1)
    moveY = (grow / lock) * (north ? -1 : 1)
  }

  const moved = (ratioX: number, ratioY: number): PhotoRect => {
    const rect = { ...start }
    if (west) rect.left = Math.min(start.left + moveX * ratioX, start.right - MIN_CROP)
    if (handle.includes("e")) rect.right = Math.max(start.right + moveX * ratioX, start.left + MIN_CROP)
    if (north) rect.top = Math.min(start.top + moveY * ratioY, start.bottom - MIN_CROP)
    if (handle.includes("s")) rect.bottom = Math.max(start.bottom + moveY * ratioY, start.top + MIN_CROP)
    return rect
  }

  // 사진 밖으로 나가면 닿는 곳까지만 옮긴다.
  const reach = (make: (ratio: number) => PhotoRect) => {
    if (rectInside(make(1), edit, size)) return 1
    let inside = 0
    let outside = 1
    for (let i = 0; i < 24; i++) {
      const middle = (inside + outside) / 2
      if (rectInside(make(middle), edit, size)) inside = middle
      else outside = middle
    }
    return inside
  }

  let rect: PhotoRect
  if (lock) {
    const ratio = reach((value) => moved(value, value))
    rect = moved(ratio, ratio)
  } else {
    // 한쪽이 끝에 닿아도 다른 쪽은 계속 움직인다.
    const ratioX = reach((value) => moved(value, 0))
    rect = moved(ratioX, reach((value) => moved(ratioX, value)))
  }

  const width = rect.right - rect.left
  const aspect = lock ?? width / (rect.bottom - rect.top)
  const next = {
    ...edit,
    aspect,
    zoom: 1,
    cx: (rect.left + rect.right) / 2,
    cy: (rect.top + rect.bottom) / 2,
  }
  next.zoom = coverCrop(next, size).width / width
  return settlePhotoEdit(next, size)
}

export const isPhotoToned = (tone: PhotoTone) =>
  tone.brightness !== 0 || tone.contrast !== 0 || tone.saturation !== 0 || tone.warmth !== 0

export const isPhotoEdited = (edit: PhotoEdit, size: PhotoSize) => {
  const crop = cropSize(edit, size)
  return (
    edit.quarter !== 0 ||
    edit.tilt !== 0 ||
    edit.flip ||
    isPhotoToned(edit) ||
    Math.abs(crop.width - size.width) > 0.5 ||
    Math.abs(crop.height - size.height) > 0.5
  )
}

const toneCurve = (tone: PhotoTone, gain: number) => {
  const gamma = 2 ** (-tone.brightness / 100)
  const slope = tone.contrast > 0 ? 1 + tone.contrast / 100 : 1 + tone.contrast / 200
  const table = new Float32Array(256)
  for (let i = 0; i < 256; i++) {
    const value = Math.min(1, (i / 255) * gain) ** gamma
    table[i] = clamp((value - 0.5) * slope + 0.5, 0, 1) * 255
  }
  return table
}

// Safari는 캔버스 필터를 지원하지 않으므로 미리보기와 저장 모두 픽셀을 직접 고친다.
export const applyPhotoTone = (data: Uint8ClampedArray, tone: PhotoTone) => {
  if (!isPhotoToned(tone)) return
  const red = toneCurve(tone, 1 + (tone.warmth / 100) * 0.18)
  const green = toneCurve(tone, 1)
  const blue = toneCurve(tone, 1 - (tone.warmth / 100) * 0.18)
  const saturation = 1 + tone.saturation / 100
  for (let i = 0; i < data.length; i += 4) {
    const r = red[data[i]!]!
    const g = green[data[i + 1]!]!
    const b = blue[data[i + 2]!]!
    const luma = r * 0.2126 + g * 0.7152 + b * 0.0722
    data[i] = luma + (r - luma) * saturation
    data[i + 1] = luma + (g - luma) * saturation
    data[i + 2] = luma + (b - luma) * saturation
  }
}

// 사진의 밝기 분포를 보고 어둡거나 흐릿한 사진을 과하지 않게 고친다.
export const autoPhotoTone = (data: Uint8ClampedArray): PhotoTone => {
  const histogram = new Uint32Array(256)
  let count = 0
  let sum = 0
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3]! < 128) continue
    const luma = Math.round(data[i]! * 0.2126 + data[i + 1]! * 0.7152 + data[i + 2]! * 0.0722)
    histogram[luma]!++
    count++
    sum += luma
  }
  if (count < 1) return { brightness: 0, contrast: 0, saturation: 0, warmth: 0 }

  const percentile = (ratio: number) => {
    let seen = 0
    for (let i = 0; i < 256; i++) {
      seen += histogram[i]!
      if (seen >= count * ratio) return i / 255
    }
    return 1
  }
  const range = Math.max(0.05, percentile(0.99) - percentile(0.01))
  const mean = clamp(sum / count / 255, 0.02, 0.98)
  const gamma = Math.log(0.47) / Math.log(mean)
  return {
    brightness: clamp(Math.round(-Math.log2(gamma) * 60), -35, 45),
    contrast: clamp(Math.round((0.95 / range - 1) * 60), 0, 35),
    saturation: 8,
    warmth: 0,
  }
}

// 저장할 그림의 크기. 원본보다 키우지 않는다.
export const outputPhotoSize = (edit: PhotoEdit, size: PhotoSize, maxSide = 8192): PhotoSize => {
  const crop = cropSize(edit, size)
  const scale = Math.min(
    1,
    maxSide / Math.max(crop.width, crop.height),
    Math.sqrt(PHOTO_MAX_PIXELS / (crop.width * crop.height)),
  )
  return {
    width: Math.max(1, Math.round(crop.width * scale)),
    height: Math.max(1, Math.round(crop.height * scale)),
  }
}

// 화면 가운데가 (cx, cy)를 가리키도록 사진을 그린다.
export const drawPhoto = (
  context: CanvasRenderingContext2D,
  image: CanvasImageSource,
  size: PhotoSize,
  edit: PhotoEdit,
  view: { cx: number; cy: number; scale: number },
) => {
  const { width, height } = context.canvas
  context.setTransform(1, 0, 0, 1, 0, 0)
  context.clearRect(0, 0, width, height)
  context.imageSmoothingQuality = "high"
  context.translate(width / 2, height / 2)
  context.scale(view.scale, view.scale)
  context.translate(-view.cx, -view.cy)
  context.rotate(radian(edit))
  if (edit.flip) context.scale(-1, 1)
  context.drawImage(image, -size.width / 2, -size.height / 2, size.width, size.height)
  context.setTransform(1, 0, 0, 1, 0, 0)
}
