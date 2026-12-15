# 수학·컴퓨터과학 개인 학술 블로그

[블로그 홈](https://jsilverwater.github.io/) · [자동 검사 및 배포 기록](https://github.com/jsilverwater/jsilverwater.github.io/actions)

공개할 학술 기록과 일상 글을 직접 선별해 정적 사이트로 발행하고, 만드는 과정을 개발 학습 자료로 남긴다. 임시 이름은 Math & CS이며 기하학 로고를 사용한다.

[5단계 디자인 검수](docs/DESIGN.md#5단계-디자인-비교)에서 승인한 C안을 적용했다. [content/posts](content/posts)의 합성 MD·MDX 네 편으로 홈, Posts, 상세 화면을 생성한다. About 본문은 비어 있다. 모든 페이지에서 본문을 검색하고 `#math`처럼 태그를 입력해 Categories로 이동할 수 있다. 문자열 검색 결과는 최신순으로 표시한다. [검색 정책](docs/DECISIONS.md#검색-정책)과 [재현 방법](docs/TESTING.md#검색-검수)을 참고한다. [콘텐츠 시스템](docs/development/SUMMARY.md#6단계-콘텐츠-시스템)에 수식, 그림, 코드와 콜아웃을 연결했다. [통합 명세서 v1.0](BLOG_SPEC_v1.0.md)이 요구사항의 기준이며 이후 승인 내역은 [결정 기록](docs/DECISIONS.md)에 남긴다. [GitHub Actions](.github/workflows/verify.yml)로 정적 빌드를 검사한다. main에 푸시하면 검사에 통과한 out/을 GitHub Pages에 배포한다.

## 로컬에서 시작하기

현재 작업 폴더에서는 브라우저로 `playwright-report/search/gallery.html`을 열면 페이지와 화면 너비, 테마를 선택할 수 있다. `playwright-report/search/index.html`은 검색어별 결과 순서를 보여 준다. 이 파일들은 Git에 포함되지 않는다. [검수 방법](docs/TESTING.md#검색-검수)에 따라 다시 생성한다.

프로젝트 루트의 Windows PowerShell에서 아래 명령으로 도구와 현재 브랜치를 확인한다.

```powershell
node --version
npm.cmd --version
git --version
git status --short --branch
```

이 환경에서는 PowerShell이 npm.ps1 실행을 제한한다. 실행 정책을 바꾸지 않고 npm.cmd와 npx.cmd를 사용한다. [환경 점검](docs/ENVIRONMENT.md)에 확인한 버전과 준비 순서를 기록했다.

새 작업 폴더에서는 Node.js 24와 npm을 준비하고 다음을 실행한다. 현재 작업 폴더에는 이미 설치했다.

```powershell
npm.cmd ci
npx.cmd playwright install chromium --only-shell
```

`npm.cmd run dev`로 시작한 뒤 [개발 화면](http://127.0.0.1:3000)을 연다. 터미널에서 Ctrl+C로 종료한다.

| 명령 | 목적 |
| --- | --- |
| npm.cmd run typecheck | 경로 타입 생성 및 TypeScript 검사 |
| npm.cmd run lint | ESLint 검사 |
| npm.cmd run format:check | Prettier 형식 검사 |
| npm.cmd test | Vitest 단위 테스트 |
| npm.cmd run build | out/에 정적 사이트 생성 |
| npm.cmd run preview | 빌드된 파일을 http://127.0.0.1:4173 에서 확인 |
| npm.cmd run verify:site | 공개 글 폴더로 빌드하고 목록·검색 파일·상세 경로를 검사 |
| npm.cmd run test:e2e | 다시 빌드하고 임시 HTTP 서버에서 Chromium 검사 |
| npm.cmd run test:export | TikZ SVG를 생성하고 MDX·Mermaid·수식 실험 앱을 tests/export/out/에 빌드해 4174 포트에서 검사 |

실험 화면을 다시 보려면 test:export가 끝난 뒤 프로젝트 루트에서 `python -m http.server 4174 --bind 127.0.0.1 --directory tests/export/out`을 실행하고 [TikZ 예제](http://127.0.0.1:4174/tikz/)를 연다. [수식과 그림의 분리](docs/development/SUMMARY.md#일반-수식과-tikz-그림-분리)에 처리 과정을 기록했다.

미리보기와 브라우저 테스트에는 python 명령으로 실행 가능한 Python 3가 필요하다. preview와 test:e2e는 4173 포트를 공유하므로 미리보기를 종료한 뒤 테스트한다. [초기 설정 학습 기록](docs/development/SUMMARY.md#1단계-초기-설정)과 [정적 빌드 실험](docs/development/SUMMARY.md#mdx와-mermaid-정적-빌드-비교)에서 각 파일의 역할을 확인할 수 있다.

## 문서 길잡이

- 개발을 시작할 때 [작업 규칙](AGENTS.md), [요구사항](docs/REQUIREMENTS.md), [개발 순서](docs/ROADMAP.md), [테스트 계획](docs/TESTING.md)을 확인한다.
- 화면과 코드 구조는 [디자인](docs/DESIGN.md), [아키텍처](docs/ARCHITECTURE.md)를 참고한다.
- 글을 올리기 전에 [콘텐츠 작성](docs/CONTENT.md)과 [배포 및 실패 처리](docs/DEPLOYMENT.md)를 읽는다. 개인 Vault는 연결하지 않는다.
- 학습은 [구조와 동작 원리](docs/development/SUMMARY.md), [용어집](docs/development/SUMMARY.md#개발-용어집)에서 시작한다. 진행 상황은 [변경 기록](docs/CHANGELOG.md)에 남긴다.
