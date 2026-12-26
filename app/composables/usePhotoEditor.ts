import type { PhotoEdit } from "~/utils/photo"

export type PhotoShape = "circle" | "free"
type PhotoRequest = {
  id: number
  source: File
  shape: PhotoShape
  previous: PhotoEdit | null
  finish: (result: { file: File; edit: PhotoEdit } | null) => void
}

// 브라우저에서 사용자가 누를 때만 바뀌므로 서버 렌더링 사이에 섞이지 않는다.
const request = shallowRef<PhotoRequest | null>(null)
// 다시 편집할 때 이미 잘린 사진이 아니라 처음 사진에서 이어서 고치도록 기억한다.
let lastId = 0
const history = new WeakMap<File, { source: File; edit: PhotoEdit }>()

export const usePhotoEditor = () => {
  // 움직이는 GIF와 벡터 그림은 편집하면 원래 성질을 잃는다.
  const canEditPhoto = (file: File) =>
    file.type.startsWith("image/") && !["image/gif", "image/svg+xml"].includes(file.type)

  // 편집 창을 열고 결과를 기다린다. 취소하면 null, 바꾼 것이 없으면 처음 파일을 돌려준다.
  const editPhoto = (target: File, shape: PhotoShape = "free") => {
    const file = toRaw(target)
    request.value?.finish(null)
    const past = history.get(file)
    return new Promise<File | null>((resolve) => {
      const current: PhotoRequest = {
        id: ++lastId,
        source: past?.source ?? file,
        shape,
        previous: past?.edit ?? null,
        finish: (result) => {
          if (request.value === current) request.value = null
          if (result && result.file !== current.source) {
            history.set(result.file, { source: current.source, edit: result.edit })
          }
          resolve(result?.file ?? null)
        },
      }
      request.value = current
    })
  }

  return { canEditPhoto, editPhoto, photoRequest: request }
}
