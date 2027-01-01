export type Pixels = { width: number; height: number }
export type BodyPhoto = { src: string; alt?: string; pixels?: Pixels }

// 방금 올린 사진의 크기. 본문에 함께 적어 두면 사진을 받기 전에 자리가 잡혀 글이 밀리지 않는다.
const known = new Map<string, Pixels>()

export const photoPixels = (src: string) => known.get(src) ?? null

/** 저장한 이름에 적힌 가로(-w<가로>.webp)와 원본의 비율로 크기를 구한다. 읽을 수 없는 그림은 적지 않는다. */
export const rememberPixels = async (src: string, file?: File) => {
  const width = Number(/-w(\d{1,5})\.webp$/.exec(src)?.[1])
  if (!width || !file) return
  try {
    const picture = await createImageBitmap(file)
    known.set(src, { width, height: Math.max(1, Math.round((width * picture.height) / picture.width)) })
    picture.close()
  } catch {
    // 크기를 몰라도 사진은 그대로 보인다.
  }
}
