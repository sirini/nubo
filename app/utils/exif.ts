import type { BoardExif } from "~/types/board"

// GOAPI는 조리개를 100배, 노출 시간(초)을 1,000,000배한 정수로 보낸다.
const APERTURE_FACTOR = 100
const EXPOSURE_FACTOR = 1_000_000

export const formatAperture = (aperture: number) =>
  aperture > 0 ? `f/${Number((aperture / APERTURE_FACTOR).toFixed(1))}` : ""

export const formatExposure = (exposure: number) => {
  if (exposure <= 0) return ""
  const seconds = exposure / EXPOSURE_FACTOR
  return seconds >= 0.3 ? `${Number(seconds.toFixed(1))}s` : `1/${Math.round(1 / seconds)}s`
}

// 제조사 이름이 모델명에 이미 들어 있으면 한 번만 쓴다.
export const formatCamera = (exif?: Pick<BoardExif, "make" | "model"> | null) => {
  const make = exif?.make?.trim() || ""
  const model = exif?.model?.trim() || ""
  if (!make || model.toLowerCase().startsWith(make.toLowerCase())) return model || make
  return `${make} ${model}`.trim()
}

// 값이 있는 항목만 촬영 순서대로 돌려준다.
export const formatShooting = (exif?: BoardExif | null) =>
  exif
    ? [
        exif.focalLength > 0 ? `${exif.focalLength}mm` : "",
        formatAperture(exif.aperture),
        formatExposure(exif.exposure),
        exif.iso > 0 ? `ISO ${exif.iso}` : "",
      ].filter(Boolean)
    : []
