# NUBO v2 스킨 구조 & 내 사이트 맞춤 개조 가이드

그누보드나 라이믹스에서 `skin/board/basic` 폴더를 복사해 나만의 게시판을 만들어 보신 분이라면 NUBO v2의 스킨 구조를 금방 이해하실 수 있습니다.

**핵심 원칙**:
- **백엔드(`goapi`)는 수정할 필요가 없습니다.**
- NUBO의 코어 로직(`app/stores/`, `app/composables/`, `app/providers/`)도 그대로 두세요.
- **내 사이트에 맞는 디자인과 화면 개조는 `app/skins/` 안에 나만의 스킨 폴더를 추가하거나 복제해서 작업**하는 것이 가장 안전하며, 향후 NUBO 업데이트 시 충돌도 최소화됩니다.

---

## 1. PHP 스킨과 NUBO 스킨의 대응 관계

| 역할 | 그누보드 / 라이믹스 | **NUBO v2 (`app/skins/`)** |
| :--- | :--- | :--- |
| 전체 헤더·푸터·사이드바 | `head.php`, `tail.php`, 레이아웃 | `nubo-minimal-layout` (`Layout.vue`) |
| 약관 변경·소식 받기 안내 카드 | 팝업 레이어 | 레이아웃 스킨의 `Notice.vue` (없으면 미니멀의 카드) |
| 메인 첫 화면 | `index.php` | `nubo-minimal-home` / `nubo-minimal-sensta-home` (`Home.vue`) |
| 일반 게시판 | `skin/board/basic/` | `nubo-minimal-board` (`DefaultList/View/Write/Modify.vue`) |
| 블로그형 게시판 | 블로그 스킨 | `nubo-minimal-blog` (`BlogList/View/Write/Modify.vue`) |
| 사진 갤러리 | 갤러리 스킨 | `nubo-minimal-gallery` (`GalleryList/View/Write/Modify.vue`) |
| 뉴스·매거진 게시판 | 웹진 스킨 | `nubo-minimal-news-board` |
| 중고거래 게시판 | 장터 스킨 | `nubo-minimal-trade` (`TradeList/View/Write/Modify.vue`) |
| 구매 게시판 | 알뜰구매 스킨 | `nubo-minimal-deal` (`DealList/View/Write/Modify.vue`) |
| 회원 프로필 | 회원 정보 스킨 | `nubo-minimal-profile` (`Profile.vue`) |
| 로그인 · 회원가입 | `skin/member/` | `nubo-minimal-login` (`Login/Join/Logout/ResetPassword/ChangePassword.vue`) |
| 약관 · 개인정보 | 내용관리 페이지 | `nubo-minimal-privacy` (`Privacy.vue`) |
| 404 / 500 오류 | 에러 페이지 | `nubo-minimal-error` (`Error.vue`) |
| 관리자 콘솔 | `adm/` | `nubo-minimal-admin` (`Admin.vue`, `Dashboard.vue`, `Ai.vue`, `System.vue` 등) |

### 안내 카드의 모양 바꾸기

레이아웃 스킨 폴더에 `Notice.vue`를 두면 약관 변경과 소식 받기 안내가 그 모양으로 뜹니다. 무엇을 언제 알릴지는 NUBO가 정하고 스킨은 틀만 그립니다. `title`과 `closeLabel`을 props로 받고, 본문은 기본 슬롯, 단추는 `actions` 슬롯에 넣고, 닫기 단추에서 `close`를 알립니다. `nubo-bbs-layout/Notice.vue`를 복사해 시작하세요.

### 함께 제공하는 스킨 세트

기본 미니멀 계열 외에 성격이 뚜렷한 네 세트가 들어 있습니다. 레이아웃이 색과 글꼴을 정하므로 **레이아웃부터 바꾸고** 나머지를 고르세요. 관리 화면의 스킨 관리에 있는 "한 계열로 맞추기"는 레이아웃과 이름 앞부분이 같은 스킨(`nubo-bbs-*`)을 한 번에 고릅니다.

