# 커스터마이징한 내 사이트에 NUBO 최신 업데이트 반영하기

`git clone https://github.com/sirini/nubo.git`으로 NUBO를 내려받아 내 사이트에 맞게 스킨과 설정을 고쳐서 운영하던 중, **공식 NUBO 저장소에 새로운 버전이나 보안 패치가 올라왔을 때 내 수정 사항을 잃지 않고 안전하게 업데이트하는 방법**을 정리합니다.

---

## 1. 황금 원칙: 수정 위치를 격리하면 업데이트가 쉬워집니다

그누보드에서 코어 PHP 파일을 직접 수정하면 업데이트 때마다 머리가 아팠던 것과 똑같습니다. NUBO에서 업데이트 충돌을 90% 이상 피하는 방법은 아주 단순합니다.

| 작업 종류 | 권장 위치 (충돌 거의 없음) | 비권장 (업데이트 시 충돌 잦음) |
| :--- | :--- | :--- |
| **환경·도메인·키 설정** | `.env`, `.env.goapi`, `.env.deploy` (Git 추적 제외) | `nuxt.config.ts`에 하드코딩 |
| **디자인·화면 개조** | **`app/skins/my-site-*` 새 폴더 생성** | `app/skins/nubo-minimal-*` 원본 직접 수정 |
| **커뮤니티 운영 정책** | 관리자 콘솔 (`/admin/system`, `/admin/ai`, `/admin/boards`) | 백엔드/프론트 코드에 상수 직접 수정 |
| **업로드 이미지·파일** | `./upload/` 또는 `NUBO_UPLOAD_DIR` (Git 추적 제외) | `public/`에 사용자 파일 혼합 |

> `app/skins/my-site-board/`처럼 **나만의 스킨 폴더**에 작업해 두면, 공식 NUBO가 `nubo-minimal-*`나 에디터·보안·성능을 대대적으로 업데이트해도 **Git 충돌이 거의 발생하지 않습니다.**

---

## 2. 추천 Git 브랜치 전략 (`upstream` + `site` 브랜치)

처음 `git clone`을 받은 뒤 아래처럼 브랜치를 한 번만 나누어 두면 앞으로 몇 년이고 깔끔하게 업데이트할 수 있습니다.

### 최초 1회 설정
```bash
git clone https://github.com/sirini/nubo.git my-community
cd my-community

# 공식 저장소 이름을 upstream으로 구분 (선택: 내 비공개 원격 저장소를 origin으로 둘 때 매우 유용)
git remote rename origin upstream
# 내 사이트 백업용 비공개 GitHub/GitLab 저장소가 있다면 연결
# git remote add origin git@github.com:my-account/my-community.git

# 내 사이트 전용 작업 브랜치 생성
git checkout -b site
```

이제 `site` 브랜치에서 `app/skins/my-site-*` 추가, `app/assets/css/theme.css` 브랜드 컬러 조정, `app/data/legal/*.json` 약관 수정 등을 자유롭게 커밋하며 운영합니다.

---

## 3. 공식 NUBO 새 버전이 나왔을 때 업데이트 절차

### 1단계: 백업 (가장 중요!)
DB 스키마 변경이 포함된 릴리스(릴리스 노트 확인)라면 반드시 DB와 `.env`를 먼저 백업하세요.
```bash
mysqldump -u nubo -p nubo > ~/backup-nubo-$(date +%Y%m%d).sql
```

### 2단계: 공식 최신 코드 가져와서 내 `site` 브랜치에 병합
```bash
# 작업 중인 미커밋 파일이 없는지 확인
git status

# 공식 NUBO 최신 태그/main 가져오기
git fetch upstream --tags

# 특정 안정 릴리스 태그(권장) 또는 upstream/main을 내 site 브랜치에 병합
git merge v2.10.0
# (최신 개발 흐름을 그대로 따를 경우: git merge upstream/main)
```

> 만약 `theme.css`나 `app/data/legal/`처럼 내가 수정한 파일에서 충돌이 나면, 에디터에서 충돌 표시(`<<<<<<<` ~ `>>>>>>>`)를 정리한 뒤 `git add . && git commit`으로 마무리합니다. 전용 스킨 폴더(`app/skins/my-site-*`)는 공식 저장소에 없는 폴더이므로 절대 덮어쓰이지 않습니다.

### 3단계: GOAPI 백엔드 런타임 & DB 마이그레이션 갱신
```bash
# CLI 및 공식 GOAPI·libvips 런타임 갱신
./bin/nubo update
./bin/nubo download --yes

# 새 버전에서 추가된 DB 테이블·컬럼 안전 반영 (기존 데이터 보존)
NUBO_ENV_FILE=.env.goapi ./bin/goapi install
```

### 4단계: 프론트엔드 의존성 갱신 · 검증 · 빌드
```bash
npm ci
npm run typecheck
npm run build
```

### 5단계: 서비스 재시작 및 헬스 체크
1. **GOAPI 백엔드 먼저 재시작** (`./bin/goapi`)
2. **NUBO 웹 프론트엔드 재시작** (`npm start`, 또는 로컬 빌드 방식이면 `./scripts/deploy-frontend.sh --env-file .env.deploy`)
3. 상태 확인:
   ```bash
   ./bin/nubo doctor --live
   ```

---

## 4. `git clone` 후 `main`에서 바로 수정해 버렸다면?

이미 별도 브랜치를 안 만들고 `main`에서 직접 파일을 수정해 운영 중이더라도 걱정하지 마세요. 지금 바로 전환할 수 있습니다:

```bash
# 1. 현재 내 수정 사항을 커밋으로 안전하게 보존
git add app/skins/my-custom-* app/assets/css/theme.css
git commit -m "chore: save my site customizations"

# 2. 현재 상태를 site 브랜치로 분리
git checkout -b site

# 3. 이제부터는 공식 업데이트를 fetch → merge로 안전하게 받기
git fetch origin --tags
git merge origin/main
```

---

## 5. 업데이트 후 문제가 생기면? (빠른 롤백)

- **프론트엔드**: `./scripts/deploy-frontend.sh`를 사용 중이라면 직전 `.output-prev`가 자동 보존됩니다. Git에서도 `git reset --hard HEAD~1` 후 재빌드하면 즉시 이전 상태로 돌아갑니다.
- **GOAPI 백엔드**: 공식 배포 스크립트(`deploy-goapi.sh`) 사용 시 `bin/goapi.prev`가 자동 백업되며, 헬스체크 실패 시 자동 롤백됩니다.
- **데이터베이스**: 1단계에서 떠둔 `mysqldump` 파일로 복구합니다.
