# 개발 로드맵 (NNN GAMES 랜딩 페이지)
오늘부터 진행할 개발 계획과 진행 상황을 기록하는 문서다. 완료된 기능/콘텐츠는 검증 후 `docs/site/prd.md`에 반영한다.

## 1. 운영 원칙
- PR 기반 변경, 1인 리뷰. PR 요약에 변경·테스트·리스크·스크린샷 포함.
- i18n·접근성·CTA 링크·외부 링크(UTM/추적) 확인을 기본 체크리스트로 유지.
- 완료 → 검증 → `docs/site/prd.md` 업데이트 순서 준수.

## 2. 진행 현황 요약
- 현재 상태: 정적 웹사이트(다국어 KO/EN/JA) + 프로젝트 카드 동적 렌더 + 모바일 내비/지연 로딩 구현.
- 주요 우선순위: 프로젝트 필터/정렬 연결, CTA 정확도, SEO/분석 기초, 문의 흐름 개선.

## 3. 일정 개요 
- 모든 개발 일정은 수요가 발생한 즉시 진행할 계획이므로 특별한 사유가 있지 않은 한 목표 일정을 수립하지 않는다.

## 4. 작업 보드 (수시 업데이트)
| ID | 항목 | 상태 | 산출물/링크 |
| --- | --- | --- | --- |
| N-15 | 1인 개발 편의 중심 구조 정리: 기획·원고·참고 자료를 docs/site·projects·decks로 통합, 도메인·검색 파일을 site로 이동, 오래된 작업 경로 수정. 단일 dev/check/build와 자동 배포 유지 | Completed | `README.md`, `docs/README.md`, `site/CNAME`, `site/robots.txt`, `scripts/build.js` |
| N-02 | 히어로 섹션 하단에 현재 운영중인 커뮤니티 포탈 기능 개발. 커뮤니티는 계속 추가될 예정이며 각 커뮤니티의 인원을 공개 API를 이용해 가져와 합산하여 섹션에 잘 보이게 표시. `npm run update:metrics` 시 `data/communities.json`으로 정적 데이터 생성, 프런트는 JSON 우선 사용 후 API 폴백 | Completed | `index.html`, `js/i18n.js`, `js/main.js`, `src/styles/tailwind.css`, `scripts/update-metrics.js`, `data/communities.json` |
| N-03 | 인라인 스타일 제거 후 Tailwind 공용 적용 | Completed | `tower-flood-race.html`, `js/main.js` |
| N-04 | CTA 추적 엔드포인트/스키마 확정 및 적용 | Completed | `js/main.js`, `docs/site/prd.md` |
| N-05 | 히어로/커뮤니티 집계 규칙을 status/flag 기반으로 명시화 | Completed | `data/projects.json`, `data/community-groups.json`, `data/communities.json`, `js/projects-data.js`, `js/main.js`, `scripts/update-metrics.js`, `docs/site/metric.md`, `docs/site/dev-plan.md` |
| N-06 | 에이전트 기반 개발환경 1단계: 루트 `CLAUDE.md`, 역할별 에이전트(site/decks), 스킬(add-project/refresh-metrics/new-deck), 검증 스크립트(`npm run check`: i18n/links/data/lint), ESLint/Prettier/EditorConfig, 로컬 서버(`npm run dev`) | Completed | `CLAUDE.md`, `.claude/`, `scripts/check-*.js`, `eslint.config.js`, `package.json` |
| N-07 | 개발환경 2단계: `npm run build` 로 `dist/` 조립(sitemap/robots 포함), GitHub Actions 로 main 푸시 시 검증·빌드·Pages 배포, 매일 12:00 KST 지표 자동 갱신 커밋, `css/style.css` 추적 해제 | Completed | `scripts/build.js`, `.github/workflows/deploy.yml`, `.github/workflows/metrics.yml`, `robots.txt` |
| N-08 | 개발환경 3단계: 소스를 `site/`(홈페이지), `decks/`(슬라이드), `shared/`(data/images/assets) 로 재배치. 빌드가 배포 URL 구조로 매핑하므로 소스 내부 상대 경로와 서비스 URL 은 그대로 유지. `npm run dev` 가 dist 감시 서비스, `check:links` 는 dist 기준 검사 | Completed | `scripts/build.js`, `scripts/check-*.js`, `site/`, `decks/`, `shared/` |
| N-10 | 에이전트 운영 1단계: 표시 순서를 `projects.json`의 `order`로 이동, `detailRenderer` 예외 필드, `check:data` 상태별 규칙(order 유일성, 상태↔렌더러, 중단 시 featured 금지, launchDate 형식), 스킬 `activate-project`/`update-project`/`retire-project` 추가 | Completed | `shared/data/projects.json`, `site/js/project-renderer.js`, `scripts/check-data.js`, `.claude/skills/` |
| N-11 | 에이전트 운영 2단계: `decks/decks.json` 레지스트리(slug·제목·대상·status·언어·연결 프로젝트) 도입, 빌드 MAP·sitemap 이 레지스트리에서 덱을 읽음, `check:data` 레지스트리 검사, `check:i18n` 언어 일치, 스킬 `update-deck`/`archive-deck` 추가, `new-deck` 은 등록 방식으로 변경 | Completed | `decks/decks.json`, `scripts/build.js`, `scripts/check-data.js`, `scripts/check-i18n.js`, `.claude/skills/` |
| N-12 | 에이전트 운영 3단계: PR 미리보기 워크플로(검증 → dist·스크린샷 아티팩트 → PR 코멘트), `npm run snapshot`(주요 페이지 데스크톱/모바일 스크린샷), `npm run export:deck` + `Export decks` 워크플로(슬라이드 PNG·언어별 PDF 아티팩트), 스킬 `export-deck` | Completed | `.github/workflows/preview.yml`, `.github/workflows/export-decks.yml`, `scripts/snapshot.js`, `scripts/export-deck.js`, `scripts/lib/preview-server.js` |
| N-13 | 에이전트 운영 4단계: `npm run audit`(검증 결과, 지표 신선도, 외부 링크 생존, 번역 누락 의심, 덱 수치 대조, 에셋 위생) + 주간 `Site audit` 워크플로가 `audit` 라벨 이슈 생성·갱신, 스킬 `audit-site`(발견→조치 매핑) | Completed | `scripts/audit.js`, `.github/workflows/audit.yml`, `.claude/skills/audit-site/` |
| N-14 | 에셋 정리: 미참조 이미지 24개 삭제, jumpstart 이미지 6개 PNG→WebP(각 2.0~2.8MB → 0.2~0.4MB), `npm run optimize:images` 스크립트(sharp) 추가 | Completed | `scripts/optimize-images.js`, `decks/jumpstart/img/` |
| N-09 | 개발환경 4단계: 덱 런타임을 `decks/shared/deck.js` 하나로 통합(회사 덱 렌더러 `company-renderers.js` 분리, `data-deck-render` 훅), 상세 렌더러 `project-detail.js` 하나로 통합(standard/development 모드), 헤더·푸터·공통 head 를 `site/_partials/`로 템플릿화(빌드 인라인), 덱 PDF 80MB 저장소 제거(export-decks 로 대체, 복구는 커밋 11c6257) | Completed | `decks/shared/`, `site/js/project-detail.js`, `site/_partials/`, `scripts/build.js` |


## 2026-09-29 프로젝트 정리
- 완료: Ducky Merge Farm [RNG], Star Reach 페이지와 메타를 `_archive/projects/2026-09-29/`에 보관하고 사이트 등록에서 제외.
- 완료: Enchanted Weapon → Enchant a Weapon (KO/EN/JA 제목·메타·상세 콘텐츠).
- 완료: Hunt a slime, Tomato Splatter, ASMR UGC Town 개발 중 페이지 등록, 이름 기반 콘셉트 아트 3장 생성 및 카드/상세 이미지 반영, KO/EN/JA 소개 추가. 상단 4개 고정 및 라이브 6개 누적 방문 수 내림차순 정렬 반영.

- 출시 일정 반영: Enchant a Weapon·ASMR UGC Town 2026-10, Hunt a slime 2026-11, Tomato Splatter 2027-02. 카드 데이터와 상세 페이지 KO/EN/JA 출시 예정 문구 동기화.

- 2026-09-29: NNNRPG(487193470) 커뮤니티 추가. 홈 노출·히어로 멤버 합계 포함, 공식 API 지표·아이콘 갱신. 신규 프로젝트 페이지는 이름 및 게임 정보 확인 대기.

- 2026-09-29: Hacker vs Security 페이지·설정·데이터 아카이브. 홈·프로젝트 목록·사이트맵에서 제외. 기존 이미지와 계획서는 보존.


## 2026-09-30 ASMR UGC Town 상세 페이지
- 완료: 사용자 제공 게임 설명을 바탕으로 개발 중 간소 페이지를 표준 상세 구성으로 확장. 개요·핵심 포인트 3개·프로젝트 정보·특징 4개·기존 갤러리 3장 반영.
- 완료: 홈·목록 카드, HTML 메타, 상세 SEO·본문·이미지 대체 텍스트를 KO/EN/JA로 동기화. 개발 중 상태, 2026-10 출시 예정, 집계·지표 유지.
- 검증: `npm run check` 통과, KO/EN/JA × PC/모바일 스크린샷 6장 확인, Playwright로 1280/390/320px 상세·언어 전환·이미지·가로 넘침·메뉴·목록 이동 확인.


## 2026-10-01 OpenAI 기반 에이전트 개발환경

- 공식 OpenAI 문서 조사: Codex 권장 작업 방식, AGENTS.md, 저장소 스킬, 프로젝트 config, Docs MCP, 환경 준비·worktree. 출처와 적용 판단은 `docs/agent-development.md`에 기록.
- 공통 규칙을 `AGENTS.md`로 통합하고 기존 스킬 10개를 `.agents/skills/`로 이동. 홈페이지 개발·브라우저 QA 스킬 2개를 추가해 총 12개 구성. Claude 호환 링크 유지.
- `agent:setup`, `agent:doctor`, `deck:new`, `agent:smoke`, `agent:test`, `agent:check` 추가. 새 덱은 공통 런타임·다국어 UI·원고·draft 등록까지 생성하고 기존 파일·URL 충돌을 거부.
- 브라우저 검증·덱 내보내기는 개별 임시 빌드와 포트를 사용. draft도 상태 변경 없이 검증·PNG/PDF 내보내기 가능. PR preview에 하네스 회귀·KO PC/모바일 검증·증거 아티팩트 추가.
- 검증 중 발견한 company·nnn 덱의 모바일 하단 컨트롤 넘침을 슬라이드 표시 폭 제한으로 수정.
- 검증: 환경 준비·진단, 스킬 12개 공식 validator, 기존 검사·배포 회귀 4개, 하네스 회귀 4개 통과. `agent:check`의 KO/EN/JA × 1280/390/320px 69개 조합 통과, 화면 증거 465장. 새 덱 골격 9개 조합도 별도 확인. 외부 미디어·폰트 요청 실패는 warnings에 기록.


## 2026-10-01 회사 소개 덱 보관 및 신규 초안

- 완료: company(2026-08)·nnn(2026-07)을 archived로 전환. 기존 소스·자산·기획 원본은 보존하며 개발·운영 빌드에서 제외.
- 완료: company-intro를 partner 대상 KO/EN/JA draft로 등록. 흰색 빈 슬라이드 1장과 공통 언어 전환·전체화면·발표 컨트롤을 준비.
- 신규 제작 위치: `decks/company-intro/`, 후속 원고·근거·디자인은 `docs/decks/company-intro/`. 최신 데이터·프로젝트 본문은 후속 작업에서 작성.
- 검증: `npm run check`·환경 진단 통과, KO/EN/JA × 1280/390/320px smoke 9개 조합 및 PNG 확인, KO PNG/PDF 내보내기 통과. 운영에서 company·nnn·company-intro 404, 개발에서 company·nnn 404 및 company-intro 200 확인. 모든 덱 사이트맵 제외.


## 2026-10-01 회사 소개 비교 검토·신규 구성안

- company·nnn의 실제 27장과 KO/EN/JA 문구·고정 수치·렌더러를 비교. 공통 주제 10개와 각 덱 고유 내용, company의 12.1M+/11.8M+ 불일치와 과거/현행 출시일 차이를 정리.
- 저장소 2026-09-30 지표와 운영 게임 6종·개발 프로젝트 5종 확인. 신규 게임 4종·NNN UGC 제작 프로젝트를 구분하고 보관된 게임은 현재 파이프라인에서 제외.
- `docs/decks/company-intro/comparison.md`, `slide-outline.md` 작성. 본편 13장 + 선택 부록 4장, 장별 주장·근거·시각 자료·확인할 자료 제안. 웹 덱은 빈 슬라이드 1장·draft 유지.
- 검증: 전체 슬라이드 대응·문서 링크·인용 수치·기준일 확인, `npm run check` 통과. 문서만 변경하여 화면 회귀는 반복하지 않음.
- 2026-10-01 타이틀 정리: 신규 구성안의 본편 13장·부록 4장 제목을 두 단어 이내의 개념명으로 통일. 목차와 장별 제목을 함께 반영.

### 2026-10-01 — 신규 회사 소개 덱 제작

- 확정 타이틀로 company-intro 본편 13장·부록 4장 구현. 회사 현황→게임·UGC 설계→운영·기술→개발·팀·협업→IP·문의 흐름, KO/EN/JA 제공.
- company·nnn의 문구·사례를 재구성하고 보관 이미지 36개를 WebP로 압축(1,737,628바이트). 현행 운영 게임 6종·개발 게임 4종·NNN UGC 제작 프로젝트와 공유 이미지를 반영.
- 공식 갱신 스냅샷: 2026-10-01 14:57 KST, 운영 방문 14,008,163회·커뮤니티 가입 합계 208,979·NNN UGC 그룹 84,356. 방문·커뮤니티 정의와 기준일을 함께 표기하고 과거 미확인 Peak CCU·Get Train 성과·1개월 성장 수치는 제외.
- 모바일 상세지표는 게임별 카드로 변환. 개발 프로젝트 포스터 비율·팀 포트폴리오·협업 문의 배치를 직접 화면 검토 후 보완.
- 구성안·README·레지스트리 설명 갱신, `docs/decks/company-intro/sources.md`에 인용과 이미지 원본 경로 기록. company·nnn archived, company-intro draft, 공통 런타임 유지.
- 검증: `npm run check` 통과, KO/EN/JA × 1280/390/320px smoke 9개 조합·17장·249개 스크린샷 생성(오류/경고 0). 각 언어·폭의 PNG 직접 확인. 3개 언어 PNG 각 17개와 PDF 각 17쪽 내보내기 및 화면 확인.