| 세트 | 어울리는 곳 | 화면 스킨 | 그 밖의 스킨 |
| :--- | :--- | :--- | :--- |
| **블록** | 여러 종류의 게시판을 함께 쓰는 커뮤니티 | `nubo-block-layout`, `nubo-block-home`, `nubo-block-board`, `nubo-block-blog` | 없음 (미니멀 스킨이 블록의 색으로 표시됩니다) |
| **전시실** | 사진 커뮤니티 | `nubo-exhibit-layout`, `nubo-exhibit-home`, `nubo-exhibit-gallery` | 없음 |
| **폴리오** | 사진을 크게 보여 주고 촬영 값을 읽는 사진 커뮤니티 | `nubo-folio-layout`, `nubo-folio-home`, `nubo-folio-gallery` | `nubo-folio-login`, `nubo-folio-profile`, `nubo-folio-privacy`, `nubo-folio-error`, `nubo-folio-admin` |
| **픽셀** | 글이 많은 게시판 커뮤니티, 개발 도구 소개 | `nubo-bbs-layout`, `nubo-bbs-home`, `nubo-bbs-board` | `nubo-bbs-login`, `nubo-bbs-profile`, `nubo-bbs-privacy`, `nubo-bbs-error`, `nubo-bbs-admin` |

폴리오와 픽셀은 방문자가 보는 화면부터 운영자만 보는 관리 화면까지 한 가지 디자인 언어로 이어집니다. 이 스킨들은 틀만 새로 그리고 기능은 함께 쓰는 부품에서 가져오므로, 새 계열을 만들 때도 같은 방법을 쓰면 됩니다.

| 스킨 | 스킨이 그리는 것 | 가져다 쓰는 부품 |
| :--- | :--- | :--- |
| 인증 (`Login`, `Join`, `Logout`, `ResetPassword`, `ChangePassword`) | 제목과 둘레 | `~/components/auth/Auth*Form.vue`, 가입 단계는 `useJoinFlow()` |
| 프로필 (`Profile.vue`) | 이름, 소개, 단추가 있는 머리 부분 | `~/components/profile/ProfileEditSheet.vue`, `ProfileBlockDialog.vue`, `ProfileTabs.vue`와 `User*Card`, `ItemShelf` |
| 정책 (`Privacy.vue`) | 문서 둘레와 제목 모양 | `~/components/legal/LegalDocument.vue`. 약관·개인정보처리방침·면책 고지가 모두 이 스킨으로 열리며 어느 문서인지는 `kind` prop으로 받습니다 |
| 오류 (`Error.vue`) | 화면 전체 | 레이아웃 밖에서 열리므로 색과 글꼴을 파일 안에서 직접 정합니다 |
| 관리 화면 (`Admin.vue`) | 메뉴와 머리줄 | 메뉴는 `useAdminMenu(menu)`. `Dashboard.vue` 같은 메뉴별 화면이 없으면 미니멀 스킨의 화면이 열립니다 |

`nubo-block-hub-home`은 블록 홈에 NUBO 소개를 얹은 nubohub.org용 홈입니다. 홈 스킨 폴더에 `Install.vue`가 있으면 `/install` 주소와 메뉴가 생기고, 없으면 404입니다. 같은 폴더의 `installLinks.ts`로 머리줄의 "시작하기"에 모을 곳을 정할 수 있습니다(픽셀 레이아웃). 블록 레이아웃은 메뉴 순서대로 게시판에 짙은 회색·중간 회색·옅은 회색·파랑을 배정하고, 스킨은 이를 `--board`(현재 게시판)와 `--board-<게시판 id>` 변수로 읽습니다.

`nubo-bbs-hub-home`은 픽셀 홈에 NUBO 소개(속도 비교, 설치 마법사 맛보기, 운영 중인 사이트, 기능 목록)와 `/install`을 얹은 nubohub.org용 홈입니다.

세트마다 고유한 장치가 있습니다.

