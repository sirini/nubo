import type { BoardExif } from "~/types/board"
import { formatAperture, formatExposure } from "./exif"

// 렌즈와 카메라 다이얼에 새겨진 눈금. 한 칸이 대략 한 스톱이 되도록 로그 간격으로 놓는다.
export type ExposureScale = {
  key: "focal" | "aperture" | "shutter" | "iso"
  value: string
  // 0~1, 눈금 위에서 실제 값이 놓이는 자리
  at: number
  ticks: { label: string; at: number }[]
}

const position = (value: number, min: number, max: number) =>
  Math.min(1, Math.max(0, Math.log(value / min) / Math.log(max / min)))

const scale = (
  key: ExposureScale["key"],
  value: number,
  text: string,
  stops: number[],
  label: (stop: number) => string,
): ExposureScale => {
  const min = stops[0]! / Math.SQRT2
  const max = stops.at(-1)! * Math.SQRT2
  return {
    key,
    value: text,
    at: position(value, min, max),
    ticks: stops.map((stop) => ({ label: label(stop), at: position(stop, min, max) })),
  }
}

// GOAPI는 조리개를 100배, 노출 시간(초)을 1,000,000배한 정수로 보낸다.
export const exposureScales = (exif?: BoardExif | null): ExposureScale[] => {
  if (!exif) return []
  const scales: ExposureScale[] = []
  if (exif.focalLength > 0) {
    scales.push(scale("focal", exif.focalLength, `${exif.focalLength}mm`, [14, 24, 35, 50, 85, 135, 200, 400], String))
  }
  if (exif.aperture > 0) {
    scales.push(scale("aperture", exif.aperture / 100, formatAperture(exif.aperture), [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22], String))
  }
  if (exif.exposure > 0) {
    // 셔터 다이얼처럼 느린 쪽에서 빠른 쪽으로 놓는다. 1초보다 짧으면 분모만 적는다.
    const speed = 1_000_000 / exif.exposure
    scales.push(
      scale("shutter", speed, formatExposure(exif.exposure), [1 / 30, 1 / 4, 1, 4, 15, 60, 250, 1000, 4000], (stop) =>
        stop < 1 ? `${Math.round(1 / stop)}″` : String(stop),
      ),
    )
  }
  if (exif.iso > 0) {
    scales.push(scale("iso", exif.iso, `ISO ${exif.iso}`, [100, 200, 400, 800, 1600, 3200, 6400, 12800], String))
  }
  return scales
}