### 2026-10-01 — 회사 소개 이미지 전체 보존 레이아웃

- 사용자 요청에 따라 17장 전체를 검토. 14개 이미지 슬라이드의 원본 46개·배치 53개를 크롭 없이 표시하도록 재설계.
- 고정 이미지 높이·강제 종횡비·cover·회전·카드 마스킹 제거. HTML에 원본 크기 기록, 자연 높이와 원본 비율 유지.
- 운영 게임 2열×3행·개발 현황 2열×2행의 이미지/설명 병렬 배치. 게임·보상 화면과 이벤트 배너 전체 확대, 기술 화면은 각 비율로 배정, 팀 아바타와 이름 병렬화 및 포트폴리오 확대.
- 협업 사례는 전체 화면·가로 배너·정사각형 캠페인을 고유 비율로 배치. 추가 사례는 가로 게임 이미지와 UGC 정사각형에 별도 영역을 배정. 모바일은 원본 비율의 전체 이미지와 설명을 세로로 펼침.
- `docs/decks/company-intro/design.md`에 장별 배치·이미지 보존 기준 기록, 구성안·출처·README 반영. 기존 타이틀·본문·지표·공통 런타임과 draft 상태 유지.
- 검증: npm run check 통과. KO/EN/JA × 1280/390/320px smoke 9조합·17장·248PNG, 실패/경고 0. 이미지 비율·슬라이드/부모 잘림 계측은 화면 9조합+인쇄 3조합, 각 53개·총 636개 확인, 실패 0. 언어별 인쇄 PNG 전체와 데스크톱·모바일 PNG 직접 확인. KO/EN/JA PDF 각 17쪽·PNG 각 17개 갱신.


### 2026-10-01 — 팀 소개를 nnn 원본 구성으로 복원

- 사용자 요청으로 10 팀소개의 경력·역할·포트폴리오 카드 구성을 폐기. nnn people의 KO/EN/JA 리드 문구, ONESHOT·JEFF·PAPASLIME 순서와 이름, 중앙 JEFF 강조·Claude/ChatGPT 배경 장식을 복원. 짧은 제목 10 팀소개 유지.
- 기존 공통 avatars 렌더러를 연결하고 nnn 아바타 WebP 원본을 그대로 재사용. 배경 PNG는 무손실 WebP로 변환하고 투명도·보이는 픽셀 일치 확인. 원본과 같은 720:687 contain 프레임으로 이미지 전체 보존, 모바일 장식 위치를 조정해 잘림 방지. 신규 덱에서 폐기한 포트폴리오 사본·문구 키·전용 카드 스타일 제거.
- 구성안·디자인·출처·README 갱신. 공통 코드·보관 덱·다른 슬라이드·지표·배포 상태 유지.
- 검증: npm run check·agent:doctor 통과. KO/EN/JA × 1280/390/320px smoke 9조합·17장·242PNG, 실패/경고 0. 팀의 원문·순서·원본 파일·언어 전환 alt와 45개 이미지 표시 영역·비율 확인. 변경 화면·PDF 10쪽 직접 확인, 3언어 PDF 각 17쪽·PNG 각 17개 갱신.


### 2026-10-01 — 회사 소개 전체 서브타이틀 제거

- 사용자 요청에 따라 본편 13장·부록 4장의 서브타이틀·도입 문구 제거. 제목 아래 intro-lead 15개와 표지 소개 문구 2개, 문의 도입 문구 1개, 회사연혁 하단의 중복 도입 문구 1개를 실행 HTML에서 삭제.
- KO/EN/JA의 해당 18개 문구 키와 미사용 서브타이틀 스타일 제거. 제목-본문 간격을 데스크톱 1.4rem·모바일 1.2rem로 통일하고 표지·문의의 중복 여백 정리. 슬라이드 순서·본문·이미지·아바타·지표·공통 코드·배포 상태 유지.
- 제거 문구는 docs/decks/company-intro/speaker-notes.md에 17장별 KO/EN/JA 발표 메모로 보관. 구성안·디자인·출처·README 반영.
- 검증: npm run check 통과. KO/EN/JA × 1280/390/320px smoke 9조합·17장·236PNG, 실패/경고 0. 3언어 데스크톱 17장 전체·한국어 모바일 전체·영어/일본어 320px 대표 화면 직접 확인. 3언어 PDF 각 17쪽·PNG 각 17개 갱신, PDF 서브타이틀 제거와 첫/마지막 페이지 직접 확인.


### 2026-10-02 — Hunt a slime 이미지 교체·갤러리 표시

- 사용자 제공 PNG 4종의 웹용 WebP 사본 생성(1200px 이하, 총 약 713KB). 원본 PNG 보존.
- 홈·목록 카드, 상세 대표·OG/Twitter, 회사 소개 초안 카드의 삭제된 JPG 참조 교체.
- 개발 중 공통 렌더러에 선택 갤러리 출력 추가. Hunt a slime의 가로·정사각형 이미지는 원본 비율로 표시하고, 갤러리 2종 및 KO/EN/JA 대체 텍스트·개발 안내 반영.
- 검증: `npm run check` 통과. 홈·프로젝트 목록·Hunt a slime·다른 개발 중 상세 2개·회사 소개 초안의 KO/EN/JA × 1280/390/320px smoke 54조합 통과. 상세 이미지 27개 표시 비율 계측 및 PC·모바일 PNG 직접 확인. 증거: `exports/agent/2026-10-01T15-03-23-914Z-46921/`.


### 2026-10-02 — Hunt a Slime 게임 소개서 반영

- 사용자 제공 원페이저 기반 KO/EN/JA 실제 콘텐츠 제작. 제목·Action RPG·카드·SEO 동기화, 새 소개서에 따라 출시 월을 미확정으로 변경.
- 표준 상세 렌더러 활용, 타이틀 대표·이미지 피처 3개·플레이 흐름·젤라리아 세계관·개발 안내 구성. 원본 비율 유지.
- 공통 렌더러에 선택 이미지 피처·소개 섹션 및 내부 CTA 지원 추가. 개발 소식 버튼은 페이지 하단 안내로 연결.
- 원페이저와 현재 구현 기준은 docs/projects/hunt-a-slime/game-introduction.md에 기록.
- 검증: npm run check 통과. 관련 6경로 × 3언어 × 3폭 smoke 54조합과 최종 상세 9조합 통과. 내부 CTA·소개 섹션·이미지 36개 비율 확인, KO/EN/JA PC·모바일 PNG 직접 확인. 최종 증거: exports/agent/2026-10-01T15-37-09-710Z-83997/.


### 2026-10-02 — Hunt a Slime 기본 상세 레이아웃 복원

- 사용자 피드백 반영: 다른 프로젝트와 동일한 기본 본문/사이드바·텍스트 핵심 포인트 구성. 전용 배치·이미지 피처·추가 소개 섹션·내부 CTA 지원 제거.
- 게임 소개·세계관·개발 안내는 개요, 플레이 흐름·대상 플레이어는 주요 특징에 반영. KO/EN/JA 내용 유지.
- 상세·OG에는 main, 카드에는 preview만 사용. 갤러리 이미지 연결 제거, 원본 파일은 추후 개발용으로 보존.
- 검증: npm run check 통과. Hunt a Slime·ASMR UGC Town·Tower Flood Race·프로젝트 목록의 KO/EN/JA × 1280/390/320px smoke 36조합 통과. 기본 2열/모바일 1열 배치, 상세 main 1장·추가 이미지 및 갤러리 없음 확인. PNG 직접 검토: exports/agent/2026-10-01T15-56-41-314Z-10582/.


### 2026-10-02 — Jumpstart 2026.10.3 진행현황 챕터 추가

- 기존 14장 뒤에 날짜별 챕터 표지와 완료·진행·다음 단계 작성 틀 2장 추가(총 16장), KO/EN 반영.
- 실제 진행 내용은 미제공으로 작성 예정 표시. 전용 모바일 스타일과 문서 추가.
- 검증: `npm run check` 통과. KO/EN × 1280·390·320px smoke 6조합·16장, 실패/경고 0. 추가 슬라이드 PC·모바일 PNG 직접 확인. 증거: `exports/agent/2026-10-01T18-12-13-194Z-29865/`.


### 2026-10-02 — Tomato Splatter 표준 상세 페이지 작성

- 다른 프로젝트와 동일한 공통 표준 상세 레이아웃 적용. KO/EN/JA 개요·핵심 포인트 3개·프로젝트 정보·특징 3개·갤러리 3장 구성.
- 새 프로젝트 이미지의 토마토 몬스터·검과 마법·판타지 배경 콘셉트 반영. 게임 규칙·성장·보상 미확정 안내, 개발 중 상태·2027-02 예정 월 유지.
- 사용자 PNG 5종 보존, 웹용 WebP 사본 생성(640/1200px 이하, 총 약 0.9MB). 카드·상세·OG·회사 소개의 삭제된 JPG 참조 교체. 갤러리 이미지 원본 비율 유지.
- PRD·프로젝트 문서 갱신. 검증: npm run check 통과, 관련 4경로 × 3언어 × 3폭 smoke 36조합 및 최종 상세 9조합 통과(실패·경고 0). 이미지 표시 비율 36개 계측 및 PC·모바일 PNG 직접 확인. 최종 증거: exports/agent/2026-10-01T20-27-55-194Z-57668/.


### 2026-10-02 — Tomato Splatter 스토리·Action RPG 반영

- 사용자 제공 토마토 마왕의 부활·마을 구출·숲/광산/요새 탐험·봉인의 비밀·붉은 정원 스토리를 KO/EN/JA 개요에 적용. 히어로·장르·카드·SEO 동기화.
- Hunt a Slime과 동일한 무리 사냥·전리품 수집·장비와 스킬 성장·분열/합체 몬스터·보스 도전을 토마토 괴물 테마로 반영. 주요 특징에는 플레이 흐름·대상 플레이어 표시.
- 프로젝트 문서·PRD 갱신, 기존 레이아웃·이미지 활용. 영어/일본어 세계관 명칭은 번역 초안으로 기록.
- 검증: npm run check 통과. 관련 상세·홈·목록의 KO/EN/JA × 1280·390·320px smoke 27조합 통과(실패·경고 0), PNG 직접 확인. 증거: exports/agent/2026-10-01T20-34-14-970Z-65213/.


### 2026-10-02 — Jumpstart 진행현황 개발 계획 반영

- 공유 날짜를 사용자 정정에 따라 2026.10.2로 변경. 16장의 작성 틀을 액션 RPG 개발·운영 환경 구축 3단계 계획으로 교체, KO/EN 반영.
- AI 지형·애니메이션·아이템 제작 시스템 → RPG 운영 데이터·노하우 수집 → 고퀄리티 액션 RPG 출시·운영 순서. 단계별 완료 여부와 일정은 추정하지 않음.
- 검증: `npm run check` 통과. KO/EN × 1280·390·320px smoke 6조합·16장, 실패/경고 0. 변경 화면 PNG 직접 확인. 증거: `exports/agent/2026-10-01T20-54-13-093Z-85495/`.


### 2026-10-02 — Jumpstart 1단계 목표 추가

- 개발 계획 뒤에 1단계 목표 슬라이드 추가(총 17장). AI 지형·R15 애니메이션·아이템/UGC 제작 시스템과 기본 전투 환경 구축 목표를 KO/EN으로 반영.
- Enchant a Weapon 대표 이미지 재사용, 전체 이미지와 원본 비율 보존.
- 검증: `npm run check` 통과. KO/EN × 1280·390·320px smoke 6조합·17장, 실패/경고 0. 새 슬라이드 PC·모바일 PNG 직접 확인. 증거: `exports/agent/2026-10-01T20-59-44-395Z-90984/`.


### 2026-10-02 — Jumpstart 2단계 목표 추가

- 1단계 뒤에 RPG 운영 데이터·노하우, 콘텐츠 소진 속도, 이벤트, 커뮤니티, 운영 지표, 운영 주기 및 시스템 구축의 6개 목표 추가(총 18장). KO/EN 반영.
- PC 2열·모바일 1열, 구체적인 지표 수치와 운영 기간은 추정하지 않음.
- 검증: `npm run check` 통과. KO/EN × 1280·390·320px smoke 6조합·18장, 실패/경고 0. 새 슬라이드 PC·모바일 PNG 직접 확인. 증거: `exports/agent/2026-10-01T21-01-50-386Z-93737/`.


### 2026-10-02 — Jumpstart 2·3단계 이미지 및 3단계 목표 반영

- 2단계에 Hunt a Slime 대표 이미지 추가. 3단계 목표를 19장으로 추가해 AI 기반 고품질 콘텐츠 업데이트 시스템·짧은 주기 업데이트·시즌 이벤트·이슈에 따른 이벤트를 KO/EN 반영.
- 3단계 Tomato Splatter 대표 이미지 재사용. 두 이미지 모두 전체 영역과 원본 비율 보존.
- 검증: `npm run check` 통과. KO/EN × 1280·390·320px smoke 6조합·19장, 실패/경고 0. 2·3단계 PC·모바일 PNG 직접 확인, 영어 모바일 목표 번호 줄바꿈 보완 후 재검증. 증거: `exports/agent/2026-10-01T21-08-21-466Z-1246/`.


### 2026-10-02 — Jumpstart 출시 일정·개발 진척도 추가

- 사용자 제공 현황을 17~19장 프로젝트 이미지 아래에 KO/EN 표시. Enchant a Weapon 2026년 10월 중·60%, Hunt a Slime 2026년 11월 말·25%, Tomato Splatter 2027년 2월·5%.
- 기준일과 출처를 Jumpstart 문서에 기록.
- 검증: `npm run check` 통과. KO/EN × 1280·390·320px smoke 6조합·19장, 실패/경고 0. 변경 3장 및 모바일 PNG 직접 확인. 증거: `exports/agent/2026-10-01T21-48-46-622Z-30290/`.


