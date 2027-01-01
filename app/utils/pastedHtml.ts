// 다른 프로그램에서 붙인 글의 글자색과 글꼴. 그대로 두면 어두운 화면에서 검은 글자가 보이지 않는다.
const LOOKS = ["color", "background", "background-color", "font-family", "font-size", "line-height"]

/** 다른 곳에서 복사한 글에서 글자색, 배경색, 글꼴을 지운다. 이 편집기에서 복사한 글은 그대로 둔다. */
export const cleanPastedHtml = (html: string) => {
  if (!/style=|color=|<font/i.test(html) || html.includes("data-pm-slice")) return html
  const page = new DOMParser().parseFromString(html, "text/html")
  for (const element of page.querySelectorAll<HTMLElement>("[style], [color], [bgcolor], [face]")) {
    for (const name of LOOKS) element.style.removeProperty(name)
    for (const name of ["color", "bgcolor", "face"]) element.removeAttribute(name)
    if (!element.getAttribute("style")) element.removeAttribute("style")
  }
  return page.body.innerHTML
}
