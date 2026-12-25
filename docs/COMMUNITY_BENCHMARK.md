# 다른 커뮤니티에서 가져올 기능 검토

2026-12-25에 조사했다. 아직 구현하지 않았으며, 순서는 권장 순서다.

| 순서 | 기능 | 참고한 곳 | NUBO에 맞춘 모습 | 권장 |
|---:|---|---|---|---|
| 1 | 현상금 질문과 해결됨 표시 | Stack Overflow, Discourse Solved | 질문에 내 포인트를 걸고, 채택한 답변에 포인트를 준다. 해결된 글은 목록에서 구분한다. | 먼저 |
| 2 | 다시 알림 | Reddit RemindMeBot | 글에서 "내일", "일주일 뒤", "할인 종료 전"을 고르면 알림을 보낸다. 댓글을 남길 필요가 없다. | 먼저 |
| 3 | 묻힌 글 다시 올리기 | Hacker News second-chance pool | 좋은 글인데 반응이 없으면 운영자나 높은 레벨 회원이 첫 화면에 한 번 더 올린다. | 먼저 |
| 4 | 이유를 적는 감사 | Tildes의 Exemplary 표시 | `도움됐어요`에 한 줄 이유를 적을 수 있고, 이유는 댓글 쓴 사람만 본다. | 다음 |
| 5 | 예약 질의응답 | Reddit AMA | 시작 시각을 정해 두고 관심 있는 회원에게 하루 전과 직전에 알린다. | 회원이 늘면 |
| 6 | 댓글 반응 수 잠시 숨기기 | Reddit | 처음 몇 시간 동안 숫자를 가려 먼저 쓴 댓글에 쏠리지 않게 한다. | 회원이 늘면 |

- 1번은 포인트를 쓸 곳을 만든다. 지금은 AI 도우미, 유료 게시판과 다운로드가 대부분이다. 스스로 채택하거나 부계정에 몰아주는 일을
  막아야 하므로 신규 계정 제한과 하루 한도가 필요하다.
- 3번은 글이 적은 사이트에서도 바로 쓸모가 있다.
- 거래 횟수 표시는 r/hardwareswap 방식과 비슷한 거래 확인과 후기가 이미 있다.
- 반대 표시로 글을 내리는 방식과 자동 규칙으로 새 회원의 글을 지우는 방식은 권하지 않는다. 회원이 적을 때 새 사람을 쫓아낸다.

참고: [Stack Overflow 현상금](https://stackoverflowteams.com/help/bounty), [Discourse Solved](https://meta.discourse.org/t/discourse-solved-plugin/30155),
[RemindMeBot 사용법](https://kiwix.lema.org/wikihow_en_maxi_2023-03/Use-the-Remind-Me-Bot-on-Reddit), [HN second-chance pool](https://news.ycombinator.com/item?id=26998308),
[Tildes 댓글 표시](https://docs.tildes.net/instructions/commenting-on-tildes), [Reddit AMA 도구](https://techcrunch.com/2024/05/14/reddit-new-ask-me-anything-features)