### 2026-10-02 — Jumpstart 16장 프로젝트·월간 타임라인 추가

- 3단계 카드에 출시 프로젝트명을 추가. 2026.09~2027.02 월간 타임라인에 프로젝트별 색상과 출시 예정 월·개발 진척도 60%/25%/5% 표시.
- 막대는 월 칸 안의 개발 진척도이며 개발 기간·시작일·미래 진척도를 추정하지 않음.
- 검증: `npm run check` 통과. KO/EN × 1280·390·320px smoke 6조합·19장, 실패/경고 0. 16장 PC·모바일 PNG 직접 확인. 증거: `exports/agent/2026-10-01T21-59-29-614Z-37662/`.


### 2026-10-02 — Jumpstart Roblox 연구 적용 실험 요약

- 사용자 제공 연구 문서를 보존하고 마지막 20장에 3D 생성·메시 최적화·캐릭터 셋업·월드 최적화의 적용 시도를 KO/EN으로 요약.
- 공개 논문/공식 발표 6종 확인 후 직접 출처 링크 연결. 적용 실험과 검토 상태를 구분하고 완료·개선 실적은 주장하지 않음.
- 검증: `npm run check` 통과. KO/EN × 1280·390·320px smoke 6조합·20장, 실패/경고 0. 마지막 슬라이드 PC·모바일 PNG 직접 확인. 증거: `exports/agent/2026-10-01T22-05-09-173Z-41709/`.


### 2026-10-02 — Jumpstart 16장 공통 시작일·현재 진척도 수정

- 세 프로젝트 모두 2026년 9월 시작으로 수정. 출시 예정까지 기간 막대와 10월 2일 공통 위치의 현재 진척도 배지(60%/25%/5%)를 구분.
- 단계별 카드 우상단에 프로젝트 대표 이미지 원본 비율로 추가, KO/EN 반영.
- 검증: `npm run check` 통과. KO/EN × 1280·390·320px smoke 6조합·20장, 실패/경고 0. 변경 화면 PC·모바일 PNG 직접 확인. 증거: `exports/agent/2026-10-01T22-21-24-178Z-53374/`.


### 2026-10-02 — Jumpstart 20장 BibTeX 서지 형식 변경

- 링크 버튼을 제거하고 연구별 6개 카드(PC 3열·모바일 1열)에 적용 시도와 BibTeX 저자·제목·연도 표시. 참고 원문 링크는 문서에 보존.
- 카드 크기·글자·간격을 서지 정보에 맞게 조정. KO/EN 반영.
- 검증: `npm run check` 통과. KO/EN × 1280·390·320px smoke 6조합·20장, 실패/경고 0. 변경 화면 PC·모바일 PNG 직접 확인. 증거: `exports/agent/2026-10-01T22-21-24-178Z-53374/`.


### 2026-10-02 — Jumpstart 17장 완료 상태 표시

- 사용자 제공 상태 반영: 01·02·04 녹색 텍스트 및 완료 표기, 03 진행 중. KO/EN 상태 문구 추가.
- 검증: `npm run check` 통과. KO/EN × 1280·390·320px smoke 6조합·20장 통과. 17장 PC·모바일 PNG 직접 확인. 증거: `exports/agent/2026-10-01T22-28-39-851Z-58897/`.


### 2026-10-02 — Jumpstart 18장 목표 통합·추가

- 기존 운영 목표 6개를 데이터 분석·이벤트/커뮤니티 운영·운영 시스템 3개로 통합. 디아블로2 드랍 시스템 완료(녹색), 스토리 콘텐츠 진행 중 추가. KO/EN 총 5개 목표.
- 검증: `npm run check` 및 KO/EN × 1280·390·320px smoke 6조합·20장 통과. 18장 PC·모바일 PNG 직접 확인. 증거: `exports/agent/2026-10-01T22-32-38-280Z-61588/`.


### 2026-10-02 — Jumpstart 16~20장 영문 맥락 검토

- 한국어 대조 후 운영·개발 목표 표현 교정. 콘텐츠 소진 속도 명확화, Diablo II-style 표기, 연구 적용 실험을 완전한 현재 시제 문장으로 수정. 서지·일정·상태 유지.
- 검증: `npm run check` 및 KO/EN × 1280·390·320px smoke 6조합·20장 통과. 16~20장 영문 PC·모바일 PNG 확인, 20장 카드 여백 보완. 증거: `exports/agent/2026-10-01T22-36-26-413Z-64884/`.


### 2026-10-02 — Jumpstart 20장 연구 노트 구성

- BibTeX·6카드 그리드를 제거하고 발표 연도와 제목 6개를 1열로 정리. KO 번역 제목·EN 원문 제목, 적용 실험 설명 유지. PC 한 줄·모바일 자연 줄바꿈.
- 검증: `npm run check` 및 KO/EN × 1280·390·320px smoke 6조합·20장 통과. 20장 PC·모바일 PNG 직접 확인. 증거: `exports/agent/2026-10-01T22-44-21-563Z-70611/`.


### 2026-10-02 — Jumpstart 20장 적용 연구 분야 분류

- 1열 노트에 3D 에셋·지형 제작 / NPC·캐릭터 제작 / 3D 모델 최적화 / 월드·배경 최적화 분류를 KO/EN 추가. 제목·연도·실험 상태 유지.
- 검증: `npm run check` 및 KO/EN × 1280·390·320px smoke 6조합·20장 통과. 20장 PC·모바일 PNG 직접 확인. 증거: `exports/agent/2026-10-01T22-49-22-597Z-74204/`.

- 2026-10-03: Hunt a Slime 공유 이미지 경로를 `assets/www-hunt-a-slime/`로 변경. 홈페이지 카드·상세·OG, company-intro·jumpstart 발표 및 관련 문서 반영.

- 2026-10-03: Hunt a Slime의 카드 정보·링크·KO/EN/JA 상세·SEO·발표 소개를 이미지 옆 `shared/assets/www-hunt-a-slime/content.json`으로 통합. 운영 설정과 수집 지표는 기존 레지스트리에 유지하고 빌드가 카드 데이터·초기 SEO·발표 문구·이미지 경로를 생성. 상세 JS는 기존 ProjectDetailReady 방식의 JSON 로더로 변경. 다른 프로젝트·발표 상태·공유 URL 유지.
- 검증: `npm run check` 5개 테스트, `npm run agent:test` 4개 테스트, 홈·Roblox 목록·상세·company-intro·jumpstart smoke 42조합 통과. 이전 카드 정보·지표·상세 번역·발표 사전과 동일함을 비교 검증. 관련 PNG 직접 확인. 증거: `exports/agent/2026-10-03T08-53-37-969Z-34648/`. Windows 테스트 디렉터리 링크는 junction으로 생성해 기존 권한 오류 해결.

- 2026-10-03: ASMR UGC Town의 대표·프리뷰·갤러리 3장 경로를 `assets/www-asmr-ugc-town/`로 변경. 이미지 옆 `content.json`으로 카드 정보·링크·KO/EN/JA 상세·SEO·회사 소개 문구를 이전하고 Hunt a Slime의 공통 빌드·로더 연결을 재사용. 운영 설정·지표·출시 일정·공유 URL 유지.
- 검증: `npm run check` 통과, 홈·Roblox 목록·ASMR 상세·회사 소개 KO/EN/JA × 1280·390·320px smoke 36조합 통과. 기존 정보·지표·상세 및 발표 번역과 이미지 5개의 동일성 확인. 모바일 상세와 영어 발표 PNG 직접 확인. 증거: `exports/agent/2026-10-03T09-34-44-794Z-2444/`.

- 2026-10-03: Enchant a Weapon의 이미지 6개를 보관한 `shared/assets/www-enchant-a-weapon/`으로 홈페이지·회사 소개·Jumpstart 참조 변경. 이미지 옆 `content.json`으로 카드 정보·KO/EN/JA 상세·SEO·갤러리·발표 이미지 소개를 이전하고 기존 JSON 빌드·상세 로더 재사용. 프로젝트 ID·상세 주소 enchanted-weapon과 운영 설정·지표 유지.
- 검증: `npm run check` 통과, 홈·Roblox 목록·Enchant 상세·회사 소개·Jumpstart smoke 42조합 통과. 기존 프로젝트 정보·지표·상세·발표 번역 동일성 및 이미지 6개 Git 해시 확인. 모바일 상세·Jumpstart 17장 PNG 직접 확인. 증거: `exports/agent/2026-10-03T10-01-30-540Z-34112/`.

- 2026-10-03: Tomato Splatter의 이미지 10개를 보관한 `shared/assets/www-tomato-splatter/`으로 홈페이지·회사 소개·Jumpstart 참조 변경. 이미지 옆 `content.json`으로 카드 정보·KO/EN/JA 상세·SEO·갤러리·발표 이미지 소개를 이전하고 기존 JSON 빌드·로더 재사용. Tomato Splatter Simulator 및 기존 Enchant a Weapon 변경 보존.
- 검증: `npm run check` 통과, 관련 5개 경로의 다국어·모바일 smoke 42조합 통과. 이전 프로젝트 정보·지표·상세·발표 번역 및 이미지 10개 Git 해시 동일성 확인. 모바일 상세·Jumpstart 19장 PNG 직접 확인. 증거: `exports/agent/2026-10-03T10-08-07-372Z-39200/`.

- 2026-10-03: Tower Flood Race의 대표·프리뷰·videos.txt 경로를 `assets/www-tower-flood-race/`로 변경. 카드·KO/EN/JA 상세·공유용 OG·CTA·영상 UI·회사 소개를 이미지 옆 content.json으로 이전. 영상 목록·모달은 기존 렌더러로 유지하며 JSON 로드를 기다리도록 연결. 공유 전용 OG 문구를 초기 빌드에도 반영하고 회귀 검사 추가. 운영 지표·집계·링크 및 앞선 미커밋 변경 보존.
- 검증: `npm run check` 통과, 홈·목록·Tower 상세·회사 소개 smoke 36조합 통과. 기존 정보·지표·링크·번역 및 이미지 2개·videos.txt의 Git 해시 동일성 확인. 영상 카드 25개 로드와 KO/EN/JA 모달 문구·열기/닫기 확인. 모바일 상세 PNG 직접 확인. 증거: `exports/agent/2026-10-03T10-17-16-684Z-6876/`.

- 2026-10-03: `shared/assets`의 프로젝트 13개를 `www-<project>/content.json` 구조로 통일. 남은 운영 4개의 메타·KO/EN/JA 상세·회사 소개를 이전하고 홈페이지·발표의 이미지 참조를 수정. 보관 프로젝트 3개는 기존 아카이브 원고를 복사하고 Forest Workshop과 함께 `catalogOnly`로 관리해 등록·공개 상태 유지. 원본 아카이브·기존 미커밋 변경·지표·URL 보존. 전체 매핑과 편집 규칙은 `docs/projects/asset-content.md`에 정리.
- 검증: `npm run check`, `npm run agent:test` 통과. 관련 홈페이지·상세·회사 소개·Jumpstart 브라우저 69조합 통과 및 변경 상세 4개·회사 소개 PNG 직접 확인. 기존 정보·지표·상세·발표 번역의 동일성과 이동 자산 38개 Git 해시 확인. 미등록 카탈로그 4개의 자동 등록·페이지 생성 방지 회귀 검사 추가. 증거: `exports/agent/2026-10-03T10-27-58-867Z-19180/`.


### 2026-10-20 — 회사 소개 슬라이드 공개

- `company-intro`를 `draft`에서 `active`로 전환해 기존 `/company-intro/` 주소로 운영 배포에 포함. 본편 13장·부록 4장과 KO/EN/JA 콘텐츠·지표 기준일 유지. `company`·`nnn`은 보관 상태 유지.
- 레지스트리와 루트·발표 문서의 상태·접속 안내 갱신. 최신 원격 변경을 반영해 기존 자산 경로·프로젝트 JSON 구조 보존.
- 검증: `npm run check` 통과, 운영 빌드 HTTP 200·noindex·사이트맵 제외 확인. KO/EN/JA × 1280·390·320px smoke 9조합·17장 통과(실패·경고 0). PC·모바일 PNG 직접 확인. 증거: `exports/agent/2026-10-20T02-47-55-257Z-32393/`.


### 2026-10-20 — 전체 공개 지표와 회사 소개 인용 최신화

- 공식 수집기로 운영 게임 6개(방문·접속자·즐겨찾기·좋아요)와 커뮤니티 7개를 2026-10-20 11:59 KST 기준 갱신. 수집 실패·누락·방문 수 감소 없음. 운영 게임 6개 유지, 누적 방문 14,142,929 → 14,147,125회, 커뮤니티 가입 합계 214,841 → 215,053건.
- 회사 소개의 주요지표·운영게임·IP 전략·상세지표(02·03·12·A2)를 동일 스냅샷으로 갱신. 정확한 값·내림 축약·좋아요 반올림·KO/EN/JA 출처·기준일과 관련 원고 일치, slides.js 캐시 버전 갱신. NNN UGC 가입 수 90,270건.
- Jumpstart는 공개 API 지표 인용이 없어 원고를 유지. 개발 진척도·출시 계획·과거 실적과 보관 덱·비교 기록은 기존 근거·기준일 유지.
- 검증: npm run check 통과. 홈·목록·Tower 상세·회사 소개 KO/EN/JA × 1280·390·320px smoke 36조합 통과, 실패 0. 외부 YouTube/TikTok 요청 실패·중단 경고 46건은 상세의 외부 미디어 요청이며 로컬 지표 로딩 오류 없음. 3개 언어의 회사 소개 인용값 전부와 운영 상세 6개의 방문 수를 원본과 대조, PC·모바일 PNG 직접 확인. 증거: exports/agent/2026-10-20T03-00-21-746Z-52013/.


### 2026-10-20 — ICONIX·Pororo 협업사례 추가

