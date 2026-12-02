# 신규 회사 소개

대상: 협력사·브랜드/IP 파트너  
상태: 공개 (`active`, 2026-10-20 전환)  
언어: KO/EN/JA  
구성: 총 12장, 협업문의로 종료 (부록 없음)

자산 폴더가 있는 등록 프로젝트의 제목·장르·소개·alt는 프로젝트 JSON의 `presentations.company-intro`에서 관리합니다. Korean Spa 포트폴리오 소개도 같은 JSON에 포함됩니다. 전체 자산 매핑은 `docs/projects/asset-content.md`를 따르며 지표 인용·기준일은 덱에 유지합니다.

Tower Flood Race 제목·장르·alt는 `shared/assets/www-tower-flood-race/content.json`의 `presentations.company-intro`에서 KO/EN/JA로 관리합니다. 프리뷰 마커를 게임 소개·연혁 이미지에 함께 적용하며 기존 지표 인용과 기준일은 덱에 유지합니다.

Tomato Splatter 제목·소개·이미지 alt는 `shared/assets/www-tomato-splatter/content.json`의 `presentations.company-intro`에서 KO/EN/JA로 관리하며 프리뷰 마커는 `project.image`를 사용합니다.

Enchant a Weapon의 KO/EN/JA 제목·소개·alt는 `shared/assets/www-enchant-a-weapon/content.json`의 `presentations.company-intro`에서 관리합니다. 프리뷰 마커는 `project.image`를 사용합니다.

ASMR UGC Town도 `shared/assets/www-asmr-ugc-town/content.json`의 `presentations.company-intro`에서 KO/EN/JA 제목·소개·이미지 alt를 관리합니다. 프리뷰 이미지 마커는 `project.image`를 사용합니다.

Hunt a Slime의 제목·소개·이미지 alt는 `shared/assets/www-hunt-a-slime/content.json`의 `presentations.company-intro`에서 KO/EN/JA로 관리합니다. 빌드가 DECK_I18N과 초기 HTML에 반영합니다. 이미지 마커는 같은 JSON의 `project.image`를 사용하며, 발표에서 인용하는 출시 예정 월과 기타 설명은 이 덱에서 관리합니다.

2026-10-01 보관한 `company`·`nnn`의 이미지·설명을 재구성하고 현행 운영 게임 6종, 개발 게임 4종, NNN UGC 제작 프로젝트와 최신 공개 지표를 반영했습니다. 타이틀은 두 단어 이내의 개념명으로 통일합니다. 기존 덱 소스는 보존합니다.

## 구성과 근거

- [보관 덱 비교 검토](comparison.md): 공통 주제·차이와 검토 당시 데이터.
- [슬라이드 구성안](slide-outline.md): 확정 목차와 장별 메시지·자료 기준.
- [이미지 레이아웃 기준](design.md): 원본 전체 보존과 12장별 이미지 배치.
- [제작 출처](sources.md): 고정 지표·프로젝트·문구·이미지의 출처와 재사용 범위.
- [발표 메모](speaker-notes.md): 화면에서 제거한 서브타이틀·도입 문구의 KO/EN/JA 원문.

본편: 01 회사소개, 02 주요지표, 03 운영게임, 04 게임설계, 05 UGC 보상, 06 UGC 제작, 07 라이브 운영, 08 보유기술, 09 개발현황, 10 협업사례(Get Train), 11 협업사례(ICONIX·Pororo), 12 협업문의.

협업문의가 마지막 12장이며, 인쇄·내보내기도 12장입니다.

## ICONIX·Pororo 협업사례

2026-10-20 사용자 제공 사례를 12장 `pororo-community`로 추가했습니다. 아이코닉스(ICONIX), 뽀로로 IP 활용과 수행 업무인 커뮤니티 구축·POC 제작을 KO/EN/JA로 표시합니다. 사용자가 지정한 `roblox-loopy-asmr-tower`의 썸네일·로딩 배경·아이콘과 ICONIX 공식 로고·뽀로로 작품 이미지를 추가했습니다. 프로젝트 README에서 확인한 Roblox·루피 ASMR 타워 맥락을 소개합니다. 기간·가입 수·추가 수행 범위는 기재하지 않습니다. 이미지별 원본·출처·크기·해시는 [이미지 명세](pororo-assets.json)에 기록했습니다.

## 제작 기준

지표는 `npm run update:metrics`로 갱신한 2026-11-12 17:09 KST 스냅샷입니다. 실행 중 자동 갱신하지 않습니다. 커뮤니티 가입 합계는 그룹 간 중복을 포함하며 방문은 재방문을 포함한 누적 횟수입니다. Get Train은 과거 ZEPETO 협업 사례, 라이브 이벤트는 과거 운영 사례, 개발 예정 월은 등록된 계획으로 표시합니다.

이미지를 자르지 않고 원본 비율을 보존해 레이아웃을 구성합니다. 가로 게임 화면·정사각형 제작물·배너는 각각 필요한 폭과 자연 높이로 표시합니다. 전용 WebP 41개를 사용하며 현재 프로젝트 이미지는 공유 배포 경로를 재사용합니다.

팀소개와 기존 IP 전략은 2026-11-12 사용자 요청으로 제거했습니다. 관련 원본 자산은 보존합니다.

전체 12장의 서브타이틀·도입 문구는 제거했습니다. 제목·본문·이미지·출처를 유지하고 제목에서 본문까지 간격을 정리했습니다. 제거한 설명 문구는 발표자가 구두로 사용할 수 있도록 발표 메모에 보관합니다.

## 작업 위치와 확인

- `decks/company-intro/index.html`: 12장 마크업
- `decks/company-intro/slides.js`: 순서·부록·KO/EN/JA 문구
- `decks/company-intro/deck.css`: 신규 회사 소개 디자인
- `decks/company-intro/assets/`: 보관 덱에서 재사용한 압축 이미지
- `docs/decks/company-intro/`: 구성·근거·원고 관리

공개 주소는 <https://www.triplengames.com/company-intro/>입니다. `npm run dev` 실행 후 <http://localhost:8080/company-intro/>에서도 확인합니다. 운영 빌드에 포함되며 검색·사이트맵에서는 제외됩니다.

```bash
npm run check
npm run agent:smoke -- --pages /company-intro/
npm run export:deck -- company-intro --lang ko,en,ja
```

검증 스크린샷과 PNG/PDF는 `exports/`에 생성되며 커밋하지 않습니다.

## 2026-11-12 개정

공식 API로 운영 게임 6개·커뮤니티 7개 지표를 갱신했습니다(17:09 KST). IP 전략·팀소개와 협업문의 뒤 부록 4장(회사연혁·상세지표·추가사례·IP 제안)을 제거했습니다. Get Train 10장, ICONIX·Pororo 11장, 협업문의 12장으로 끝나는 총 12장입니다. KO/EN/JA와 공개 주소·배포 상태를 유지합니다. 개발 계획과 과거 협업 기간은 임의로 바꾸지 않습니다.

최종 PDF: `exports/decks/company-intro-20261112-final/company-intro/company-intro-ko.pdf`. 기존 및 중간 개정 PDF는 보존합니다.
