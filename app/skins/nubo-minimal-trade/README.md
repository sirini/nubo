# 기본 거래 스킨 만들기

이 폴더에는 거래 목록·상세·글쓰기 화면의 배치만 있다. 다른 스킨을 import하지 않으며, NUBO가
제공하는 거래 store, 게시판 provider, `app/components`의 공용 컴포넌트만 사용한다.

## 파일 지도

- `TradeList.vue`: 상품 카드 목록. 조건 필터(`TradeFilterBar`)는 주소의 query에 남는다.
- `TradeView.vue`: 상품 사진, 가격·상태·거래 정보, 판매자 평판, 구매자 지정과 거래 확인
- `TradeWrite.vue`, `TradeModify.vue`: 거래 작성·수정 엔트리
- `components/TradeEditor.vue`: 공용 `PostEditorForm`에 거래 필드를 끼운다
- `components/TradeFields.vue`: 가격·상품 상태·거래 방법 입력

거래 기능은 `app/components/trade`에 있다. 찜과 대화(`TradeBuyerActions`), 상태 변경과 구매자 지정
(`TradeSellerTools`), 거래 확인과 후기(`TradeContractPanel`), 중개 책임 안내(`TradeSafetyNotice`)를
스킨에서 그대로 배치하면 된다. 문구는 `app/locales`의 `trade`에 있다.

`useNuboListContext()`는 게시판 설정·글 목록·검색·페이지 이동을, `useNuboViewContext()`는 현재
글·권한·댓글·좋아요·첨부 동작을 제공한다. `useNuboWriteContext()`와
`useNuboEditorContext()`는 제목·본문·태그·업로드·제출 상태를 제공한다. 거래 전용 상품 상태는
`useTradeStore()`에서 읽고 검증한다.

다른 스킨 폴더를 import하면 숨은 설치·버전 의존성이 생기므로 허용하지 않는다. 여러 스킨이
공유해도 되는 경계는 NUBO의 provider, store, 타입과 `app/components`의 플랫폼 UI까지다.

거래글 본문은 플랫폼 공용 `PostEditorForm` 안의 `NuboTiptapEditor`를 사용한다. 스킨에서 에디터를 복제하지 않으며
사용법은 `docs/SKIN_EDITOR.md`를 따른다.

폴더를 복사한 뒤 `skin.json`의 `key`, 이름·버전·제작자 정보를 바꾸고 `npm run lint`,
`npm run typecheck`, `npm run build`로 확인한다.