- 회사 소개의 Get Train 뒤 12장에 `pororo-community` 추가. 아이코닉스(ICONIX) · 뽀로로 IP 활용 커뮤니티 구축이라는 사용자 제공 사례를 KO/EN/JA로 반영. 본편 14장·부록 4장, 총 18장. 후속 IP 전략·협업문의 번호와 관련 목차·출처·발표 메모 동기화.
- 회사·IP명 텍스트 패널과 협업사·활용 IP·수행 업무 목록 구성. 제공되지 않은 플랫폼·기간·가입 수·상세 수행 범위는 기재하지 않음. 일본어 영문 브랜드명 미표시를 신규 페이지의 Inter 우선 적용으로 해결. 기존 지표·공통 런타임·배포 상태 유지, CSS·JS 캐시 버전 갱신.
- 검증: npm run check 통과. KO/EN/JA × 1280·390·320px smoke 9조합·18장 통과(실패·경고 0). 신규 페이지 PC·모바일·일본어 PNG 직접 확인. 증거: exports/agent/2026-10-20T03-11-33-099Z-71137/.


### 2026-10-20 — ICONIX·Pororo 협업사례 이미지 완성

- 12장 `pororo-community`에 사용자 지정 Roblox 프로젝트의 썸네일·최종 로딩 배경·게임 아이콘과 ICONIX 공식 로고·뽀로로 작품 이미지를 추가. 회사 설명·수행 업무와 이미지 갤러리를 PC 2열·모바일 세로 흐름으로 구성. 원본 전체·비율·로고 투명도 보존, 웹용 WebP 5개 합계 261,376바이트.
- 프로젝트 README를 근거로 Roblox·루피 ASMR 타워 설명과 이미지 캡션·alt를 KO/EN/JA 반영. 공식 이미지의 출처 링크·저작권 표시, 원본 경로·URL·해시·변환 규격을 docs/decks/company-intro/pororo-assets.json에 기록. 외부 원본 저장소·기존 수치·18장 순서·배포 상태 유지, CSS·JS 캐시 버전 갱신.
- 검증: npm run check 통과. KO/EN/JA × 1280·390·320px smoke 9조합·18장 통과(실패·경고 0), 이미지 5개의 로딩·원본 비율을 3개 폭에서 대조. PC·모바일 상단/하단 PNG 직접 확인. 증거: exports/agent/2026-10-20T03-44-12-171Z-98003/ 및 exports/agent/pororo-art-preview/image-check.json.

- 2026-10-20: 사용자 요청으로 회사 소개 12장 협업사례의 활용 IP 행 제거. KO/EN/JA 불필요 문구 키·스타일 선택자와 문서 동기화, 캐시 버전 갱신. npm run check 및 PC·모바일 smoke 2조합·18장 통과. 3개 언어에서 협업사·수행 업무 2행 확인, PNG 직접 확인. 증거: exports/agent/2026-10-20T03-46-56-996Z-2742/.

- 2026-10-20: 회사 소개 12장 수행 업무를 사용자 제공 문구인 커뮤니티 구축, POC 제작으로 확장. KO/EN/JA와 원고·출처 반영, 캐시 버전 갱신. npm run check 및 PC·모바일 smoke 2조합·18장 통과. 3개 언어 POC 문구 및 모바일 PNG 확인. 증거: exports/agent/2026-10-20T03-47-46-821Z-4472/.

- 2026-10-27: main 병합 중 프로젝트·커뮤니티 지표 JSON 충돌을 해결하고 기존 회사 소개 덱 변경을 유지했다. Roblox 공개 API로 프로젝트 6개·커뮤니티 7개를 갱신(12:35 KST)했으며, 히어로 합계는 프로젝트 6개·방문 14,184,035회·구독자 216,860명이다. `npm run check` 전체 통과, 지표 누락·방문 수 감소 없음.

### 2026-10-29 — Jumpstart 후속 미팅 챕터 표지 추가
- 기존 20장 뒤에 21장 `progress-2026-10-29`를 추가. 15장 형식을 재사용하고 날짜만 미국 서부 기준 2026.10.29로 변경. KO/EN 날짜 키·초기 총 장수·JS 캐시 버전·덱 문서 반영.
- 검증: `npm run check` 통과. Jumpstart KO/EN × 1280·390px smoke 4조합 통과, 신규 표지 PC·모바일 PNG 직접 확인. 증거: `exports/agent/2026-10-29T12-13-40-278Z-1672/`.

### 2026-10-29 — Jumpstart 22~25장 편집용 복사본 추가

- 기존 16~19장을 10월 29일 챕터 뒤에 복사. 상단 날짜를 2026.10.29로 변경하고 KO/EN 본문 키를 독립시켜 이전 회차와 별도로 수정 가능하게 구성. 일정·진척도·상태와 기존 현황 기준일은 원본대로 유지.
- 검증: `npm run check` 및 Jumpstart KO/EN × 1280·390px smoke 4조합 통과. 신규 22~25장 PNG 직접 확인. 증거: `exports/agent/2026-10-29T12-39-02-496Z-32832/`.

### 2026-10-29 — Jumpstart 22장 진척도 갱신

- 사용자 제공 진척도 Enchant a Weapon 95%, Hunt a Slime 60%, Tomato Splatter 25%를 22장 전용 KO/EN 키에 반영. 타임라인 기준일을 2026.10.29로 갱신하고 기존 회차·23~25장 수치는 유지.
- 검증: `npm run check` 통과. 한국어 PC·모바일 smoke 2조합과 언어 전환 통과, 22장 PC PNG 직접 확인. 증거: `exports/agent/2026-10-29T12-45-57-748Z-52796/`.

### 2026-10-29 — Jumpstart 22장 출시 막대 기간 조정

- Enchant a Weapon 막대를 11월 초까지 연장하고 Tomato Splatter 막대를 2027년 1월 중순까지 단축. 막대 내 KO/EN 출시 문구 반영. Hunt a Slime 막대·2월까지의 눈금·진척도·기존 회차 유지.
- 검증: `npm run check`, Jumpstart 한국어 PC·모바일 smoke 2조합과 언어 전환 통과. 22장 PC·모바일 PNG 직접 확인. 증거: `exports/agent/2026-10-29T12-51-11-024Z-24304/`.

### 2026-10-29 — Jumpstart 22장 이전 발표 진척도 비교

- 16장 기준 10월 2일 진척도 60%·25%·5%를 회색 배지로 추가하고 10월 29일 95%·60%·25%를 프로젝트 색상으로 표시. 날짜 범례와 발표 날짜별 배지 위치, KO/EN 비교 키 반영. 출시 막대 길이와 월 눈금은 유지.
- 비교 배지와 출시 문구가 겹치지 않도록 출시 문구를 막대 바로 아래로 배치하고 22장 카드 여백을 조정해 하단 주석 잘림 해결. `npm run check` 통과. 수정 후 KO/EN PC·모바일 smoke 및 22장 PNG 확인 결과는 최종 보고서 참조: `exports/agent/2026-10-29T12-55-53-126Z-6516/`.

### 2026-10-29 — Jumpstart 진척도 비교를 막대 채움으로 수정

- 사용자 의도에 맞춰 회색 숫자 배지를 제거. 막대 내부에서 이전 완료율까지 회색, 이후 현재 완료율까지 프로젝트 색상, 미완료 구간은 옅은 배경으로 표시. 현재 숫자·출시 기간·날짜 범례 유지. 덱 문서를 현재 표시 방식으로 수정.
- 검증: `npm run check` 및 한국어 PC·모바일 smoke·KO/EN 언어 전환 통과. 22장 PC·모바일 하단 PNG 직접 확인. 증거: `exports/agent/2026-10-29T12-58-43-002Z-44496/`.

### 2026-10-29 — Jumpstart 이전 진척도를 반투명 오버레이로 수정

- 현재 완료율까지 프로젝트 원색으로 채운 뒤 이전 완료율 구간에 흰색 60% 반투명 레이어를 겹쳐 표시. 회색 대체 채움을 제거하고 범례에도 같은 연한 프로젝트 색상을 적용.
- 검증: `npm run check`, 한국어 PC·모바일 smoke 및 KO/EN 전환 통과. 22장 PC·모바일 하단 PNG 직접 확인. 증거: `exports/agent/2026-10-29T13-01-01-211Z-9560/`.

### 2026-10-29 — Jumpstart 22장 완료율 텍스트 위치 교정

- 현재 완료율 텍스트가 전체 출시 기간의 끝에 붙어 있던 문제 수정. 완료율 변수를 막대 부모에서 공유하고 숫자의 오른쪽 끝을 실제 채움 끝 안쪽에 정렬. 배지 배경·둥근 모서리를 제거해 진한 채움 위의 흰색 텍스트로 표시.
- 검증: `npm run check`, 한국어 PC·모바일 smoke 및 KO/EN 전환 통과. 22장 PC·모바일 하단 PNG에서 95%·60%·25% 위치 직접 확인. 증거: `exports/agent/2026-10-29T13-03-13-205Z-2996/`.

### 2026-10-29 — Jumpstart 23장 1단계 완료 현황 반영

- 4개 기능을 모두 초록색 완료 상태로 표시하고 Enchant a Weapon 출시 예정은 2026년 11월 첫째 주, 개발 진척도는 95%로 KO/EN 반영. 이전 회차 유지.
- 검증: `npm run check` 통과. 변경 화면의 KO/EN PC·모바일 검증 증거: `exports/agent/2026-10-29T13-15-51-845Z-52164/`.

### 2026-10-29 — Jumpstart 23장 완료 기능 05·06 추가

- 05 컷신 애니메이션 추가, 06 정통 D&D 기반 규칙 구현을 KO/EN으로 추가하고 모두 초록색 완료 상태로 표시. 23장 PC 목록 간격을 조정해 6개 항목을 수용.
- 검증: `npm run check` 통과. KO/EN PC·모바일 smoke 보고서와 23장 화면 증거: `exports/agent/2026-10-29T13-20-53-682Z-35880/`.

### 2026-10-29 — Jumpstart 24장 진척도·완료 상태 갱신

- Hunt a Slime 진척도를 KO/EN 60%로 갱신하고 02 RPG 스토리 기반 콘텐츠 제작을 초록색 완료로 전환. 01 완료와 03~05 기존 상태·출시 예정 유지.
- 검증: `npm run check`, 한국어 PC·모바일 smoke 및 KO/EN 전환 통과. 24장 PC·모바일 PNG 직접 확인. 증거: `exports/agent/2026-10-29T13-23-26-701Z-48404/`.

### 2026-10-29 — Jumpstart 24장 플레이 모드 개발 목표 추가

- 06 1인 싱글 캠페인 개발, 07 4인 코옵 플레이 개발, 08 12인 보스 레이드 시스템 개발을 KO/EN으로 추가. 완료 상태는 지정되지 않아 표기하지 않고 기존 01·02 완료와 진척도 60% 유지. PC의 8개 항목 간격과 글자 크기 조정.
- 검증: `npm run check` 통과. KO/EN PC·모바일 smoke 및 24장 화면 증거: `exports/agent/2026-10-29T14-07-21-456Z-43796/`.

### 2026-10-29 — Jumpstart 24장 개발 목표 순서 조정

- 기존 06~08 플레이 모드 개발 항목을 03~05로 이동하고 운영 관련 기존 03~05는 06~08로 이동. 화면 번호를 다시 매기고 문구·완료 상태·진척도 유지.
- 검증: `npm run check`, 한국어 PC·모바일 smoke 및 KO/EN 전환 통과. 24장 PC PNG 직접 확인. 증거: `exports/agent/2026-10-29T14-12-15-289Z-14356/`.

### 2026-10-29 — Jumpstart 싱글 캠페인 완료·진척도 50% 반영

- 24장 03 1인 싱글 캠페인 개발을 초록색 완료 상태로 전환. 사용자 수정 현황에 따라 Hunt a Slime 개발 진척도를 KO/EN 50%로 갱신하고 22장 요약 수치와 채움도 동기화. 이전 발표의 25% 오버레이 유지.
- 검증: `npm run check`, 한국어 PC·모바일 smoke 및 KO/EN 전환 통과. 22·24장 PC PNG 직접 확인. 증거: `exports/agent/2026-10-29T14-14-37-095Z-26416/`.

### 2026-10-29 — Jumpstart 운영 목표 07·08을 23장으로 이동

- 24장의 이벤트·커뮤니티 운영 경험 및 노하우 확보와 운영 주기 설정 및 운영 시스템 구축을 23장 07·08로 이동. 완료 상태와 기존 다국어 문구 키 유지. 23장 8개·24장 6개 항목에 맞춰 PC 목록 간격과 글자 크기 조정.
- 검증: `npm run check` 통과. KO/EN PC·모바일 smoke 및 23·24장 PNG 확인 증거: `exports/agent/2026-10-29T14-17-02-828Z-43592/`.

### 2026-10-29 — Jumpstart 2·3단계 개발 진척도 조정

- 사용자 수정 현황에 따라 2단계 Hunt a Slime은 55%, 3단계 Tomato Splatter는 30%로 KO/EN 갱신. 22장 요약 수치·색상 채움·텍스트 위치와 24·25장 상세 수치를 동기화. 이전 발표 진척도와 완료 상태 유지.
- 검증: `npm run check`, 한국어 PC·모바일 smoke 및 KO/EN 전환 통과. 22·24·25장 PC PNG 직접 확인. 증거: `exports/agent/2026-10-29T14-19-32-704Z-22376/`.

### 2026-10-29 — Jumpstart 24장 운영 분석 목표 이동·완료 문구 제거

- 24장 06 RPG 운영 데이터·지표 및 콘텐츠 소진 속도 분석을 23장 09로 이동. 23·24장의 완료 글자를 제거하고 완료 항목의 초록색 유지. 23장 9개·24장 5개 항목으로 정리하고 PC 목록 가독성 조정.
- 검증: `npm run check` 통과. KO/EN PC·모바일 smoke 및 23·24장 화면 증거: `exports/agent/2026-10-29T14-36-26-265Z-51932/`.

### 2026-10-29 — Jumpstart 3단계 현황을 숫자 카드로 정리

