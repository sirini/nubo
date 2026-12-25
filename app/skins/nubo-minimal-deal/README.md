# 구매 게시판 스킨

스킨 키와 코드의 `deal`은 이미 저장된 설정과 API를 위해 그대로 둔다.

판매 링크를 가격·할인율·종료일과 함께 나누는 게시판(`Deal`)의 기본 스킨이다. 결제나 주문은 다루지 않는다.

- `DealList.vue`, `components/DealRow.vue`: 할인율과 가격이 먼저 보이는 목록
- `DealView.vue`: 구매 정보와 공식 소개, 본문, 댓글
- `DealWrite.vue`, `DealModify.vue`: 공용 `PostEditorForm`에 `DealFields`를 끼운다

공용 컴포넌트는 `app/components/deal`에 있다. 스킨을 새로 만들 때도 구매 링크에는
`rel="sponsored nofollow noopener"`를, 제휴 링크에는 눈에 보이는 안내 문구를 유지한다. 외부 대표
이미지는 저장하지 않고 원래 주소를 쓰므로 `referrerpolicy="no-referrer"`를 붙인다.