- **폴리오 (그 밖의 화면)**: 로그인과 가입은 카드 대신 파인더의 프레임 선 안에 두고 가입 단계를 눈금 위의 빨간 지표로 가리킵니다. 프로필은 작가 소개 쪽, 정책은 판권 쪽, 오류는 빈 컷 한 장, 관리 화면의 현재 메뉴는 빨간 지표입니다.
- **픽셀 (그 밖의 화면)**: 로그인, 프로필 머리 부분, 오류는 줄무늬 제목줄이 달린 창이며 오류 화면은 `1`·`2`로 이동합니다. 관리 화면의 메뉴는 번호 메뉴이고 현재 메뉴는 글자와 바탕을 뒤집어 보여 줍니다. 모서리는 각지게 둡니다(`--radius: 0`).
- **폴리오**: 사진 둘레를 흰 종이, 회색 벽, 암실로 바꿉니다(머리말의 단추나 `L` 키, `nubo-folio-wall` 쿠키와 `<html data-folio-wall>`). 유채색은 `--dot` 하나이며 현재 메뉴, 촬영 값, 좋아요만 가리킵니다. 갤러리 목록은 `크게`와 `밀착 인화`를 고르고, 사진 보기에서는 `I`로 정보를 접고 `J`·`K`로 앞뒤 글을 엽니다.
- **픽셀**: v2.3.0까지 "파란 화면"이었던 계열이며 폴더 이름은 그대로 `nubo-bbs-*`입니다. 유채색 없이 종이색, 먹색, 회색만 쓰고 지금 있는 자리는 글자와 바탕을 뒤집어 보여 줍니다. 창은 `.bbs-window`와 `.bbs-titlebar`, 점무늬 바탕은 `.bbs-desk`, 가리키면 뒤집히는 줄은 `.bbs-row`, 밝은 화면에서도 어두운 단말기는 `.bbs-screen`으로 만듭니다. 16×16 아이콘은 `app/utils/pixelIcons.ts`에 점으로 그려 두었고 `PixelIcon.vue`로 16의 배수 크기로 씁니다. `/`나 `Ctrl+K`로 여는 명령줄은 번호, `go <게시판>`, 검색어를 받습니다(`app/utils/bbsCommand.ts`). 게시판 목록은 `j`·`k`·`Enter`로 읽습니다. 제목 글꼴 Galmuri11은 11px의 배수(22, 33, 44)로만 씁니다.

두 사진 스킨이 함께 쓰는 부품은 `app/components/gallery`에 있습니다. `ExposureScales.vue`는 초점 거리, 조리개, 셔터, 감도를 렌즈 눈금 위에 표시하고, `PhotoHistogram.vue`는 화면에 나온 사진의 밝기 분포를 브라우저에서 계산합니다.

---

## 2. 스킨 폴더의 필수 구조 (`skin.json` + 엔트리 `.vue`)

NUBO는 `app/skins/*/skin.json`을 자동으로 스캔해 관리자 화면의 스킨 목록에 등록합니다. 별도의 설정 파일에 스킨을 수동 등록할 필요가 없습니다.

```text
app/skins/my-photo-board/
├── skin.json                # 스킨 메타데이터 (필수)
├── preview.png              # 미리보기 이미지 (필수)
├── DefaultList.vue          # 게시판 목록 엔트리 (또는 GalleryList.vue / BlogList.vue)
├── DefaultView.vue          # 게시글 상세 엔트리
├── DefaultWrite.vue         # 글쓰기 엔트리
├── DefaultModify.vue        # 글수정 엔트리
└── components/              # 이 스킨 전용 하위 컴포넌트들
    ├── MyListCard.vue
    └── MyViewHeader.vue
```

### 홈 스킨에 사이트 전용 화면 추가하기

홈 스킨 폴더의 `pages/`에 `.vue` 파일을 두면 그 홈 스킨을 고른 사이트에만 주소가 생깁니다. 게시판으로 표현하기 어려운 안내서, 소개, 계산기 같은 화면에 씁니다.

| 파일 | 주소 |
| :--- | :--- |
| `pages/guide.vue` 또는 `pages/guide/index.vue` | `/guide` |
| `pages/guide/[slug].vue` | `/guide/아무이름` (`slug`를 prop으로 받음) |

메뉴에도 보이게 하려면 `skin.json`에 적습니다. NUBO가 이미 쓰는 주소(`/board`, `/item`, `/admin` 등)는 NUBO 화면이 먼저 열립니다.

```json
"menu": [{ "path": "/guide", "label": { "ko": "안내서", "en": "Guide" } }]
```

검색 엔진에 알릴 주소는 `sitemap`에 적습니다. 그 홈 스킨을 쓰는 동안 `/sitemap.xml`에 들어갑니다. 게시판과 글, 아이템은 NUBO가 알아서 넣습니다.

```json
"sitemap": ["/guide/start", { "path": "/guide", "title": "안내서", "text": "처음 온 사람을 위한 설명" }]
```

제목과 설명을 함께 적으면 AI 검색과 도우미를 위한 안내문 `/llms.txt`에도 나옵니다. 홈 스킨에서 `usePageSeo`를 부르지 않으면 첫 화면은 `NUXT_PUBLIC_SITE_*`에 적은 소개를 씁니다.