- 사용자 제공 현황을 25장 KO/EN 6개 카드로 반영: 스마트모델 22종·109개, DEV v211 비공개 게시, 로딩 실패 0건, 기능·데이터 검증 4개 항목 통과, 스크립트 515개 보존 기준·백업 확인, 바닥 2개 층 제작 대기. A18·로비 개선·텍스처 미적용·연결 대기와 이번 준비 작업의 게시·원격 동기화 0회를 주석으로 구분. 실제 첨부가 없어 기존 대표 이미지 유지.
- 검증: `npm run check` 통과. KO/EN PC·모바일 smoke 및 25장 화면 증거: `exports/agent/2026-10-29T14-46-19-851Z-49588/`.

### 2026-10-29 — Jumpstart 3단계를 작업 내용 중심으로 단순화

- 25장을 01 아트(로비·몬스터·유형별 무기 제작, 22종·109개)와 02 아이템 드랍 시스템 개발로 정리. 전문 용어와 버전·검증·스크립트·층수 카드·후속 작업 주석 제거. KO/EN 문구·CSS를 새 구성에 맞게 정리하고 기존 30% 진척도 유지.
- 검증: `npm run check` 통과. KO/EN PC·모바일 smoke 및 25장 화면 증거: `exports/agent/2026-10-29T14-51-07-379Z-42936/`.

### 2026-10-29 — Jumpstart 3단계 작업 구성 재정리

- 25장을 01 세계관 및 스토리라인 기획, 02 아트, 03 아이템 드랍 시스템 개발 순서로 KO/EN 정리. 기존 아트 세부 항목과 22종·109개 수치 유지.
- 검증: `npm run check` 통과. KO/EN PC·모바일 smoke 및 25장 화면 증거: `exports/agent/2026-10-29T14-53-47-454Z-21464/`.

### 2026-10-29 — Jumpstart 25장 출시 예정 수정

- Tomato Splatter 출시 예정을 2027년 1월 중순으로 KO/EN 반영. 22장의 기존 1월 중순 일정과 일치시키고 30% 진척도 유지.
- 검증: `npm run check`, 영어 PC·모바일 smoke 및 KO/EN 전환 통과. 모바일 출시 문구 직접 확인. 증거: `exports/agent/2026-10-29T14-58-02-436Z-15720/`.

### 2026-10-30 — Jumpstart 26장 프로젝트 개발 방향 추가

- 사용자 확인에 따라 25장 뒤 26장 `progress-2026-10-29-direction` 추가. 토마토 스플래터 프로젝트 개발 방향 KO/EN 제목과 기존 종이 배경 형식 사용. 구체적인 방향은 후속 작성할 수 있도록 본문을 비워 둠. 슬라이드 등록·총 장수·캐시 버전·덱 문서 반영.
- 검증: `npm run check`, 한국어 PC·모바일 smoke 및 KO/EN 전환 통과. 26장 PC·모바일 PNG 직접 확인. 증거: `exports/agent/2026-10-29T15-23-40-506Z-28192/`.

### 2026-10-30 — Jumpstart 토마토 스플래터 개발 방향 확정 반영

- 26장에 사용자 확정 방향인 3D 뱀파이어 서바이버 + 디아블로식 아이템 수집·루팅 게임을 KO/EN 반영. 두 요소를 PC 가로·모바일 세로 카드와 결합 기호로 표시하고 임의의 세부 게임 규칙은 추가하지 않음.
- 검증: `npm run check` 통과. KO/EN PC·모바일 smoke 및 26장 화면 증거: `exports/agent/2026-10-29T16-31-51-575Z-47828/`.

### 2026-10-30 — Jumpstart 26장 제목을 게임 콘셉트로 수정

- 사용자 요청에 따라 26장 제목을 게임 콘셉트 / Game Concept로 변경. 본문·슬라이드 ID·순서 유지, JS 캐시 버전·덱 문서 반영.
- 검증: `npm run check`, 영어 PC·모바일 smoke 및 KO/EN 전환 통과. 모바일 제목 직접 확인. 증거: `exports/agent/2026-10-29T17-45-05-861Z-50872/`.

### 2026-10-30 — Jumpstart 게임 콘셉트 참고 이미지 추가

- 사용자 제공 d2s-play.jpg·d2s.jpg를 26장 콘셉트 참고 이미지로 추가. 원본 유지, WebP 2개 합계 약 221KB로 최적화. KO/EN 캡션·alt 반영, PC 가로·모바일 세로 배치와 전체 이미지 비율 보존. 콘셉트 카드 크기를 조정해 이미지와 함께 표시.
- 검증: `npm run check` 통과. KO/EN PC·모바일 smoke 및 26장 PNG 직접 확인. 증거: `exports/agent/2026-10-29T17-49-22-486Z-8880/`.

### 2026-10-30 — Jumpstart 콘셉트 도식·스크린샷 좌우 배치

- 26장 콘셉트 도식을 왼쪽, 스크린샷 3장을 오른쪽 세로 목록으로 변경. 사용자 제공 스킬 화면 d2s-skill.jpg를 WebP로 최적화해 추가. 이미지 폭은 같고 높이는 원본 비율에 따라 다르게 표시. KO/EN 캡션·alt와 모바일 세로 흐름 반영.
- 검증: `npm run check` 통과. KO/EN PC·모바일 smoke 및 26장 PNG 직접 확인. 증거: `exports/agent/2026-10-29T17-54-26-934Z-43768/`.

### 2026-10-30 — Jumpstart 콘셉트 이미지 확대·레이블 제거

- 26장 도식 폭·글자·카드 크기를 줄이고 PC 이미지 폭을 11rem에서 16rem으로 확대. 오른쪽 제목 옆 상단 공간까지 활용해 3개 이미지 전체를 원본 비율로 표시. 이미지 아래 레이블과 KO/EN 캡션 키·스타일 제거, alt 유지.
- 검증: `npm run check` 통과. KO/EN PC·모바일 smoke 및 26장 PNG 직접 확인. 증거: `exports/agent/2026-10-29T17-57-16-225Z-31180/`.

### 2026-10-30 — Jumpstart 콘셉트 도식·이미지 간격 조정

- 26장 PC 도식을 오른쪽 1.5rem, 이미지 묶음을 왼쪽 1.5rem 이동. 크기·원본 비율·모바일 배치 유지.
- 검증: `npm run check`, 한국어 PC smoke 및 KO/EN 전환 통과. 26장 PNG 직접 확인. PC 미디어 쿼리만 변경하여 모바일 검증은 재실행하지 않음. 증거: `exports/agent/2026-10-29T18-02-05-920Z-29736/`.

### 2026-10-30 — Jumpstart 콘셉트 좌우 간격 추가 축소

- 26장 PC 도식을 오른쪽 5rem, 이미지 묶음 오른쪽 여백을 7.5rem으로 조정해 두 영역 사이 간격을 추가로 축소. 이미지 크기와 모바일 배치 유지.
- 검증: `npm run check`, 한국어 PC smoke 및 KO/EN 전환 통과. 26장 PNG 직접 확인. PC 위치만 변경해 모바일 검증은 재실행하지 않음. 증거: `exports/agent/2026-10-29T18-17-30-338Z-38304/`.

### 2026-10-30 — Jumpstart 17장 비주얼 콘셉트 추가

- 16장 뒤에 `visual-concept`를 삽입하고 KO 비주얼 콘셉트 / EN Visual Concept 제목 반영. 본문은 후속 작성용으로 비워 둠. 기존 17~26장은 18~27장으로 이동, 총 27장. 덱 문서의 현재 페이지 참조·순서표와 초기 총 장수·JS 캐시 버전 갱신.
- 검증: `npm run check`, 한국어 PC·모바일 smoke 및 KO/EN 전환 통과. 신규 17장 PNG 직접 확인. 증거: `exports/agent/2026-10-29T18-24-47-179Z-47684/`.

### 2026-10-30 — Jumpstart 비주얼 콘셉트를 마지막으로 이동

- `visual-concept`를 17장에서 마지막 27장으로 이동. 기존 18~27장은 17~26장으로 복원하고 문구·총 장수 유지. 마크업·등록 순서·JS 캐시 버전·문서 페이지 참조 갱신.
- 검증: `npm run check`, 한국어 PC·모바일 smoke 및 KO/EN 전환 통과. 마지막 27장 PNG 직접 확인. 증거: `exports/agent/2026-10-29T18-59-46-665Z-47004/`.

### 2026-10-30 — Jumpstart 24장 스토리·캠페인 문구 수정

- 02에서 RPG를 제거해 스토리 기반 콘텐츠 제작으로 변경. 03을 디아블로 스타일 싱글 캠페인 개발로 KO/EN 변경. 초록색 완료 상태·55% 진척도 유지.
- 검증: `npm run check`, 영어 PC·모바일 smoke 및 KO/EN 전환 통과. 24장 모바일 PNG 직접 확인. 증거: `exports/agent/2026-10-29T19-03-18-863Z-22244/`.

### 2026-10-30 — Jumpstart 27장 비주얼 이미지 추가

- 사용자 제공 tmsp-v1.jpg를 WebP(1914×753, 약 152KB)로 최적화해 27장 제목 아래 본문 폭에 배치. 기본 제목 위치와 슬라이드 여백을 유지하고 원본 비율·전체 영역 보존. KO/EN alt·캐시 버전·덱 문서 반영, 원본 이미지 유지.
- 검증: `npm run check`, 한국어 PC·모바일 smoke 및 KO/EN 전환 통과. 27장 PC·모바일 PNG 직접 확인. 증거: `exports/agent/2026-10-29T19-15-51-652Z-24036/`.

### 2026-10-30 — Jumpstart 비주얼 콘셉트 하단 자산 이미지 추가

- 27장 하단에 사용자 제공 둔기·검 디자인과 토마토 몬스터 화면 추가. WebP 3개 합계 약 275KB로 최적화, 원본과 투명도 유지. 기본 제목 형식 안에서 위 로비·아래 3장으로 배분하고 전체 이미지 비율 보존. KO/EN alt·모바일 세로 배치 반영.
- 검증: `npm run check`, 한국어 PC·모바일 smoke 및 KO/EN 전환 통과. 27장 PC·모바일 하단 PNG 직접 확인. 증거: `exports/agent/2026-10-29T19-19-13-122Z-21164/`.


## 2026-11-12 회사 소개 개정

- 공식 지표 갱신: 운영 게임 6개 누적 방문 14,279,388회, 커뮤니티 7개 가입 합계 220,789명(그룹 간 중복 포함), 17:09 KST 기준.
- company-intro 13장 IP 전략 제거, 협업문의 13장으로 변경. KO/EN/JA 본편 13장·부록 4장 유지.
- 기존 공개 경로·배포 상태 유지, 한국어 개정 PDF는 별도 내보내기 폴더에 생성.
- 검증: npm run check, company-intro KO/EN/JA × 1280·390·320px smoke 통과. 한국어 PDF 17장 렌더 확인 완료.

- 추가 요청: 팀소개 제거. 본편 12장·부록 4장, 총 16장으로 변경하고 기존 지표 기준일 유지. 최종 PDF는 company-intro-20261112-v2 폴더에 별도 생성.
- 최종 추가 요청: 협업문의 뒤 부록 4장 모두 제거. 협업문의로 끝나는 총 12장, 최종 PDF는 company-intro-20261112-final 폴더에 생성.
- 최종 12장 검증: npm run check, KO/EN/JA × 1280·390·320px smoke 통과. PDF 12장 및 모바일 마지막 장 화면 확인 완료.


## 2026-11-18 신규 덱 nnn-dev-2611

- Git pull 오류 해결: 기존 로컬 수정과 겹친 개발 기록·수집 지표를 백업한 뒤 원격 23개 커밋을 fast-forward. 회사 소개 수정과 양쪽 개발 기록을 보존하고 지표는 2026-11-17 원격 수집본 유지. 기존 로컬 수집본은 stash와 tmp/git-pull-backups에 보존.
- nnn-dev-2611을 internal 대상 draft로 등록. 요청의 company-info는 실제 company-intro로 해석하여 기본 색상·서체·번호 제목·여백·브랜드 문구·모바일 형식을 이식. 기존 본문이나 지표 없이 표지·빈 본문·마무리 3장을 KO/EN/JA로 준비.
- 공통 런타임·16:9 셸·언어 전환·발표 컨트롤 재사용. 새 덱 코드·문서·목록 추가, 기본 draft 배포 정책 유지.
- 검증: npm run check·환경 진단 통과. 신규 덱 KO/EN/JA × 1280·390·320px smoke 9조합 통과(실패·경고 0건), PNG 27장 직접 확인. 한국어 PNG 3장·PDF 내보내기 성공. 증거: exports/agent/2026-11-18T01-54-28-336Z-5352/ 및 exports/decks/nnn-dev-2611/.


### 2026-11-18 — nnn-dev-2611을 11월 개발현황 7장으로 개편

- 사용자 목적에 맞춰 표지·마무리를 제외하고 개발 프로젝트 6종 소개 1장 + 개별 진행상황 6장으로 변경. 소개 페이지는 이미지·타이틀만 배치하고, 개별 페이지에는 주요 작업·진행상황·다음 계획 영역 준비.
- 6종 명단과 실제 스크린샷·11월 현황은 사용자 확인 대기. 기존 등록 현황만으로 6종을 추정하지 않고 6개 작성 슬롯 사용. 10월 진척도·콘셉트 이미지를 11월 실적으로 인용하지 않음.
- KO/EN/JA·회사 소개 기본 제목·번호·서체·색상·여백과 draft 유지. npm run check 및 9개 언어·폭 조합 smoke 통과(실패·경고 0건), PNG 69장 직접 확인. 증거: exports/agent/2026-11-18T02-03-25-434Z-10962/.


### 2026-11-18 — nnn-dev-2611 6종 확정 및 Jumpstart 형식 검토본

- 기존 개발 게임 4종에 Loppy ASMR Tower·Archer Simulator를 더해 본문 7장의 이름 확정. Jumpstart 게임 소개의 좌측 번호 목록·우측 이미지·프로젝트명·출시 예정/진척도 정보 카드 형식을 이식하고 회사 소개의 기본 제목·번호·서체·여백 유지.
- 사용자 최신 지시에 따라 형식만 검토할 수 있도록 주요 개발 내용·현재 진행상황·다음 계획과 일정·진척도는 빈 작성 영역으로 유지. 5종 기존 대표 이미지·개발 화면 연결, Archer는 이미지 자리 유지. 자산 4종의 덱 제목·alt를 각 content.json의 presentations.nnn-dev-2611에 추가.
- KO/EN/JA 및 draft 유지. npm run check·smoke 9조합 통과(실패·경고 0건), 7장·69PNG 직접 확인. 증거: exports/agent/2026-11-18T02-14-18-420Z-17095/.


