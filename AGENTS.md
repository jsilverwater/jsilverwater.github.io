# 프로젝트 작업 규칙

이 저장소 전체에 적용한다. 먼저 [통합 명세](BLOG_SPEC_v1.0.md)와 [승인 내역](docs/DECISIONS.md), 해당 기능 문서와 코드를 읽는다. 최신 사용자 결정이 우선한다. 후보와 예시는 승인으로 간주하지 않는다.

## 범위와 권한

- 1단계 초기 설정과 2단계 기술 검증용 로컬 설치를 승인받았다. 3단계 모바일 메뉴와 임시 브랜드는 D15와 D16을 따른다. 결정 기록에서 미결 사항과 승인 범위를 확인한다.
- 디자인 방향, 기능 추가·제거, 기술 스택, 주요 의존성, YAML 표준, 데이터·파일 삭제는 먼저 대안과 영향을 설명하고 승인받는다. 명세를 유지하는 오류 수정, 형식 정리, 테스트 추가, 내부 개선은 자율 처리한다.
- 개인 Obsidian Vault에 접근하거나 수정하지 않는다. 탐색, 복사 자동화, 링크 추적도 금지한다. 사용자가 공개용으로 제공한 파일과 합성 예제만 사용한다. 비밀 정보와 개인 노트를 이력에 남기지 않는다.
- main은 안정 버전이다. feature/* 또는 fix/*에서 작업한다. 병합, main push, Production 배포는 각각 사전 승인이 필요하다. 자동 배포를 유발하는 작업도 포함한다. 외부 공개는 별도 승인을 확인한다.

## 한 기능을 완료하는 방법

1. [로드맵](docs/ROADMAP.md)에서 해당 F 번호와 완료 조건, 기존 동작에 미치는 영향을 확인한다. 미정 사항이 결과를 바꾸면 질문한다.
2. 페이지, 파일 로더, 렌더러, 검색 어댑터를 분리한다. 타입과 공통 UI, 디자인 토큰을 재사용한다. 브라우저에 파일 시스템 코드를 포함하지 않는다. 주석은 제약과 이유를 짧게 설명할 때만 쓴다.
3. [테스트 계획](docs/TESTING.md)에 따라 관련 단위·브라우저 테스트를 추가하고 타입, lint, 빌드, 회귀, 테마와 모바일을 확인한다. 실패를 우회하지 않는다. 미실행과 비해당은 이유를 구분해 보고한다.
4. 변경한 요구사항, 관련 문서와 변경 기록을 동기화한다. [단일 학습 문서](docs/development/SUMMARY.md)에 단계별 절을 추가하고 목차와 실제 코드 흐름을 갱신한다. 별도 학습 파일을 만들지 않는다.
5. 필요한 검수와 검증을 마친 단위만 선별해 로컬 커밋한다. Conventional Commits를 권장한다. 사용자 변경을 되돌리거나 무관한 파일을 포함하지 않는다.
6. 결과, 변경 파일, 핵심 코드와 선택 이유, 테스트와 한계, 문서, 커밋 ID, 다음 작업을 보고한다. 불확실한 내용은 공식 자료 또는 실제 검증으로 확인한다.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
