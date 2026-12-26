// RGBA 픽셀을 밝기(Rec. 709)별 칸으로 센다.
export const luminanceBins = (pixels: ArrayLike<number>, binCount: number) => {
  const bins = new Array<number>(binCount).fill(0)
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    const luminance = 0.2126 * pixels[i]! + 0.7152 * pixels[i + 1]! + 0.0722 * pixels[i + 2]!
    bins[Math.min(binCount - 1, Math.floor((luminance / 256) * binCount))]!++
  }
  return bins
}

// 칸마다 폭이 1인 채워진 도형의 SVG path. 한두 칸에 몰린 사진도 모양이 보이도록 제곱근으로 누른다.
export const histogramPath = (bins: number[], height: number) => {
  const peak = Math.sqrt(Math.max(...bins, 0))
  if (!peak) return ""
  const points = bins.map((count, index) => {
    const y = (height - (Math.sqrt(count) / peak) * height).toFixed(2)
    return `L${index} ${y} L${index + 1} ${y}`
  })
  return `M0 ${height} ${points.join(" ")} L${bins.length} ${height} Z`
}
