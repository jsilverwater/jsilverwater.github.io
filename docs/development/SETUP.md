# 1단계 학습 기록 · 첫 정적 페이지

목표는 소스 파일이 브라우저 화면으로 바뀌는 과정을 이해하고 [T0](../TESTING.md)을 재현하는 것이다. 임시 화면만 제공한다. 글을 읽는 기능은 아직 없다.

## 파일이 화면으로 바뀌는 과정

1. [package.json](../../package.json)의 dev 스크립트는 Next.js 개발 서버를 로컬에서 실행한다. 의존성 버전은 직접 지정했고 package-lock.json은 간접 의존성까지 기록한다. 새 환경에서는 npm ci로 잠금 파일을 기준 삼아 설치한다.
2. 브라우저가 /를 요청하면 App Router가 [page.tsx](../../src/app/page.tsx)의 Home 함수를 사용한다. 함수가 반환하는 JSX는 React가 화면 구조로 해석하는 표현이다. [layout.tsx](../../src/app/layout.tsx)의 children 자리에 이 화면이 들어가고 루트가 문서 언어와 제목을 제공한다.
3. [globals.css](../../src/app/globals.css)의 Tailwind 가져오기와 [PostCSS 설정](../../postcss.config.mjs)이 연결된다. 예를 들어 main의 flex 클래스가 실제 CSS 규칙으로 만들어진다. --paper는 배경색을 저장하는 CSS 변수다. 운영체제의 색상 선호에 따라 값이 바뀐다. 수동 전환이나 저장은 아직 구현하지 않았다.
4. [next.config.ts](../../next.config.ts)의 핵심 설정은 다음 한 줄이다.

```ts
output: "export",
```

빌드할 때 홈을 미리 렌더링해 out/index.html을 쓰고 CSS와 JavaScript를 out/_next/에 둔다. 방문자가 글을 읽을 때 Next.js 서버를 실행할 필요가 없다. Python의 HTTP 서버는 로컬에서 이 파일을 전달하는 역할만 한다. 별도의 npm 서버 패키지를 추가하지 않고 기존 Python 3.14.4를 사용했다. 이후 상세 글의 확장자 없는 경로는 실제 호스팅 환경과 비교해야 한다.

## 어떤 오류를 어떻게 찾는가

- tsconfig.json의 strict 옵션과 next typegen, tsc --noEmit이 타입 오류를 찾는다. eslint.config.mjs는 Next.js와 TypeScript 규칙을 적용한다. Prettier는 코드 형식만 확인한다.
- vitest.config.ts는 [단위 테스트](../../tests/unit/home.test.ts)만 수집한다. React의 renderToStaticMarkup으로 Home을 문자열로 변환하고 제목과 앰퍼샌드 인코딩을 검사한다. 이 검사는 CSS 파일이 빠져도 통과할 수 있다.
- playwright.config.ts는 정적 서버를 띄우고 [브라우저 테스트](../../tests/e2e/home.spec.ts)를 실행한다. 실제 계산된 display 값이 flex인지 확인하므로 스타일 누락도 감지한다. 390px 다크와 1440px 라이트에서 새로고침, 배경색, 가로 넘침과 페이지 오류를 확인한다.

## 2026-12-14 로컬 결과

Windows 10, Node.js 24.15.0에서 npm.cmd ci, typecheck, lint, format:check, Vitest 1건이 통과했다. 개발 서버를 3178 포트로 실행해 HTTP 200과 제목을 확인했다. npm.cmd run test:e2e로 정적 빌드 후 Chromium Headless Shell 160.0.8195.19에서 2건이 통과했다. Linux CI와 다른 브라우저는 실행하지 않았다.

실습할 때는 [실행 안내](../../README.md)를 따라 개발 서버에서 문구를 바꿔 본다. 빌드 전에는 기존 out/index.html이 그대로인지 확인하고 다시 빌드한 뒤 두 화면을 비교한다.