### 2026-11-18 — nnn-dev-2611 프로젝트 순서 조정

- 사용자 지정에 따라 Tomato Splatter → Enchant a Weapon → Hunt a Slime을 앞에 배치. 나머지는 ASMR UGC Town → Loppy ASMR Tower → Archer Simulator 순서 유지. 소개 카드·상세 슬라이드·화면 번호·레지스트리 설명·문서 반영.
- npm run check·smoke 9조합 통과(실패·경고 0건), 변경한 소개·2·3·5장 PC·모바일 PNG 직접 확인. 증거: exports/agent/2026-11-18T02-30-32-928Z-25744/.


### 2026-11-18 — nnn-dev-2611 사용자 출시 목표 반영

- Tomato Splatter 2027년 1월경, Enchant a Weapon·ASMR UGC Town 2026년 11월, Hunt a Slime·Loppy ASMR Tower 2026년 12월, Archer Simulator 2027년 1월 말 목표를 각 상세 카드에 KO/EN/JA 반영. 현재 2026년 11월 기준으로 1월은 2027년으로 해석하고 라벨을 출시 목표로 명시.
- 사용자 제공 계획과 기준일을 덱 문서에 기록. 홈페이지와 다른 덱의 일정·운영 설정·수집 지표는 유지.
- npm run check·9조합 smoke 통과(실패·경고 0건), PC·언어별 320px 일정 화면 확인. 일본어 1月末 표기 보완 후 번역 검사·JA 320px 재검증 통과. 증거: exports/agent/2026-11-18T02-41-04-801Z-31095/ 및 2026-11-18T02-42-28-899Z-31945/.


### 2026-11-18 — nnn-dev-2611 사용자 개발 진척도 반영

- 사용자 제공 현황을 각 프로젝트 카드에 반영: Tomato Splatter 55%, Enchant a Weapon 90%, Hunt a Slime 60%, ASMR UGC Town 80%, Loppy ASMR Tower 65%, Archer Simulator 20%. Loppy ASMR Town 표기는 기존 Tower의 현황으로 처리.
- KO/EN/JA·한국어 초기 마크업·레지스트리 설명·출처 문서 동기화. 기존 출시 목표·7장 순서·본문 작성 영역 유지.
- npm run check·smoke 9조합 통과(실패·경고 0건), 상세 6장 PC·320px 진척도 카드 직접 확인. 증거: exports/agent/2026-11-18T02-46-29-358Z-34494/.


### 2026-11-18 — nnn-dev-2611 장르·타깃·재미 요약

- 상세 6장의 좌측 본문을 게임 장르·주요 타깃·핵심 재미로 정리하고 KO/EN/JA 간략 소개 작성. Tomato Splatter는 Jumpstart의 확정 서바이버·루팅 방향, Enchant a Weapon은 제작·강화·UGC, Hunt a Slime은 사냥·전리품·성장, ASMR UGC Town은 ASMR·탐험·수집, Loppy는 캐릭터 IP·ASMR 타워를 중심으로 요약.
- Archer는 프로젝트명을 바탕으로 한 활쏘기 시뮬레이터 콘셉트 제안임을 화면과 문서에 명시. 타깃은 기획에 맞춘 편집 제안으로 연령·이용자 성과를 추정하지 않음. 자산 4종의 소개 문구는 각 content.json의 새 덱 presentations에 보관.
- 기존 출시 목표·진척도·순서 유지. npm run check·smoke 9조합 통과(실패·경고 0건), 변경한 상세 6장 언어별 PC·모바일·하단 PNG 직접 확인. 증거: exports/agent/2026-11-18T02-56-08-608Z-39502/.


### 2026-11-18 — nnn-dev-2611 Archer Simulator 이미지 연결

- 사용자 첨부 이미지를 소개 1장과 Archer 상세 7장에 반영. PNG 원본을 docs/decks/nnn-dev-2611/source-images에 보존하고, 956×536 비율의 WebP 사본을 덱 assets에 연결(960,364 → 88,808바이트).
- KO/EN/JA alt·캐시 버전·자산 출처·레지스트리 설명 갱신. 기존 장르·타깃·재미 초안과 출시 목표·진척도 유지.
- npm run check·smoke 9조합 통과(실패·경고 0건), 1·7장 PC·모바일·언어별 하단 PNG 확인. 증거: exports/agent/2026-11-18T03-00-12-408Z-42507/.


### 2026-11-18 — nnn-dev-2611 타깃을 연령·성별 제안으로 표시

- 상세 6장의 주요 타깃을 연령과 성별 두 줄로 변경하고 KO/EN/JA 동기화. Tomato 13~24세·남성 중심, Enchant 10~18세·남성 중심, Hunt 10~18세·전체, ASMR 8~15세·여성 중심, Loppy 8~15세·여성 중심, Archer 9~16세·남성 중심을 기획 초안으로 제안.
- 화면에 주요 타깃(제안) 라벨을 표시하고 문서에 실제 이용자 통계가 아닌 기획 검토용 값임을 기록. 장르·재미·이미지·출시 목표·진척도 유지.
- npm run check·smoke 9조합 통과(실패·경고 0건), 상세 6장 언어별 PC·390·320px PNG 확인. 증거: exports/agent/2026-11-18T04-14-11-286Z-49303/.


### 2026-11-18 — nnn-dev-2611 사용자 타깃 보정

- 사용자 지시로 Loppy 8세 이하, ASMR UGC Town 8~12세, Tomato Splatter 15세 이상, Hunt a Slime 남성 중심, Archer 10~24세·전체 성별 반영. 미지정한 속성과 Enchant a Weapon의 10~18세·남성 중심은 유지.
- KO/EN/JA·초기 HTML·현재 소개 문서 동기화. 기존 7장 구성과 출시 목표·진척도 유지.
- npm run check·smoke 9조합 통과(실패·경고 0건), 변경한 5장 PC·언어별 모바일 PNG 확인. 증거: exports/agent/2026-11-18T04-22-13-839Z-52717/.


### 2026-11-18 — nnn-dev-2611 표시 제목 변경

- 덱 표시 제목을 2026년 11월 진행 중인 프로젝트로 변경. 등록 제목·브라우저 제목·첫 장·접근성 제목과 KO/EN/JA 및 문서 목록 동기화. 덱 ID·기존 주소·7장 구성 유지.
- npm run check·smoke 9조합 통과, PC·언어별 320px 제목 PNG 확인. 한국어 모바일 단어 줄바꿈 보완 후 KO 390·320px 2조합 재검증 통과 및 최종 PNG 확인.
- 증거: exports/agent/2026-11-18T04-26-34-156Z-55466/ 및 exports/agent/2026-11-18T04-28-37-297Z-56538/.


### 2026-11-18 — nnn-dev-2611 게임 설명 번호만 표시

- 첫 소개 페이지의 번호를 제거하고 게임 설명 6장의 제목 번호를 01~06으로 변경. 하단의 별도 페이지 카운터도 숨겨 화면에는 게임 번호만 표시.
- 공통 런타임·필수 DOM·7장 구성·이동 버튼·도트·해시 주소는 유지. 문서에 실제 순서와 화면 번호를 구분해 기록.
- npm run check·smoke 9조합 통과(실패·경고 0건), PC 전체 제목·하단 및 모바일 소개·첫/마지막 게임 PNG 확인. 증거: exports/agent/2026-11-18T04-34-19-310Z-59819/.


### 2026-11-18 — nnn-dev-2611 주요 타깃 항목명 간소화

- 6개 상세 슬라이드의 주요 타깃(제안)을 주요 타깃으로 변경. 영어 Draft·일본어 案도 해당 항목명에서 제거하고 캐시 버전·현재 문서 동기화.
- npm run check·KO 1280·320px smoke 2조합·언어 전환 통과, 대표 상세 PC·모바일 PNG 확인. 증거: exports/agent/2026-11-18T04-42-05-746Z-64194/.


### 2026-11-18 — nnn-dev-2611 중복 게임명 레이블 제거

- 게임 설명 1~6장의 출시 목표 위 중복 게임명을 제거하고 이미지와 정보 카드 사이 여백을 정리. 상단 제목·첫 장 소개 카드 제목은 유지.
- npm run check·KO 1280·320px smoke 2조합·언어 전환 통과, PC·모바일 PNG 확인. 증거: exports/agent/2026-11-18T04-44-32-684Z-65714/.


### 2026-11-18 — nnn-dev-2611 영어 발표 원고 최종 교정

- 북미 게임 업계 실무자 대상 발표에 맞춰 영어 7장 전체 문구를 검토하고 제목·장르·타깃·핵심 재미·alt·출시 목표 표현을 다듬음. 영어 제목은 Games in Development · November 2026으로 통일하고 UGC 보상을 avatar items로 구체화.
- 프로젝트 4종의 presentations.nnn-dev-2611.en 원본과 덱 공통 사전·등록 제목·캐시 버전·현재 원고 문서를 동기화. 사용자 제공 수치·일정·대상 연령·성별과 게임명 의미 유지.
- npm run check·agent:doctor·EN 1280·390·320px smoke 3조합 통과(실패·경고 0건). PC·320px 전체 7장과 390px 대표 화면·스크롤 하단 PNG 확인. 증거: exports/agent/2026-11-18T04-48-58-592Z-68103/report.json.


### 2026-11-18 — nnn-dev-2611 Enchant a Weapon 장르 보완

- 사용자 제공 개발 정보에 따라 Enchant a Weapon 장르에 AD&D 룰 기반 RPG 설명을 KO/EN/JA로 추가. 발표 전용 콘텐츠 원본·HTML 기본 문구·캐시 버전·원고 문서 동기화.
- npm run check·KO/EN/JA × 1280·320px smoke 6조합 통과(실패·경고 0건). 영어 PC와 3개 언어 모바일 PNG 확인. 증거: exports/agent/2026-11-18T04-52-38-999Z-70968/report.json.


### 2026-11-18 — nnn-dev-2611 공개 및 홈페이지 최신 지표 배포

- 사용자 배포 요청으로 신규 덱을 draft에서 active로 전환. 공개 주소는 https://www.triplengames.com/nnn-dev-2611/이며 영어는 ?lang=en으로 열 수 있다. noindex·사이트맵 제외·기존 공통 런타임을 유지.
- Roblox 공식 API로 2026-11-18 13:55 KST 지표 갱신: 게임 6종·커뮤니티 7개, 운영 게임 6개, 누적 방문 14,309,273 → 14,311,978, 커뮤니티 가입 합계 222,409 → 222,531. 수집 실패·방문 수 감소 없음.
- 배포 범위는 신규 덱·최신 지표·관련 문서. 기존 회사 소개 12장 편집과 참고 원본은 별도 작업으로 보존하며 배포에 포함하지 않음.
- 배포할 파일만 분리한 작업 경로에서 npm run check 통과. 홈페이지·신규 덱 KO/EN/JA × 1280·390·320px smoke 18조합 통과(실패·경고 0건), 대표 PC·모바일 PNG 직접 확인. active 운영 산출물·7장·noindex·사이트맵 제외 확인. 증거: exports/agent/2026-11-18T04-57-16-655Z-73669/report.json.


### 2026-12-03 — Jumpstart 2026.12.3 진행현황 챕터 5장 추가

- 기존 27장 뒤에 `2026.12.3` 진행현황 챕터 5장(28~32장)을 추가해 총 32장으로 확장: `progress-2026-12-03`(표지), `progress-2026-12-03-summary`(개발 계획·비교 타임라인), `progress-2026-12-03-stage-1`(Enchant a Weapon), `progress-2026-12-03-stage-2`(Hunt a Slime), `progress-2026-12-03-stage-3`(Tomato Splatter).
- 리포팅 게임 3종과 2026.10.29 챕터의 기본 레이아웃·비교 타임라인·목록 간격 규칙을 유지하고, KO/EN 문구를 독립 키(`progress_2026_12_03_*`)로 분리. 상단 날짜는 `2026.12.3`이며 본문·목표 상태·출시 일정·진척도와 타임라인 기준일은 직전 2026.10.29 값을 복사한 후속 편집용 초안.
- `decks/jumpstart/` 캐시 버전(`?v=20261203-1`)과 `#deckTotal`(32)을 갱신하고 `docs/decks/jumpstart/README.md`에 구성 및 후속 갱신 안내를 기록.
- 검증: `npm run check` 통과(32장, KO/EN 각 383키, 경고 0건). `/jumpstart/` KO/EN × 1280·390·320px smoke 6조합 통과(실패·경고 0건). 28~32장 KO/EN 1280px 및 KO 320px PNG 직접 확인. 증거: `exports/agent/2026-12-02T14-33-16-712Z-3318/report.json`.


### 2026-12-03 — 전체 덱 소스 로컬 `file://` 직접 열람 지원 및 배포 경로 자동 매핑

- 전체 덱 5종(`jumpstart`, `company-intro`, `nnn-dev-2611`, `company`, `nnn`)과 신규 덱 템플릿(`.agents/skills/new-deck/assets/index.html`)의 공용 런타임·자산·이미지 경로를 저장소 기준 상대 경로(`../shared/`, `../../shared/assets/`, `../../shared/images/`)로 전환하고 `{{project:...:image}}` 마커를 `data-project-image` 속성 + 실제 상대 경로로 교체.
- `scripts/sync-decks.js`(`npm run sync:decks`)를 추가해 `shared/assets/www-*/content.json`의 발표 이미지·초기 KO 문구와 `slides.js`의 `/* @project-i18n:start */ ... /* @project-i18n:end */` 번역 블록을 덱 소스에 동기화.
- `scripts/lib/project-content.js`가 `dist/` 빌드 시 소스 경로를 기존 도메인 배포 경로(`../slides/shared/`, `../assets/`, `../images/`)로 자동 변환하도록 확장해 기존 배포 URL을 100% 유지. `decks/shared/deck.js`의 `history.replaceState`에 `file://` 예외 대비 `try/catch` 보강.
- `scripts/check-links.js`·`scripts/check-i18n.js`·`scripts/check-data.js`·`deck-policy.test.js`·`agent-harness.test.js`·`decks/README.md`를 새 로컬 열람·동기화 검증 규칙에 맞게 갱신.
- 검증: `npm run check`(링크 643건·덱 로컬 소스 5개 포함), `npm run agent:test`(4/4), Playwright Chromium `file://` 직접 열람 5종 전체(이미지 194개 누락 0건·슬라이드 이동·언어 전환 통과), 활성 덱 3종(`/jumpstart/`, `/company-intro/`, `/nnn-dev-2611/`) smoke 24조합 통과(실패·경고 0건) 및 대표 PNG 직접 확인. 증거: `exports/agent/2026-12-02T17-13-07-649Z-26479/report.json`.


