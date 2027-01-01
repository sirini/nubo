// 본문에 넣은 사진은 이름에 가로 크기가 적혀 있다(<8자리>-w<가로>.webp). 가로가 1280보다 크면
// 짝인 작은 사진 <8자리>-w1024.webp도 있다. GOAPI의 SmallInsertPath와 같은 규칙이다.
const PHOTO = /^(.*\/upload\/images\/(?:\d+\/)+[0-9a-f]{8})-w(\d{1,5})\.webp$/
const SMALL = 1024
const SMALL_OVER = 1280

const photo = (src: string) => {
  const match = PHOTO.exec(src)
  const width = Number(match?.[2])
  return match && width > SMALL_OVER ? { small: `${match[1]}-w${SMALL}.webp`, width } : undefined
}

/** 작게 보여 줄 때 쓰는 사진. 짝이 없으면 받은 주소를 그대로 쓴다. */
export const smallBodyPhoto = (src: string) => photo(src)?.small ?? src

/**
 * 정제한 본문의 사진에 작은 짝을 알려, 화면에 필요한 크기만 받게 한다.
 * 정제한 HTML은 글자 속의 <를 &lt;로, 속성 속의 "를 &quot;로 적으므로 진짜 그림 태그만 걸린다.
 */
export const withPhotoSizes = (html: string) =>
  html.includes("/upload/images/")
    ? html.replace(/(<img\b(?: [a-z-]+="[^"]*")*? )src="([^"]+)"/g, (whole, head: string, src: string) => {
        const found = photo(src)
        return found
          ? `${head}srcset="${found.small} ${SMALL}w, ${src} ${found.width}w" sizes="(min-width: 896px) 896px, 100vw" src="${src}"`
          : whole
      })
    : html