#### 전용 화면에서 순위 기록하기

게임이나 퀴즈 같은 화면은 NUBO의 기록판에 점수를 남길 수 있습니다. 게임과 모드 이름(영문 소문자, 숫자, `-`)은 스킨이 정하고, 회원마다 가장 좋은 기록 하나가 전체 순위와 이번 주 순위에 오릅니다.

| 주소 | 하는 일 |
| :--- | :--- |
| `GET /api/game/ranking?game=&mode=&period=all\|week&limit=` | 순위표 |
| `GET /api/game/mine?game=&mode=` (로그인) | 내 최고 기록과 등수, 바로 위 회원 |
| `POST /api/game/score` (로그인) | `{ game, mode, score, playMs, detail }`로 기록 올리기 |

`detail`은 순위표에 함께 보일 작은 JSON입니다. 점수가 정말 그렇게 나올 수 있는지는 GOAPI가 게임마다 다시 따지므로(`internal/services/game_rules.go`), 새 게임을 만들면 그 규칙도 함께 넣는 것이 좋습니다.

### `skin.json` 예시
```json
{
  "key": "my-photo-board",
  "name": "우리 동호회 사진 스킨",
  "version": "1.0.0",
  "author": "my-team",
  "website": "https://example.com",
  "description": "동호회 출사 후기에 맞춘 커스텀 스킨입니다.",
  "preview": "preview.png",
  "features": ["반응형 그리드", "라이트/다크"],
  "min_nubo_version": "2.0.0"
}
```
> **중요**: `skin.json`의 `"key"` 값은 반드시 **폴더 이름(`my-photo-board`)과 정확히 일치**해야 하며, 영문 소문자·숫자·`-`·`_`만 사용할 수 있습니다.

---

## 3. 스킨 안에서 데이터는 어떻게 가져오나요? (Provider / Context 계약)

그누보드에서는 `$list`, `$view` 같은 전역 PHP 변수를 바로 썼다면, NUBO에서는 **타입 안전한 Context 컴포저블**을 호출해서 데이터와 액션을 꺼내 씁니다. 덕분에 API 경로를 직접 호출할 필요가 없고, 백엔드 구조가 바뀌어도 스킨이 깨지지 않습니다.

| 영역 | 스킨에서 호출하는 컴포저블 | 주요 제공 데이터 / 함수 |
| :--- | :--- | :--- |
| **레이아웃** | `useNuboLayoutContext()` | `menus`, `isLoggedIn`, `user`, `notifications`, 검색·로그아웃 |
| **홈 화면** | `useNuboHomeContext()` | `posts`, `menus`, `search`, 최신글 무한 스크롤, 리액션 |
| **게시판 목록** | `useNuboListContext()` | `posts`, `notices`, `config`, `page`, `totalPostCount`, `canWrite`(글쓰기 버튼을 보여 줄지), 카테고리·검색 |
| **게시글 상세** | `useNuboViewContext()` | `post`, `images`, `files`, `tags`, `comments`, 리액션·댓글·삭제·이동 |
| **글쓰기 / 수정** | `useNuboWriteContext()` / `useNuboEditorContext()` | `title`, `content`, `tags`, `categories`, 임시저장·업로드·발행 |
| **프로필** | `useNuboProfileContext()` | `profileUser`, `isMe`, 활동 내역, 작품 스튜디오, 1:1 대화 |

로그인 단추는 `/auth/login`으로만 연결하면 됩니다. 보던 화면의 주소는 자동으로 붙고, 로그인이나 가입을 마치면 그 화면으로 돌아옵니다. 비회원에게도 댓글 칸을 보여 주려면 `CommentForm`을 로그인 여부와 관계없이 그대로 놓으세요. 쓰던 댓글은 로그인한 뒤까지 남습니다.

> **공용 에디터와 댓글 컴포넌트 재사용**:
> - 글쓰기/수정 화면에서는 `<NuboTiptapEditor>`를 그대로 배치하면 Sticky 툴바, 표, Shiki 코드, YouTube 임베드, **AI 글쓰기 코치 드로어**까지 자동으로 따라옵니다.
> - 댓글 목록에서는 `<CommentNode>`를 쓰면 다층 스레드, 20종 리액션, 업적 배지, **`도움됐어요` 감사 버튼**이 자동으로 유지됩니다.