### 2026-12-11 — Enchant a Weapon 운영 중 전환 및 히어로 집계 포함

- 사용자 요청으로 `enchanted-weapon`을 development → active로 전환. `shared/data/projects.json`에 placeId `102423613253522`, universeId `10774525426`, `reporting.collectMetrics`·`includeInHeroProjectCount`·`includeInHeroVisitTotal`을 `true`로 설정. 상단 고정(`pinned`, `order: 10`)과 홈 노출은 유지.
- `shared/assets/www-enchant-a-weapon/content.json`: 출시 월 2026-10 → 2026-12, 플레이 링크와 NNN Weapon Master 커뮤니티(916094546) 링크 추가, 히어로·스냅샷 상태를 KO/EN/JA 운영 문구로 교체, 플레이·커뮤니티 CTA와 관련 링크 추가, 상태로 레이아웃을 정하도록 `mode` 제거. 커뮤니티는 이미 구독자 합계에 포함되어 있음.
- Roblox 공식 API로 2026-12-11 01:13 KST 지표 갱신(`npm run update:metrics`): Enchant a Weapon은 방문 1,593·플레이 중 5·즐겨찾기 33·좋아요 55.6%. 히어로는 운영 프로젝트 6 → 7, 누적 방문 14,404,588(12-10 수집) → 14,410,065, 커뮤니티 가입 합계 227,052 → 227,238.
- 검증: `npm run check` 통과(링크 643건, 데이터·i18n 경고 0건, 테스트 5/5). `/`, `/projects-roblox.html`, `/enchanted-weapon.html` KO/EN/JA × 1280·390·320px smoke 27조합 통과(실패·경고 0건), 홈 히어로·카드·상세 PNG 직접 확인. 증거: `exports/agent/2026-12-10T16-09-12-952Z-28680/report.json`.


### 2026-12-11 — Jumpstart 34장 아트 진척률 갱신

- Tomato Splatter의 전장 15종 제작 완료를 로비·몬스터 애셋과 분리해 KO/EN 아트 완료 목록에 표시.
- `03 전투시스템 제작 중`을 KO/EN 진행 항목에 추가하고 아트 진척률을 04로 변경.
- 28~34장 영문 문구를 북미 게임업계 표현으로 정리하고 신규 콘텐츠 플레이테스트·무기 조합 120개를 명시.


### 2026-12-29 — 홈페이지 순수 WebGL2 3D 스테이지 및 인터랙션 고도화 (1~2단계)

- 외부 라이브러리 의존성 없이 순수 WebGL2 엔진 `site/js/webgl-stage.js`를 추가하고 `site/_partials/head-common.html`을 통해 홈페이지 전체 14개 페이지에 `defer` 로드(`site/privacy/`·`decks/` 제외).
- 홈 히어로(`.hero`, `data-webgl-stage="hero"`): 볼류메트릭 스튜디오 셰이더, 원근 Roblox 베이스플레이트 그리드, 인스탄싱 3D 복셀, `projects.json` 연동 운영 게임 상위 3종 3D 플로팅 쇼케이스 카드(데스크톱), 3D 심도 파티클 구현. 기존 다국어·실시간 지표·CTA 구조 유지.
- 서브 페이지 배너(`.page-header`, 동적 `.project-header`): 중앙 텍스트 대비를 비워 둔 좌우 날개 3D 복셀 앰비언트 프리셋 자동 적용 및 언어 전환·DOM 교체 시 WebGL 컨텍스트(`WEBGL_lose_context`) 자동 해제.
- 홈 UGC 스포트라이트(`#home-ugc-spotlight`): 기존 `<img>` 폴백을 유지하며 5장 UGC 아트워크 기반 3D 인터랙티브 드래그 턴테이블 프리뷰와 KO/EN/JA 힌트 배지(`ugc_3d_hint`) 추가. 프로젝트·커뮤니티·히어로 통계 카드에 이벤트 위임 기반 3D 틸트 + 스펙큘러 광택 적용.
- 접근성·성능·안정성: `IntersectionObserver` 및 `visibilitychange` 유휴 정지, DPR ≤ 2 제한, `prefers-reduced-motion: reduce` 정적 1프레임 렌더, WebGL 미지원·컨텍스트 유실 시 기존 CSS 배경/이미지로 무오류 폴백.
- 검증: `npm run check`(링크 669건·i18n KO/EN/JA 각 99키·data·ESLint·deck-policy 5/5), `npm run agent:test`(4/4), `/`, `/projects-roblox.html`, `/contact.html`, `/enchanted-weapon.html`, `/hunt-a-slime.html` KO/EN/JA × 1280·390·320px smoke 45조합 통과(실패·경고 0건), 일반 모션 환경 Playwright로 카드 3D 틸트·UGC 드래그·언어 전환 컨텍스트 정리 확인 및 PC/모바일 PNG 직접 검수. 증거: `exports/agent/2026-12-29T13-09-35-614Z-69485/report.json`.


### 2026-12-29 — 히어로 3D 게임 카드 인터랙션 고도화 (운영 7종 3D 캐러셀)

- `site/js/webgl-stage.js`의 히어로 3D 쇼케이스를 정적 3장에서 `projects.json` 운영 게임 전체(현재 7종, `pinned` 우선 → 방문 수 내림차순) 원형 3D 캐러셀로 확장.
- 4×4 역행렬 언프로젝션 + 모델 행렬 평면 교차 기반 3D 레이캐스팅을 추가해 중앙 포커스 카드 호버 팝업·정면 정렬·글로우 강화(`uHighlight`) 및 클릭 시 해당 프로젝트 상세 페이지 이동(기존 CTA 추적 연계), 사이드 카드 클릭 시 부드러운 3D 회전 전환, 좌/우 드래그 스와이프, 6초 자동 순환(호버·포커스·`reducedMotion` 일시 정지) 구현.
- `site/index.html`·`site/styles/tailwind.css`·`site/js/i18n.js`: 데스크톱(`>= 1024px`, WebGL 활성 시) 우측 하단에 글래스모피즘 쇼케이스 HUD(`.hero-showcase-dock`) 추가. 현재 게임 제목·방문 수·좋아요%·상세 링크·이전/다음 버튼·7개 도트 인디케이터·키보드 좌/우 화살표 조작을 지원하며 `languageChanged` 이벤트로 KO/EN/JA 실시간 동기화. 모바일(390/320px)과 WebGL 폴백 레이아웃은 그대로 유지.
- 검증: `npm run check`(링크 670건·i18n KO/EN/JA 각 104키·data·ESLint·deck-policy 5/5), 홈 `/` KO/EN/JA × 1280·390·320px smoke 9조합 통과(실패·경고 0건). 일반 모션 Playwright로 7종 로드·3D 레이캐스팅 호버·사이드 카드 클릭 전환·HUD/도트/언어 전환·중앙 카드 직접 클릭 상세 페이지 네비게이션(`/free-ugc-rng.html`)·콘솔 에러 0건 확인 및 최종 PNG 직접 검수. 증거: `exports/agent/2026-12-29T13-30-42-593Z-85275/report.json`.


### 2026-12-29 — 풀블리드 다크 글래스 헤더 및 커뮤니티 다크 글래스 브릿지 밴드

- `site/styles/tailwind.css`·`site/js/main.js`: 공통 고정 헤더(`.main-header`)를 최상단 반투명 다크 글래스로 전환하고 `.hero`·`.page-header`·`.project-header`의 `mt-16`을 상단 패딩으로 흡수해 WebGL 배경이 헤더 뒤까지 풀블리드로 이어지도록 개선. 투명 PNG 노란 로고의 대비를 높이고, 다크 구간 하단 경계(`getBoundingClientRect().bottom`) 기준으로 화이트 본문 진입 시 `.scrolled` 화이트 글래스로 자연스럽게 전환(모바일 드롭다운도 다크/화이트 상태 동기화).
- `.community-section`: 히어로 WebGL 하단에서 자연스럽게 이어지는 딥 네이비~슬레이트 다크 글래스 브릿지 밴드로 리디자인. 총 가입자 수 발광 필 배지, 다크 글래스 카드·아이콘 시안 링·글래스 방문 버튼, 다크 페이드 스크롤러 및 원형 글래스 좌/우 내비게이션 적용.
- 검증: `npm run check` 통과, `/`, `/projects-roblox.html`, `/contact.html`, `/enchanted-weapon.html`, `/hunt-a-slime.html` KO/EN/JA × 1280·390·320px smoke 45조합 통과(실패·경고 0건), Playwright 스크롤 테마 전환(`atTop` → `inDarkZone` → `inWhiteBody`) 확인 및 PC/모바일/서브 페이지 PNG 직접 검수. 증거: `exports/agent/2026-12-29T13-38-37-257Z-92610/report.json`.


### 2026-12-29 — 히어로 추상 도형 제거 및 실제 게임 씬 WebGL2 연출 전환

- `site/js/webgl-stage.js`에서 추상 복셀 큐브 지오메트리·셰이더를 모두 제거하고, 실제 게임 썸네일·대표 아트워크·인게임 갤러리 스크린샷을 활용한 3가지 WebGL2 게임 씬 연출로 재설계.
- 홈 히어로(`hero`): 우측 7종 3D 캐러셀의 현재 포커스 게임이 바뀔 때마다 배경 전체 게임 씬이 밝기 기반 2.5D 깊이 패럴랙스 + 9-tap 소프트 시네마 디포커스로 실시간 크로스페이드 전환.
- 프로젝트 상세 배너(`detail`, 11개 전체): `ProjectDetailConfigs`와 `projects.json`에서 해당 게임 대표 씬과 갤러리 이미지를 자동 수집해 2.5D 시네마틱 백드롭으로 깔고, 갤러리 2장 이상 보유 게임은 데스크톱 좌/우 여백(`halfW * 0.77~0.94`)에 중앙 텍스트를 가리지 않는 3D 인게임 갤러리 날개 카드로 배치.
- Roblox 프로젝트 목록·문의 배너(`wall`, `projects-roblox.html`, `contact.html`): `projects.json` 전체 게임 썸네일(11종, `projects-data.js` 미로드 페이지용 직접 fetch 폴백 포함)을 2행 × 10타일 교차 스크롤 3D 파노라마 월로 화면 좌우 풀스팬 렌더링하고 중앙 텍스트 가독성 마스크 적용.
- 검증: `npm run check`(링크 670건·i18n KO/EN/JA 각 104키·data·ESLint·deck-policy 5/5), `/`, `/projects-roblox.html`, `/contact.html`, `/enchanted-weapon.html`, `/korean-spa.html`, `/hunt-a-slime.html` KO/EN/JA × 1280·390·320px smoke 54조합 통과(실패·경고 0건), 일반 모션 Playwright 백드롭 크로스페이드 확인 및 PC/모바일 PNG 직접 검수. 증거: `exports/agent/2026-12-29T13-57-14-934Z-9440/report.json`.


### 2026-12-29 — 히어로 풀폭 물리 놀이터 개편·4중 텍스트 보호 & 우측 하단 아이콘 버튼

- 사용자 피드백에 따라 9-tap 블러·배경 유체·놀이터 네모 틀을 모두 제거하고, 순수 WebGL2 **클린 다크 스튜디오 마이크로 도트 무대 + 상호작용 전용 충격파 링 & 충돌 스파크 엔진**(`site/js/webgl-stage.js`)과 **히어로 전체 풀폭 물리 게임 카드 공간**(`.hero-playground-layer`)으로 개편.
- 4중 텍스트 보호 설계: ① Z-index 계층 분리(`z-0` 캔버스 · `z-10` 풀폭 물리 카드 · `z-20` 텍스트/CTA/통계 · `z-30` 우측 하단 아이콘 버튼) 및 선택적 포인터 통과, ② 좌측 `.hero-content` 영역 겹침 비율 기반 실시간 자동 디밍(`opacity 1.0 → 0.26`)·미세 축소, ③ 고속 던지기 시 좌측 벽까지 통과하되 감속하면 우측 열린 공간으로 서서히 복귀시키는 소프트 안전지대 자기장, ④ 상단 고정 헤더(64px) 아래 안전 경계 제한 및 `hero-stat` 대비 보강(`bg-slate-950/65`).
- 우측 하단에 원형 아이콘 버튼 2개(⚡ 충격파 / ⊞ 정렬, KO/EN/JA 호버·포커스 툴팁) 배치. `html:lang(ko)` 한정 `word-break: keep-all` 적용. 서브 페이지(`.page-header`, `.project-header`)와 UGC 3D 턴테이블도 클린 스튜디오 무대 + 선명한 3D 게임 아트워크로 통일.
- 검증: `npm run check`(링크 669건·i18n KO/EN/JA 각 102키·data·ESLint·deck-policy 5/5), 홈 KO/EN/JA × 1280·390·320px `agent:smoke` 9조합 및 서브 페이지 45조합 통과(실패·경고 0건). 일반 모션 Playwright로 좌측 풀폭 던지기(`x: 102`)·텍스트 뒤 자동 디밍(`opacity: 0.47`)·소프트 자기장 우측 복귀(`x: 845, opacity: 0.97`)·FAB 충격파(`80건` 링/스파크)·콘솔 에러 0건 확인 및 라이브 캡처(`exports/agent/full-playground-live/`)·최종 PNG 직접 검수. 증거: `exports/agent/2026-12-29T14-52-38-335Z-49220/report.json`.


### 2026-12-30 — 공통 헤더 브랜드 워드마크(`NNN GAMES`) 타이포그래피 고도화

