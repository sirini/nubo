# 다른 커뮤니티에서 가져올 기능 검토

2026-12-25에 조사했다. 아카라이브와 나무위키는 자동 접속을 막아 원문을 열지 못했고, 검색 결과에 보이는 내용만 확인했다.
포인트와 한도 같은 숫자는 지금과 다를 수 있다.

## 정리

| 기능 | 참고한 곳 | NUBO에 맞춘 모습 | 상태 |
|---|---|---|---|
| 댓글 이모티콘 | 아카라이브 아카콘, 디시인사이드 디시콘 | 회원이 묶음을 올리고 운영진이 확인해 공개한다. 포인트로 받아 댓글에 붙인다. | v2.1.0 |
| 다시 알림 | Reddit RemindMeBot | 글에서 시각을 고르면 알림을 보낸다. 댓글을 남길 필요가 없다. | v2.1.0 |
| 묻힌 글 다시 소개 | Hacker News second-chance pool | 운영자나 높은 레벨 회원이 지난 글을 첫 화면에 이틀 동안 올린다. | v2.1.0 |
| 게시판 크기를 고려한 인기글 | 아카라이브 베스트 라이브 | 게시판마다 평소 반응보다 얼마나 높은지로 고른다. 작은 게시판의 글도 첫 화면에 오른다. | 다음 후보 |
| 키워드·회원 숨기기 | 아카라이브 뮤트 | 내가 정한 낱말이나 회원의 글을 목록에서 가린다. 회원 차단은 이미 있다. | 다음 후보 |
| 이유를 적는 감사 | Tildes의 Exemplary 표시 | `도움됐어요`에 한 줄 이유를 적고, 댓글 쓴 사람만 본다. | 다음 후보 |
| 예약 질의응답 | Reddit AMA | 시작 시각을 정하고 관심 있는 회원에게 미리 알린다. | 회원이 늘면 |
| 댓글 반응 수 잠시 숨기기 | Reddit | 처음 몇 시간 동안 숫자를 가린다. | 회원이 늘면 |

Stack Overflow식 현상금 질문은 하지 않는다(제품 소유자 결정).

## 아카콘과 디시콘

- 두 곳 모두 회원이 작은 그림 묶음을 올리고 다른 회원이 받아 댓글에 쓴다. 아카콘은 100~200픽셀의 PNG·JPG·GIF다. 디시콘 안내는
  200×200픽셀, 한 장 2MB 이하, 한 묶음 10~200개다.
- 아카콘은 올리는 사람과 받는 사람이 포인트를 쓰고, 팔리면 만든 사람이 포인트를 얻는다. 나무위키에는 등록 2,000, 구입 100, 판매 90으로
  적혀 있다. 등록이 무료였을 때 장난으로 올리는 묶음이 많아 유료로 바뀌었다고 한다.
- 두 곳 모두 저작권 문제가 되풀이됐다. 디시콘은 허락 없이 올린 그림을 내릴 수 있다고 안내한다.
- 이모티콘이 소속감이나 그 커뮤니티만의 말투와 이어진다는 연구는 있다. 이모티콘 때문에 회원이 늘었다는 근거는 찾지 못했다.

NUBO에서는 이렇게 정했다.

- 등록비 대신 레벨 2 이상, 운영진 확인, 검토 대기 3개 제한으로 장난 등록을 막는다. 회원이 적은 사이트에서 2,000포인트는 너무 높은 문턱이다.
- 받을 때 50포인트를 쓰고 만든 회원이 20포인트를 얻는다. 나머지는 사라지므로 포인트가 계속 불어나지 않는다. 만든 회원은 자기 묶음을 무료로 쓴다.
- 올릴 때 직접 만들었거나 허락받았다는 확인을 받고, 신고와 내리기를 둔다. 내리면 파일을 지우고 쓴 포인트를 돌려준다.
- 이모티콘이 싫은 회원은 댓글에서 글자로 바꿔 볼 수 있다. 레벨을 0으로 두면 사이트 전체에서 꺼진다.

## 그 밖에

- 거래 횟수 표시는 r/hardwareswap 방식과 비슷한 거래 확인과 후기가 이미 있다.
- 반대 표시로 글을 내리는 방식과 자동 규칙으로 새 회원의 글을 지우는 방식은 권하지 않는다. 회원이 적을 때 새 사람을 쫓아낸다.

## 참고

- 아카라이브: [나무위키](https://namu.wiki/w/아카라이브), [더 시드 위키](https://theseed.io/w/아카라이브), 공지
  [1](https://arca.live/b/notice/30933703)·[2](https://arca.live/b/notice/27152619)·[3](https://arca.live/b/notice/23226604)
- 디시콘: [등록 안내](https://dccon.dcinside.com/guide/regist_guide), [이용 안내](https://dccon.dcinside.com/guide/use_guide),
  [나무위키](https://namu.wiki/w/디시콘)
- 이모티콘과 소속감: [Global Media Journal](https://www.westernsydney.edu.au/global-media-journal/articles/volume-18/our-rat-king-xdd),
  [Masters of Media](https://mastersofmedia.hum.uva.nl/2019/10/unfolding-twitch-vernaculars-through-emotes),
  [CU Boulder](https://www.colorado.edu/linguistics/2020/08/21/finding-communities-emojis)
- [RemindMeBot 사용법](https://kiwix.lema.org/wikihow_en_maxi_2023-03/Use-the-Remind-Me-Bot-on-Reddit), [HN second-chance pool](https://news.ycombinator.com/item?id=26998308),
  [Tildes 댓글 표시](https://docs.tildes.net/instructions/commenting-on-tildes), [Reddit AMA 도구](https://techcrunch.com/2024/05/14/reddit-new-ask-me-anything-features)