---

목록에 놓는 사진은 `<img v-bind="coverImage(post.cover, '(min-width: 640px) 20rem, 100vw')">`처럼 씁니다. 두 번째 값은 사진이 화면에서 차지하는 폭이며, 브라우저가 이것을 보고 512, 1,024, 2,048px 가운데 필요한 크기만 받습니다. 한 장을 크게 보여 줄 때만 `getPreviewImage`를 쓰세요. 화면을 열자마자 보이는 사진은 `usePriorityImage(() => [coverImage(...)])`로 스크립트보다 먼저 받게 할 수 있습니다.

비회원에게 보내는 화면은 서버가 잠시 저장했다가 여러 방문자에게 다시 씁니다. 스킨이 서버에서 그릴 때 읽는 쿠키는 값마다 따로 저장되지만, 방문자의 IP나 브라우저 종류처럼 다른 요청 정보에 따라 달라지는 내용은 `onMounted`에서 그리세요.

## 4. 나만의 스킨 만들기 5단계 (가장 빠른 방법)

처음부터 빈 파일로 만들지 말고, 가장 비슷한 기본 스킨을 복제해서 시작하세요.

### 1단계: 기본 스킨 복제
```bash
cp -r app/skins/nubo-minimal-board app/skins/my-club-board
```

### 2단계: `skin.json` 수정
`app/skins/my-club-board/skin.json`에서 `"key"`를 `"my-club-board"`로, `"name"`과 `"description"`을 원하는 이름으로 바꿉니다.

### 3단계: 디자인·레이아웃 수정 (AI 코딩 도구 활용 강력 추천!)
`app/skins/my-club-board/` 안의 `.vue` 파일들을 원하는 대로 수정합니다.
NUBO v2의 색상은 `app/assets/css/theme.css`의 OKLCH 디자인 토큰(`bg-background`, `bg-card`, `bg-surface`, `text-foreground`, `text-muted-foreground`, `border-border`, `text-primary`)으로 통일되어 있으므로, Tailwind 유틸리티 클래스를 쓰면 라이트/다크 모드가 자동으로 자연스럽게 맞춰집니다.

> **AI 시대의 스킨 제작 팁**: 외부 마켓에서 마음에 들지 않는 스킨을 찾아 헤매는 대신, Claude/Codex/Pi 같은 AI 코딩 에이전트에게 *"app/skins/nubo-minimal-board를 복제해서 `my-club-board`라는 새 스킨을 만들고, 카드형 2열 그리드와 상단 배너를 추가해 줘"*라고 지시하면 Context 계약을 지키면서 몇 분 만에 완성도 높은 전용 스킨을 만들 수 있습니다.

### 4단계: 로컬에서 검증 및 빌드
```bash
npm run dev          # 로컬 개발 서버에서 실시간 확인
npm run typecheck    # 타입 오류 검사
npm run build        # 프로덕션 빌드
```

### 5단계: 서버 반영 및 관리자 콘솔에서 선택
1. 변경된 소스를 반영하고 프로덕션 빌드(`.output`)를 배포합니다 (`npm run build` 후 웹 프로세스 재시작, 또는 `./scripts/deploy-frontend.sh`).
2. 관리자 콘솔에 접속해 스킨을 활성화합니다:
   - **게시판 스킨**: `/admin/boards` → 해당 게시판 선택 → 스킨을 `my-club-board`로 변경 후 저장
   - **홈/레이아웃/프로필 등 전역 스킨**: `/admin/skins` → 해당 영역에서 새 스킨 선택 후 **[적용하기]** 클릭

---

## 5. 색상·폰트·브랜드만 가볍게 바꾸고 싶다면?

전체 스킨을 새로 만들지 않고 브랜드 색감이나 폰트만 바꾸고 싶을 때는 아래 두 곳만 수정하면 사이트 전체에 일괄 적용됩니다.

- **컬러 토큰(라이트/다크)**: `app/assets/css/theme.css` (`--primary`, `--background`, `--surface`, `--card` 등 OKLCH 값 조정)
- **사이트명·기본 언어**: `.env`의 `NUXT_PUBLIC_TITLE`, `NUXT_PUBLIC_DEFAULT_LOCALE` 또는 관리자 `/admin/system`
- **법적 문서(약관·개인정보처리방침·면책고지)**: `app/data/legal/*.json` (운영 주체 정보와 연락처 반영)
