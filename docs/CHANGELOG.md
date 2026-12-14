# 변경 기록

## 2026-12-15 · KaTeX와 TikZJax 병행 검증

- 일반 수식과 그림의 처리 코드를 분리했다. 실험용 빌드에서 node-tikzjax 1.0.5로 삼각형과 가환도표를 정적 SVG로 생성했다.
- Markdown 및 MDX의 코드 블록 분기, 중복 제거, 두 화면에서 JavaScript 없이 그림이 표시되는지 확인했다. [작성 예제](CONTENT.md)와 [학습 기록](development/SUMMARY.md#일반-수식과-tikz-그림-분리)을 추가했다.

## 2026-12-15 · MDX 선택과 수식 검증

- next-mdx-remote/rsc를 채택하고 사용자 요청에 따라 YAML 날짜 전용 테스트를 중단했다. 기존 파서와 필수 항목은 유지했다.
- Markdown과 MDX에 수식 10종씩을 적용하고 미지원 명령의 경고 위치와 후속 본문 출력을 확인했다. [대안 비교](development/SUMMARY.md#수식-엔진과-빌드-경고)를 학습 문서에 추가했다.
- 실험 앱에 진단 페이지를 추가했다. Windows에서 Vitest 50건, 기본 Playwright 14건, 별도 정적 빌드 Playwright 18건이 통과했다. Linux CI는 실행하지 않았다.

## 2026-12-14 · MDX와 Mermaid 정적 빌드 비교

- 독립된 Next.js 실험 앱에서 두 MDX 컴파일 방식과 Mermaid 생성 시점 두 가지를 비교했다. 사용자 결정에 따라 브라우저에서 Mermaid를 실행한다.
- Mermaid 원문의 들여쓰기 손실을 수정하고 두 MDX 컴파일러의 JavaScript 표현식 처리 차이를 단위 테스트로 기록했다.
- 기존 홈과 별도인 실험 앱의 실행 명령과 [학습 기록](development/SUMMARY.md#mdx와-mermaid-정적-빌드-비교)을 추가했다.

## 2026-12-14 · YAML 태그 정책과 콜아웃 검증

- D09에 따라 YAML 목록만 분류에 사용하고 상위 태그로 하위 경로를 검색하는 예제를 검증했다.
- 중첩 콜아웃의 펼침·접기와 Wikilink 및 임베드 경고 위치를 검증했다.

## 2026-12-14 · 추가·삭제 행 강조와 학습 문서 통합

- Shiki 검증에 ins와 del 단독 및 조합 예제 4개를 추가했다. Markdown과 MDX에서 행별 배경색과 추가·삭제 구분을 확인했다.
- 단계별 학습 내용, 개요, 용어집과 기록 양식을 [SUMMARY.md](development/SUMMARY.md)로 통합했다.

## 2026-12-14 · 2단계 콘텐츠 실험

- Markdown과 MDX에서 Shiki Highlighter의 Bash 예제, 줄 번호, 제목, 단일·범위·혼합 강조와 조합을 검증했다.
- 합성 메타데이터, 태그, 수식, 콜아웃, Mermaid 테스트를 추가했다. 날짜 자동 보정 문제는 해결 방안 결정을 보류했다.

## 2026-12-14 · 1단계 초기 설정

- Next.js App Router 임시 홈과 정적 출력, TypeScript, Tailwind CSS 및 품질 도구를 설정했다.
- 로컬 설치 재현과 개발 서버 응답, 타입·린트·포맷 검사, Vitest 1건과 Playwright 2건을 검증했다.
- Shiki Highlighter v0.8.1용 Bash 예제를 익명화해 기록했다. 실제 렌더링 검증은 2단계에 진행한다.

## 2026-12-14 · 개발 준비

- 통합 명세 v1.0을 기준으로 요구사항과 검증 시나리오, 단계별 승인 항목을 정리했다.
- 로컬 도구를 점검하고 Git 저장소를 초기화했다. Linux GitHub Actions를 브라우저 테스트 기준으로 정했다.
- 작업 규칙과 콘텐츠·디자인·아키텍처·배포 문서, 개발 학습 안내와 용어집을 추가했다.
- 앱 구현, 의존성 설치, 기능 테스트와 외부 공개는 진행 전이다.