- `site/_partials/head-common.html`: Google Fonts에서 `Bricolage Grotesque`(`wght@500;800`, `&text=NNN%20GAMES` 경량 서브셋)를 별도 로드해 페이지 로드 부담 없이 워드마크 전용 서체 적용.
- `site/_partials/header.html`·`site/styles/tailwind.css`: 8개 시안 비교 후 확정한 위트·친근 방향(E안)으로 `.logo-text`를 `NNN`(`.logo-word-primary`, 800·`0.01em`·고대비)과 `GAMES`(`.logo-word-secondary`, 500·`0.13em`·미세 명도 대비) 2단 워드마크 구조로 재구성. 상단 다크 글래스 헤더(`#FFFFFF` / `slate-200/80`)와 본문 `.scrolled` 화이트 헤더(`#1F242B` / `#64748B`, WCAG AA 4.5:1+) 및 호버 상태를 함께 전환하며 320px 모바일 폭까지 여유 간격(90px) 확보.
- 검증: `npm run check`(링크 669건·i18n KO/EN/JA 각 102키·data·ESLint·deck-policy 5/5), `/`, `/projects-roblox.html`, `/contact.html`, `/enchanted-weapon.html` KO/EN/JA × 1280·390·320px `agent:smoke` 36조합 통과(실패·경고 0건). 2× 고해상도 Playwright로 `Bricolage Grotesque` 500/800 로드(HTTP 200), 다크/스크롤 화이트 헤더 전환, 320px 간격(90px·넘침 없음) 및 근접 PNG 직접 검수. 증거: `exports/agent/2026-12-29T15-20-01-057Z-67473/report.json`, `exports/agent/wordmark-final/`.


### 2026-12-30 — 모바일·크로스브라우저 최적화 점검 및 개선

- **Safari/iOS CSS 호환성 복구** (`scripts/build.js`, `package.json`): Tailwind CLI에 `--postcss`를 전달하고 `package.json`에 `browserslist`(`defaults`, `iOS >= 15`, `Safari >= 15`)를 지정해 `autoprefixer`가 `-webkit-backdrop-filter`와 `-webkit-user-select`를 자동 출력하도록 수정.
- **모바일 네트워크·CPU·배터리 최적화** (`site/js/webgl-stage.js`, `site/js/main.js`, `site/js/project-renderer.js`, `site/index.html`, `site/_partials/head-common.html`, `tailwind.config.js`):
  - 모바일(`< 1024px`)에서 숨겨진 데스크톱 히어로 물리 카드 7장의 DOM 생성·eager 이미지 다운로드를 중단하고 `>= 1024px` 리사이즈 시에만 지연 마운트(상세 페이지 3D 갤러리 날개 텍스처도 동일).
  - UGC 3D 턴테이블(`#home-ugc-spotlight`) 텍스처 로드를 `IntersectionObserver(rootMargin: 320px)`로 지연하고 모바일 터치 스크롤이 막히지 않도록 `touch-action: pan-y` 적용.
  - 모바일 WebGL DPR 상한을 `1.5`로 낮춰 GPU 필레이트 44% 절감(`780×1620` → `585×1215`), 충격파/스파크가 없는 모바일 유휴 상태는 ~20fps로 절전 후 탭 시 즉시 60fps 복귀.
  - 커뮤니티 아이콘·프로젝트 카드·UGC 폴백 이미지에 `loading="lazy" decoding="async"` 적용, 미사용 `Poppins` 및 `Noto Sans KR:300` 폰트 선언 제거(Google Fonts CSS ~99KB 절감).
- **공용 프리뷰 JPEG 무손실 해상도 재압축**: 8개 대용량 프리뷰 JPEG(`fruit-battls-preview.jpg`, `tfr-preview.jpg`, `eaw-preview.jpg`, `ks-preview.jpg`, `asmr-ugc-town-preview.jpg`, `tss-preview.jpg`, `nnnugc-main.jpg`, `nnnugc-preview.jpg`)를 원본 픽셀 해상도·파일명 그대로 `mozjpeg q82` 재인코딩(5,134KB → 1,136KB, 78% 감소 · 홈페이지/덱 참조 무변경).
- **태블릿·모바일 UX 보완** (`site/styles/tailwind.css`, `site/js/webgl-stage.js`): `1024px` 태블릿 가로 화면 히어로 텍스트 최대 폭(`lg:max-w-[30.5rem] xl:max-w-[35.5rem]`)과 카드 배치를 조정해 겹침 `1 → 0` 해소, 모바일 드롭다운 메뉴 배경 불투명도(`bg-slate-950/[0.98]`) 및 터치 영역(`40px`) 보강, FAB 호버 툴팁을 `@media (hover: hover) and (pointer: fine)`로 한정.
- **실측 전/후 비교(모바일 4× CPU 스로틀 · `390×844` DPR 3)**: 초기 전송량 `6,943KB → 1,900KB`(-72.6%, 스크롤 포함 전체 `2,914KB` -58.0%), 이미지 전송량 `5,924KB → 967KB`(-83.7%), 초기 eager 이미지 `15개 → 1개`, FCP/LCP `688ms → 516ms`(-25%), `load` `1,439ms → 951ms`(-34%), 최대 Long Task `339ms → 129ms`(-62%), CLS `0`. WebGL 비활성화·Google Fonts 차단 오프라인 폴백 모두 콘솔 에러 0건.
- **검증**: `npm run check`·`npm run agent:test`(4/4)·`npm run agent:doctor` 통과, 전체 사이트 5종 + 활성 덱 3종 `npm run agent:smoke` 69조합(스크린샷 559장) 통과(실패 0건, 로컬·덱 경고 0건 — `/tower-flood-race.html` 외부 YouTube/TikTok oEmbed 요청 경고 35건 제외). 증거: `exports/agent/2026-12-29T15-33-42-444Z-77436/report.json`, `exports/agent/opt-audit-after/audit-after.json`.


### 2026-12-30 — 전체 사이트 타이포그래피 개편 (2안) 및 언어별 폰트 격리 최적화

- **서체 시스템 (2안 · 위트·친근 일관형)** (`site/_partials/head-common.html`, `site/styles/tailwind.css`, `tailwind.config.js`, `site/js/i18n.js`):
  - **공통 영문·숫자 디스플레이(`--font-display`)**: `Bricolage Grotesque`(`wght@500..800`) — 워드마크(`NNN GAMES`), `h1~h6`, KPI 숫자(`.hero-stat strong`, `.project-kpi-value`, `tabular-nums`), 섹션 키커·영문 게임 타이틀에 통일 적용.
  - **공통 영문 본문(`--font-sans`)**: `Plus Jakarta Sans`(`wght@400..700`) — Google Fonts 단일 가변축 CSS `3.2KB` + WOFF2 2개 `66.6KB`로 초경량 로드.
  - **한국어(`ko`) 최적화**: `SUIT-Variable(624KB)` 대신 정적 필수 2웨이트(`SUIT-Regular` 163.7KB + `SUIT-Bold` 167.4KB = `331.1KB`, -47%)를 `tailwind.css`에 직접 `@font-face` 선언(`font-display: swap`으로 FOIT 제거, 한글 `unicode-range` 한정, 추가 CSS 왕복 0회). `M PLUS 2` 미로드.
  - **영어(`en`) 최적화**: `html:lang(en)`에서 CJK 서체 참조 제거 + 헤더 언어 전환기 비활성 언어 버튼(`한국어`/`日本語`) OS 시스템 폴백 격리 + `<head>` 선행 언어 동기화 스니펫으로 **한국어·일본어 CJK 폰트 0KB 다운로드** 달성(총 `66.6KB` + CSS `3.2KB`).
  - **일본어(`ja`) 최적화**: `M PLUS 2`(`wght@400..700` 가변축 동적 서브셋, CSS `108.4KB`)를 `head-common.html` 선행 스크립트와 `i18n.js`의 `ensureLanguageFont('ja')`로 일본어 선택 시에만 온디맨드 로드. `SUIT` 0KB.
- **검증**: `npm run check`(빌드 219개 파일·i18n KO/EN/JA 102키·링크 669건·data·ESLint·deck-policy 5/5) 통과. `/`, `/projects-roblox.html`, `/contact.html`, `/enchanted-weapon.html` KO/EN/JA × 1280·390·320px `agent:smoke` 36조합 통과(실패·경고 0건). 언어별 격리·동적 전환(`EN → JA → KO`) 네트워크 실측 및 KO/EN/JA 2× 스크린샷·모바일 320px·상세 페이지 직접 검수. 증거: `exports/agent/2026-12-29T16-24-30-401Z-9124/report.json`, `exports/agent/font-opt-verify/`.


### 2026-12-30 — SEO · AEO · GEO 전면 최적화 (정적 프리렌더 · JSON-LD · 다국어 URL · `llms.txt`)

- **빌드 타임 SEO/AEO/GEO 엔진** (`scripts/lib/seo-geo.js`, `scripts/build.js`):
  - **정적 HTML 프리렌더(No-JS 크롤러 대응)**: 홈 히어로 지표(`--` 제거)·커뮤니티 7종·추천 프로젝트 카드, 목록 페이지 전체 카드, 프로젝트 상세 11종 전체(`19자/H1 0개` → `569~1,199자/H1 1개`, 개요·특징·공식 Roblox 링크·지표)를 빌드 시 정적 HTML에 사전 렌더링.
  - **기술 SEO 메타·다국어 정적 라우트**: KO 루트(`/`) 외에 `/en/`, `/ja/` 정적 경로(14종 × 3언어 = 42페이지)를 자동 생성하고 전 페이지 `canonical`, `hreflang(ko/en/ja/x-default)`, `og:url`, `og:locale`, 절대 URL `og:image`/`twitter:image`, `<lastmod>` 및 `xhtml:link` 다국어 `sitemap.xml`(43개 URL · 덱 제외)을 자동 생성.
  - **다국어 하위 경로 자산 지원** (`site/js/utils.js`, `site/js/i18n.js`, `site/_partials/head-common.html`, `site/js/*.js`, `site/js/project-details/*.js`): `data-lang-route`·`data-asset-base` 및 `NNNUtils.assetPath()`를 도입해 `/en/`, `/ja/` 하위 경로에서도 데이터·이미지·WebGL2·영상 목록이 로컬 404 없이 동작하며 헤더 언어 전환기가 실제 크롤링 가능한 URL을 연결.
  - **Schema.org JSON-LD 자동 주입 (AEO)**: 홈(`Organization` + `sameAs` 7개 Roblox 커뮤니티 · `WebSite` · `ItemList` · `FAQPage`), 목록(`CollectionPage` · `ItemList` · `BreadcrumbList`), 상세 11종(`VideoGame` + `interactionStatistic` 방문 수 · `BreadcrumbList`), 문의(`ContactPage` · `BreadcrumbList`) 자동 생성.
  - **AEO FAQ & GEO 인덱스** (`site/index.html`, `site/js/i18n.js`, `site/styles/tailwind.css`, `site/robots.txt`): 홈 하단에 KO/EN/JA 5문항 네이티브 `<details>/<summary>` FAQ 섹션 추가, `/llms.txt`(5.4KB) 및 `/llms-full.txt`(31.8KB) 빌드 자동 생성, `robots.txt` AI 검색·답변 크롤러 정책 명시. `site/privacy/` 원문 및 발표 덱 `noindex`/사이트맵 제외 정책 유지.
- **검증**: `npm run check`(파일 249개·페이지 42개·sitemap 43개 URL·`check:i18n` KO/EN/JA 각 115키·`check:links` 1,545건·`check:data`·ESLint·`deck-policy.test.js` 5/5), `npm run agent:test`(4/4), `/`, `/projects-roblox.html`, `/contact.html`, `/enchanted-weapon.html` `agent:smoke` 36조합(실패·경고 0건) 통과. Playwright로 `/`, `/en/`, `/ja/`, `/en/projects-roblox.html`, `/ja/contact.html`, `/en/enchanted-weapon.html`, `/ja/tower-flood-race.html`, `/en/fruit-battles.html`, `/en/nnn-ugc.html`의 로컬 4xx 0건·깨진 이미지 0건·JSON-LD·`canonical`·`/llms.txt`·`/llms-full.txt` HTTP 200 확인 및 FAQ·상세·320px PNG 직접 검수. 증거: `exports/agent/2026-12-29T16-51-25-005Z-28151/report.json`, `exports/agent/seo-geo-verify/`.


### 2026-12-30 — 신규 Roblox 커뮤니티 추가 (`Pororo Universe`)

- `shared/data/community-groups.json`: `Pororo Universe`(`235362857`, `https://www.roblox.com/communities/235362857/Pororo-Universe#!/about`)를 활성(`active`), 홈 노출(`showOnHomepage: true`), 히어로 구독자 합계 포함(`includeInHeroSubscriberTotal: true`)으로 등록(총 8개 커뮤니티).
- `scripts/update-metrics.js`: Roblox Groups API 속도 제한(429) 대응을 위해 그룹 정보 조회를 순차 간격·재시도로 변경하고, 신규·오래된 항목 우선 조회 및 조회 실패 시 이전 정상 지표 폴백을 추가. `npm run update:metrics`로 `Pororo Universe`(475명·아이콘) 포함 8개 그룹과 히어로 구독자 합계(`231,832`명)를 `shared/data/communities.json`에 반영.
- `site/index.html`, `site/js/i18n.js`, `docs/site/prd.md`: 홈 FAQ(`faq_a4`, KO/EN/JA)와 PRD에 `Pororo Universe` 커뮤니티를 반영. 빌드 산출물(`dist/index.html`, `dist/en/`, `dist/ja/`, `dist/llms.txt`, `dist/llms-full.txt`, `Organization.sameAs`)에 자동 반영.
- **검증**: `npm run check`(빌드 249개 파일·i18n KO/EN/JA 115키·링크 1,545건·data 8개 그룹/231,832명·ESLint·deck-policy 5/5) 및 `npm run agent:smoke -- --pages /` KO/EN/JA × 1280·390·320px 9조합 통과(실패·경고 0건), 스크린샷 직접 확인. 증거: `exports/agent/2026-12-29T17-55-42-395Z-75135/report.json`.
