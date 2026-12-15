# 블로그 개발 학습 기록

## 목차

1. [전체 흐름](#전체-흐름)
2. [1단계 초기 설정](#1단계-초기-설정)
3. [2단계 콘텐츠 실험](#2단계-콘텐츠-실험)
   - [태그 분류와 상위 검색](#태그-분류와-상위-검색)
   - [콜아웃과 문법 경고](#콜아웃과-문법-경고)
   - [MDX와 Mermaid 정적 빌드 비교](#mdx와-mermaid-정적-빌드-비교)
   - [수식 엔진과 빌드 경고](#수식-엔진과-빌드-경고)
   - [일반 수식과 TikZ 그림 분리](#일반-수식과-tikz-그림-분리)
4. [3단계 공통 레이아웃과 테마](#3단계-공통-레이아웃과-테마)
5. [4단계 게시글 프로토타입](#4단계-게시글-프로토타입)
6. [5단계 디자인 비교](#5단계-디자인-비교)
   - [첫 화면 높이와 스크롤](#첫-화면-높이와-스크롤)
7. [6단계 콘텐츠 시스템](#6단계-콘텐츠-시스템)
8. [7단계 검색](#7단계-검색)
   - [결과가 많을 때 왜 느려질까](#결과가-많을-때-왜-느려질까)
9. [8단계 통합 검증](#8단계-통합-검증)
10. [10단계 발행 전 검증](#10단계-발행-전-검증)
    - [검사한 파일을 GitHub Pages에 올리는 과정](#검사한-파일을-github-pages에-올리는-과정)
11. [개발 용어집](#개발-용어집)
12. [학습 기록 양식](#학습-기록-양식)

## 전체 흐름

첫 학습 목표는 글 한 편이 언제 HTML이 되고, 방문자가 어떤 작업을 브라우저에서 수행하는지 구분하는 것이다. 아래 예는 계획한 흐름이다. 코드가 생기면 이 문서의 해당 절에 실제 함수와 테스트를 연결한다.

### 군론 글을 발행하면

1. 작성자는 [예제 글](../CONTENT.md)을 공개 폴더에 둔다. 빌드 프로그램은 YAML에서 제목과 주소를 읽고 본문을 따로 보관한다. 필수값 검사는 한 글만으로 가능하지만 주소 중복 검사는 모든 글이 필요하다.
2. Markdown 파서는 글을 제목, 문단, 코드 등으로 나눈다. 분류 태그는 앞서 읽은 YAML에서만 가져온다. 동일한 글 정보로 카드와 태그 목록을 만들면 페이지별 정렬 차이도 줄일 수 있다.
3. 빌드할 때 group-theory라는 slug로 /posts/group-theory 경로를 생성한다. 방문자는 이미 만들어진 HTML을 받는다. 글을 수정하면 이 HTML과 검색 인덱스를 다시 만들어야 한다.
4. 방문자가 테마 버튼을 누르면 브라우저가 화면을 바꾸고 선택을 저장한다. 검색할 때도 브라우저가 미리 만든 인덱스를 읽는다. 원본 Markdown을 다시 읽기 위해 서버를 호출할 필요가 없다.

### 첫 실습에서 확인할 질문

- 개발 서버의 화면과 out/의 파일은 언제 갱신되는가?
- 두 글의 slug가 같을 때 어느 단계에서 오류를 알려야 원인을 찾기 쉬운가?
- 검색 인덱싱을 생략하면 본문 읽기와 검색에 각각 어떤 영향이 있는가?

## 1단계 초기 설정

목표는 소스 파일이 브라우저 화면으로 바뀌는 과정을 이해하고 [T0](../TESTING.md)을 재현하는 것이다. 임시 화면만 제공한다. 글을 읽는 기능은 아직 없다.

### 파일이 화면으로 바뀌는 과정

1. [package.json](../../package.json)의 dev 스크립트는 Next.js 개발 서버를 로컬에서 실행한다. 의존성 버전은 직접 지정했고 package-lock.json은 간접 의존성까지 기록한다. 새 환경에서는 npm ci로 잠금 파일을 기준 삼아 설치한다.
2. 브라우저가 /를 요청하면 App Router가 [page.tsx](../../src/app/page.tsx)의 Home 함수를 사용한다. 함수가 반환하는 JSX는 React가 화면 구조로 해석하는 표현이다. [layout.tsx](../../src/app/layout.tsx)의 children 자리에 이 화면이 들어가고 루트가 문서 언어와 제목을 제공한다.
3. [globals.css](../../src/app/globals.css)의 Tailwind 가져오기와 [PostCSS 설정](../../postcss.config.mjs)이 연결된다. 예를 들어 main의 flex 클래스가 실제 CSS 규칙으로 만들어진다. --paper는 배경색을 저장하는 CSS 변수다. 운영체제의 색상 선호에 따라 값이 바뀐다. 수동 전환이나 저장은 아직 구현하지 않았다.
4. [next.config.ts](../../next.config.ts)의 핵심 설정은 다음 한 줄이다.

```ts
output: "export",
```

빌드할 때 홈을 미리 렌더링해 out/index.html을 쓰고 CSS와 JavaScript를 out/_next/에 둔다. 방문자가 글을 읽을 때 Next.js 서버를 실행할 필요가 없다. Python의 HTTP 서버는 로컬에서 이 파일을 전달하는 역할만 한다. 별도의 npm 서버 패키지를 추가하지 않고 기존 Python 3.14.4를 사용했다. 이후 상세 글의 확장자 없는 경로는 실제 호스팅 환경과 비교해야 한다.

### 어떤 오류를 어떻게 찾는가

- tsconfig.json의 strict 옵션과 next typegen, tsc --noEmit이 타입 오류를 찾는다. eslint.config.mjs는 Next.js와 TypeScript 규칙을 적용한다. Prettier는 코드 형식만 확인한다.
- vitest.config.ts는 [단위 테스트](../../tests/unit/home.test.ts)만 수집한다. React의 renderToStaticMarkup으로 Home을 문자열로 변환하고 제목과 앰퍼샌드 인코딩을 검사한다. 이 검사는 CSS 파일이 빠져도 통과할 수 있다.
- playwright.config.ts는 정적 서버를 띄우고 [브라우저 테스트](../../tests/e2e/home.spec.ts)를 실행한다. 실제 계산된 display 값이 flex인지 확인하므로 스타일 누락도 감지한다. 390px 다크와 1440px 라이트에서 새로고침, 배경색, 가로 넘침과 페이지 오류를 확인한다.

### 2026-12-14 로컬 결과

Windows 10, Node.js 24.15.0에서 npm.cmd ci, typecheck, lint, format:check, Vitest 1건이 통과했다. 개발 서버를 3178 포트로 실행해 HTTP 200과 제목을 확인했다. npm.cmd run test:e2e로 정적 빌드 후 Chromium Headless Shell 160.0.8195.19에서 2건이 통과했다. Linux CI와 다른 브라우저는 실행하지 않았다.

실습할 때는 [실행 안내](../../README.md)를 따라 개발 서버에서 문구를 바꿔 본다. 빌드 전에는 기존 out/index.html이 그대로인지 확인하고 다시 빌드한 뒤 두 화면을 비교한다.

## 2단계 콘텐츠 실험

### 검증 범위

F-01·03·10~13·15 관련 실험이다. 설치한 도구는 개발 의존성으로 관리한다. 실험은 tests/ 안에서 합성 문자열로 실행하며 실제 사이트의 게시글 경로나 개인 노트를 읽지 않는다.

[Obsidian Shiki Highlighter 0.8.1](https://community.obsidian.md/plugins/shiki-highlighter)과 [원본 프로젝트](https://github.com/mProjectsCode/obsidian-shiki-plugin)의 옵션을 [테스트 입력](../../tests/content/code.ts)으로 만들었다. 웹에서는 rehype-expressive-code 0.44.4가 Shiki 4.6.1을 사용한다. Obsidian 앱 자체의 화면은 비교하지 않았다.

### 코드 블록의 변환 과정

1. 코드 펜스의 첫 줄에서 bash는 언어, 그 뒤는 부가 옵션이다. [렌더러](../../tests/content/render.ts)는 Markdown을 remark-parse로 읽어 remark-rehype로 HTML 트리로 바꾼다. MDX는 next-mdx-remote/rsc의 compileMDX가 React 요소를 만들고 renderToStaticMarkup이 HTML로 출력한다. 신뢰하는 예제만 컴파일한다.
2. 두 경로에 공통 플러그인을 전달한다. [줄 번호 플러그인](https://expressive-code.com/plugins/line-numbers/)을 등록하고 showLineNumbers 기본값을 false로 두면 옵션이 있는 블록에만 번호가 붙는다. Expressive Code는 제목과 강조할 줄을 해석하고 Shiki가 코드의 부분별 색상을 지정한다.
3. [단위 테스트](../../tests/unit/render.test.ts)는 HTML의 언어, 터미널 프레임, 제목, 번호, 강조된 행을 확인한다. @mdx-js/mdx의 evaluate를 직접 호출한 결과도 같은 기준으로 검사한다. 두 MDX 경로 모두 이 예제를 처리했다. 아래 정적 빌드 비교에서는 Next.js 페이지에서 상호작용도 확인했다.
4. [브라우저 검사](../../tests/e2e/code.spec.ts)는 렌더링한 HTML을 Chromium에 직접 넣어 표시된 텍스트, 실제 토큰 색상과 행별 배경색을 읽는다. 생성된 클래스가 있어도 CSS가 적용되지 않으면 실패한다. 데스크톱 라이트와 모바일 다크에서 각각 실행한다.

예를 들어 아래 첫 줄은 제목, 줄 번호, 첫 행과 3~4행 강조를 함께 요청한다.

```bash showLineNumbers title="Title here" {1, 3-4}
echo "first"
echo "second"
echo "third"
echo "fourth"
```

재현하려면 프로젝트 루트에서 `npm.cmd test`와 `npm.cmd run test:e2e`를 실행한다. [검증표](../TESTING.md)에 자동 검사의 정확한 행 번호를 정리했다.

### 추가한 줄과 삭제한 줄 구별하기

```bash showLineNumbers title="Title here" {2} ins={3-5} del={8}
echo "row 1"
echo "row 2"
echo "row 3"
echo "row 4"
echo "row 5"
echo "row 6"
echo "row 7"
echo "row 8"
```

2행은 일반 강조, 3~5행은 추가, 8행은 삭제 표시다. 이 옵션은 코드를 수정하거나 실행하지 않는다. 줄 번호는 첫 코드 행을 1로 센다. 예를 들어 3행의 배경색은 자바스크립트 배열의 인덱스 2에 있다.

단위 테스트는 각 줄에 붙은 `mark`, `ins`, `del` 클래스를 따로 확인한다. 브라우저에서는 일반 행과 세 강조 유형의 배경색이 서로 달라야 한다. 추가와 삭제의 색상이 뒤바뀌어도 발견할 수 있도록 녹색과 빨간색 성분을 비교한다.

### 다른 콘텐츠와의 관계

- [메타데이터 실험](../../tests/unit/content.test.ts)은 gray-matter로 YAML을 분리하고 Zod로 필수값, 기본 언어와 추가 속성을 확인한다. slug 중복 검사는 여러 글을 함께 읽어야 한다. 잘못된 날짜가 이미 변환된 뒤에는 원래의 일자를 Zod가 알 수 없다. 날짜 자동 보정 재현은 오류 차단 성공으로 집계하지 않는다.
- D14에 따라 Markdown 원시 HTML은 생략하고 경고한다. 실제 글 빌드에 경고와 실패 처리를 통합하는 작업은 남아 있다.

### 태그 분류와 상위 검색

[글 작성 예시](../CONTENT.md)에서 `tags: [Algebra, 군론, math/group]`을 읽으면 세 항목이 글의 태그가 된다. 본문에 `#수학`을 추가해도 이 목록은 바뀌지 않는다. 본문 검색과 태그 검색은 서로 다른 데이터를 사용한다.

[yamlTags와 matchesTag](../../src/lib/markdown/inspect.ts)는 두 작업을 분리한다. 먼저 Zod가 목록을 검사하고 Map에 소문자를 키로 저장해 처음 만난 표기를 유지한다. 다음으로 검색할 때만 아래 식을 적용한다.

```ts
return value === key || value.startsWith(key + "/");
```

검색어가 math이면 math/group은 일치하고 mathematics는 제외된다. 슬래시를 경계로 쓰기 때문이다. 글에 없는 math 태그를 추가할 필요도 없다. 이 실험의 입력은 YAML 문자열 목록이며 잘못된 값에 대한 실제 빌드 중단 정책은 아직 정하지 않았다.

### 콜아웃과 문법 경고

[콜아웃 변환](../../src/lib/markdown/extensions.ts)은 인용문의 첫 줄을 읽는다. `[!FAQ]-`는 닫힌 details, `[!tip]+`는 열린 details로 바꾸고 제목은 summary에 넣는다. 브라우저가 기본적으로 지원하는 요소라 열림 상태를 React로 별도 관리할 필요가 없다. [중첩 예제](../../tests/e2e/callouts.spec.ts)는 키보드로 부모를 열고 자식을 클릭해 닫아도 부모 본문이 보이는지 확인한다.

Mermaid는 pre에 원문을 보존해 Shiki 처리와 분리한다. [브라우저 검사](../../tests/e2e/diagram.spec.ts)에서는 기본 수식과 두 노드의 SVG 생성을 확인했다.

[문법 검사](../../tests/unit/inspect.test.ts)는 텍스트 노드의 원본 위치로 돌아가 Wikilink와 임베드의 종류 및 본문 행 번호를 수집한다. 코드, 수식, 이스케이프한 예시는 건너뛴다. 예제는 그대로 렌더링하며 실제 빌드 로그와 연결하는 작업은 남아 있다.

### MDX와 Mermaid 정적 빌드 비교

**글을 쓰는 사람에게 어떤 차이가 있을까?** 두 방식 모두 글에 `<Counter />`를 적으면 미리 등록한 버튼을 보여 준다. `next-mdx-remote/rsc`는 글과 컴포넌트 목록을 받아 페이지에 넣을 React 요소를 돌려준다. `@mdx-js/mdx`를 직접 쓰면 개발자가 React 실행 환경을 넘기고 반환된 컴포넌트에 버튼 목록을 연결한다.

글 안에서 직접 계산할 때는 차이가 있다. [기본 설정 비교](../../tests/unit/render.test.ts)에서 `합계: {1 + 2}`를 넣었을 때 next-mdx-remote 6.0.0은 중괄호 식을 생략해 ‘합계: ’만 남겼고 @mdx-js/mdx 3.1.1은 ‘합계: 3’을 출력했다. 이 예시는 JavaScript 표현식이다. LaTeX를 표시하는 `$x^2$`는 두 경로 모두 KaTeX가 처리했다.

프로젝트 루트에서 `npm.cmd run test:export`를 실행한다. 같은 글을 두 가지 방식으로 컴파일하고 각 방식에서 두 가지 그림 생성 시점을 비교한다. 모든 실험 파일은 tests/export/ 아래에 있다. 기존 홈과 게시용 out/에는 실험 페이지를 추가하지 않는다.

1. [준비 스크립트](../../tests/export/prepare.mjs)가 Playwright로 Chromium을 열어 같은 흐름도를 라이트와 다크 SVG로 저장한다. 브라우저 생성 방식의 비교를 위해 설치된 Mermaid 스크립트도 복사한다.
2. [실험 페이지](../../tests/export/app/[variant]/page.tsx)의 generateStaticParams가 네 경로를 열거한다. remote는 로컬 문자열을 next-mdx-remote/rsc의 compileMDX에 전달한다. direct는 @mdx-js/mdx의 evaluate에 React JSX 실행 환경을 직접 전달한다. 두 경로 모두 [공통 플러그인](../../src/lib/markdown/plugins.ts)을 사용하며 외부 글은 읽지 않는다.
3. static은 picture와 source를 사용한다. 시스템 테마에 따라 브라우저가 SVG를 고르므로 JavaScript가 꺼져도 그림이 남는다. live는 [클라이언트 컴포넌트](../../tests/export/app/widgets.tsx)가 Mermaid를 로드하고 그림을 그린다. 테마가 바뀌면 다시 그리며 이전 요청이 늦게 끝나도 최신 그림을 덮어쓰지 않도록 순번을 비교한다.
4. [비교 테스트](../../tests/export/comparison.spec.ts)는 HTML의 한글 제목과 수식, 코드 제목과 추가·삭제 행, 접힌 콜아웃, 클릭 후 숫자가 증가하는 버튼을 확인한다. 테마를 바꾼 뒤 이미지 주소와 그림의 스크린샷이 모두 바뀌는지 확인한다.

**실험에서 발견한 문제**

- Markdown 문단 처리 중 줄 앞 공백이 사라졌다. [변환 코드](../../src/lib/markdown/extensions.ts)에서 원래 코드 문자열을 HTML 트리의 텍스트 노드로 직접 넘기고 단위 테스트로 들여쓰기와 특수문자를 검사한다.
- 정적 HTML에 버튼이 먼저 보이더라도 React가 이벤트를 연결하기 전에는 클릭이 동작하지 않을 수 있다. 이 연결 과정을 하이드레이션이라고 부른다. 예제는 연결 전까지 버튼을 비활성화한다.
- 일부 브라우저에서 버튼이 계속 비활성화됐다. 요청 로그에 CSS와 JavaScript 연결 거절이 나타났고 [로컬 서버](../../tests/export/serve.py)의 대기열을 5에서 128로 늘린 뒤 다시 확인했다.

이 예제에서 SVG 파일은 각각 10,356바이트와 10,839바이트이고 Mermaid 스크립트는 5,757,583바이트다. 압축 전 파일 크기이며 네트워크 전송 시간이나 모든 그림의 크기를 뜻하지 않는다. 스크립트는 여러 그림에서 재사용할 수 있다. SVG 방식은 그림마다 파일을 생성해야 하며 빌드 환경에 Chromium이 필요하다. 이번 실험 범위는 한 페이지에 흐름도 하나와 시스템 테마 전환까지다. 사용자가 저장한 테마와의 연동, 실제 호스팅에서의 빌드 비용은 별도 확인한다.

### 수식 엔진과 빌드 경고

2026-12-15에 MDX 처리 방식으로 `next-mdx-remote/rsc`를 채택했다. MDX 컴파일러는 글의 구조와 컴포넌트를 처리하고 수식 엔진은 수식 부분만 처리한다. MDX 선택과 수식 엔진 선택은 독립적이다.

#### 수식 하나가 화면에 나오기까지

1. remark-math가 달러 기호로 구분된 수식을 인식한다. 예를 들어 `$x^2$`에서 엔진에 넘길 내용은 `x^2`다.
2. [공통 플러그인](../../src/lib/markdown/plugins.ts)의 rehype-katex가 수식을 HTML과 MathML로 변환한다. 입력을 해석할 수 없을 때도 문서 변환이 계속될 수 있다. 빌드 성공 여부만으로 수식 표시를 판단할 수 없는 이유다.
3. [진단 처리](../../src/lib/markdown/inspect.ts)는 변환 전 원문에서 링크와 HTML, MDX 표현식을 찾는다. 변환 후에는 KaTeX가 남긴 메시지를 합쳐 원문 순서로 정렬한다. 블록 수식의 내부 code 노드에 위치가 없으면 바깥 pre 노드에서 시작 행을 찾는다.
4. 실험 페이지에서 `[content] diagnostics.mdx:5 katex`는 본문 5행의 수식을 확인하라는 뜻이다. 이 실험에서는 일반 Markdown의 HTML 블록이 내용까지 사라졌고 인라인 HTML에서는 텍스트가 남았다. 직접 작성한 MDX의 `<kbd>K</kbd>`는 표시됐다.

#### 수학과 컴퓨터과학 글에 필요한 문법

[직접 작성한 수식 10개](../../tests/unit/math.test.ts)를 Markdown과 MDX에 각각 넣었다. KaTeX 0.19.1 기본 구성에서 aligned, pmatrix, cases, tag, CD, align은 변환됐고 label, eqref, prooftree, tikzcd는 경고를 남겼다. [공식 지원표](https://katex.org/docs/support_table.html)도 명령별 확인에 유용하다.

수동 번호와 자동 참조의 차이를 예로 들면 `E=mc^2\tag{1}`은 번호 1을 직접 표시한다. 여러 식을 삽입하거나 이동할 때 번호를 다시 계산해 주지는 않는다. `\label{energy}`와 `\eqref{energy}`를 이용한 참조는 서로 다른 수식이 같은 글에 있다는 정보를 처리해야 한다.

| 후보 | 어떤 글에 유용한가 | 확인할 제약 |
| --- | --- | --- |
| [MathJax](https://docs.mathjax.org/en/latest/input/tex/index.html) | [자동 번호와 상호 참조](https://docs.mathjax.org/en/latest/input/tex/eqnumbers.html), [bussproofs 증명 트리](https://docs.mathjax.org/en/latest/input/tex/extensions/bussproofs.html) | 전체 LaTeX 문법을 지원하지 않는다. 수식 번호 설정, 확장 로드와 글 단위 참조 확인이 필요하다. |
| [Temml](https://temml.org/docs/en/supported.html) | 브라우저의 MathML로 표시할 수식 | 참조에는 문서 전체 처리가 필요하다. 브라우저별 조판을 확인해야 한다. |
| [TikZJax](https://tikzjax.com/) | tikzpicture와 tikzcd를 SVG로 변환하는 별도 그림 처리 | 일반 수식 엔진과 분리해서 평가한다. |
| [LaTeXML](https://math.nist.gov/~BMiller/LaTeXML/) | 이미 작성한 LaTeX 논문 전체를 HTML이나 MathML로 변환 | 기존 MDX 글 작성 흐름에 별도 변환 단계가 들어간다. 패키지별 차이가 있다. |

[Obsidian의 수식 처리](https://help.obsidian.md/advanced-syntax)와 가까운 대안은 MathJax다. [Node.js에서의 사용](https://docs.mathjax.org/en/latest/server/start.html)도 가능하다. Obsidian과 확장 설정이 다를 수 있으므로 엔진 이름만으로 호환을 보장할 수 없다.

### 일반 수식과 TikZ 그림 분리

같은 글에서 본문의 `$a^2+b^2=c^2$`는 KaTeX가, 삼각형의 변에 쓰는 `$a$`는 TikZ가 그린다. 파서가 먼저 코드 블록을 분리하기 때문에 블록 안의 달러 기호를 수식 플러그인에서 다시 처리하지 않는다.

1. [준비 스크립트](../../tests/export/prepare.mjs)가 [합성 예제](../../tests/export/tikz-fixture.mjs)를 문서 트리로 읽는다. [replaceTikz](../../src/lib/markdown/tikz.ts)는 언어가 tikz인 블록을 찾아 코드 본문으로 SHA-256 해시를 계산한다. 파일 이름에 설명을 넣지 않으므로 그림이 같으면 서로 다른 설명을 붙여도 파일 하나를 공유한다.
2. [writeTikzImages](../../src/lib/markdown/tikz-svg.mjs)는 Map에 모은 그림을 차례로 변환한다. [node-tikzjax](https://github.com/prinsss/node-tikzjax)는 내부 실행 상태를 공유하므로 동시에 여러 변환을 시작하지 않는다. 생성기는 문서 환경을 덧붙여 TeX를 실행하고 출력한 SVG에 이 예제가 사용한 글꼴을 포함한다.
3. Next.js가 [실험 페이지](../../tests/export/app/tikz/page.tsx)를 생성할 때 같은 해시로 이미지 주소를 만든다. 브라우저는 정적 파일을 불러온다. 이 과정에는 사용자 브라우저의 TeX 실행이나 외부 글꼴 요청이 필요 없다.
4. [단위 검사](../../tests/unit/tikz.test.ts)는 MD와 MDX의 분기, 중복 처리, 일반 코드 유지 여부를 확인한다. [브라우저 검사](../../tests/export/tikz.spec.ts)는 JavaScript를 켜고 끈 상태에서 그림과 글자, 수식, 코드가 함께 표시되는지 확인한다.

**나중에 엔진을 바꾼다면** 일반 수식은 [math.ts](../../src/lib/markdown/math.ts)의 렌더러와 진단 처리, 글꼴 CSS 및 해당 테스트를 먼저 살핀다. TikZ는 SVG 생성기가 교체 지점이다. 같은 코드 펜스와 SVG 주소 규칙을 유지하면 작성한 글을 다시 편집할 필요가 줄어든다. 서로 다른 엔진의 지원 명령이나 수식 간 참조 방식까지 자동으로 일치하지는 않는다.

**실습과 한계** 아래 실험은 루트에서 `npm.cmd run test:export`로 재현한다. tests/export/out/generated/에서 글꼴 포함 SVG 두 개를 확인할 수 있다. 삼각형은 43,969바이트, 가환도표는 44,796바이트였다. 파일 공유 범위는 한 번의 실험 빌드다. 실제 글의 대량 변환 비용, 한글을 포함한 도형 내부 라벨, 잘못된 TeX 처리 정책, 다른 TikZ 라이브러리는 아직 검증하지 않았다. 실험에서는 선 색상을 보존하기 위해 두 테마 모두 그림 배경을 흰색으로 두었다.

## 3단계 공통 레이아웃과 테마

### 메뉴와 본문은 어디서 만날까

[루트 레이아웃](../../src/app/layout.tsx)은 헤더와 푸터 사이에 children을 넣는다. 주소가 /이면 [임시 홈](../../src/app/page.tsx), /posts/이면 [글 목록](../../src/app/posts/page.tsx)이 이 자리에 들어간다. 홈의 [장식 그림](../../src/components/Orbit.tsx)은 타원 위 64개 지점에 회전한 타원을 그린 SVG다. 빌드할 때 좌표를 계산하므로 브라우저에 그림 라이브러리를 설치할 필요가 없다.

[헤더](../../src/components/SiteHeader.tsx)는 같은 MenuLinks 함수를 넓은 화면과 좁은 화면에 사용한다. [CSS](../../src/app/globals.css)에서 로고 양쪽 열 너비를 대칭으로 잡아 메뉴와 검색창 크기가 달라도 중앙이 유지된다. 폭이 760px 이하이면 메뉴 버튼이 나타난다. 버튼의 popoverTarget과 목록의 id를 연결하면 브라우저가 열기와 바깥 클릭, Esc 닫기를 처리한다.

### 모바일 메뉴의 경계선 맞추기

모바일에서는 그리드를 메뉴, 제목, 검색창, 테마 버튼 네 열로 바꾼다. 제목은 글자 너비만큼 차지하고 검색창을 담는 열이 남은 공간을 사용한다. 같은 홈 링크에서 SVG만 숨기므로 제목으로도 홈에 돌아갈 수 있다.

헤더 안쪽의 .masthead가 끝나는 지점에서 헤더 하단 테두리가 시작된다. CSS의 anchor-name으로 이 영역을 지정하고 메뉴의 top을 anchor(--masthead bottom)에 연결했다. 이를 지원하지 않는 환경을 위해 기본 버튼 높이 44px에 위아래 여백 10px씩을 더한 64px을 먼저 지정했다. 브라우저 테스트는 헤더의 실제 하단 좌표에서 테두리 두께를 뺀 값과 메뉴 상단 좌표를 비교한다.

검색창의 열과 검색창 자체는 너비가 다르다. 열은 남은 공간을 채우고, 검색창은 열 너비의 80%, 화면 너비의 31%, 11rem 중 가장 작은 값으로 제한한다. D20에서 검색창을 테마 버튼과 묶기 위해 검색창의 중앙 정렬과 위치 보정을 제거했다. 공통 스타일의 justify-self: end가 검색창을 열의 오른쪽 끝에 맞춘다. 모바일 열 간격은 4px이고 제목에만 좌우 여백을 추가한다. 화면이 넓어지면 남는 공간은 제목과 검색창 사이에 생긴다. 펼친 메뉴는 좌우 위치를 0으로 두고 width를 auto로 지정해 화면 양끝까지 채운다.

### 시스템은 다크인데 화면은 왜 밝을까

1. 처음 방문하면 CSS의 color-scheme과 light-dark()가 시스템 설정에 맞는 색을 선택한다.
2. 사용자가 밝은 테마를 선택하면 [전환 버튼](../../src/components/ThemeToggle.tsx)이 html 요소에 data-theme="light"를 쓰고 localStorage에 blog.theme 값을 저장한다. 저장이 차단돼도 현재 문서에는 속성이 남는다.
3. 새 문서를 열면 head의 [초기화 스크립트](../../src/lib/theme.ts)가 저장된 light 또는 dark만 복원한다. React가 이벤트를 연결하기 전에 html 속성이 달라질 수 있어 이 요소에만 suppressHydrationWarning을 적용했다.
4. Browser settings를 선택하면 applyTheme이 data-theme과 blog.theme을 삭제한다. 이때부터 CSS가 브라우저의 색상 설정을 실시간으로 따른다. 버튼을 누르면 nextTheme이 현재 속성을 읽고 다음 모드를 반환한다. CSS가 해, 달, 모니터 중 현재 모드에 맞는 아이콘과 화면 낭독기용 이름을 함께 선택한다. [단위 검사](../../tests/unit/theme.test.ts)는 세 모드의 순서를, [브라우저 검사](../../tests/e2e/layout.spec.ts)는 실제 배경색과 저장 후 재방문을 확인한다.

### 빌드가 성공해도 링크를 눌러 보는 이유

첫 브라우저 검사에서 Next.js가 /posts/__next.posts.__PAGE__.txt를 요청했으나 정적 출력은 /posts/__next.posts/__PAGE__.txt였다. 로컬 서버가 404를 반환했다. Posts와 About은 일반 링크로 문서 전체를 열도록 변경했다. trailingSlash 설정으로 /posts/ 요청에 out/posts/index.html이 대응한다. 홈은 Next Link를 유지했다. 수정 후 이동과 새로고침을 모두 확인했다.

## 4단계 게시글 프로토타입

### 한 목록으로 두 화면 만들기

[합성 데이터](../../tests/content/prototype.ts)의 newestFirst는 배열을 복사해 YYYY-MM-DD 문자열이 큰 날짜부터 배치한다. [홈](../../src/app/page.tsx)은 slice(0, 3)으로 앞의 세 편만, [Posts](../../src/app/posts/page.tsx)는 전체 배열을 같은 [PostGrid](../../src/components/PostGrid.tsx)에 전달한다. 원본을 변경하지 않으므로 홈에서 세 편을 골라도 목록에는 네 편이 남는다.

D20에 따라 홈에서 Projects 섹션과 전용 CSS를 제거했다. 홈과 목록은 같은 카드 컴포넌트를 계속 사용한다.

카드는 본문을 제외한 제목, 날짜, 설명, 태그를 표시한다. CSS의 aspect-ratio로 이미지 공간을 먼저 확보한 뒤 썸네일이 있으면 배경 이미지를 덧입힌다. 네 번째 글에는 이미지가 없어도 같은 높이의 빈 공간이 남는다. 카드 전체를 눌러 이동할 수 있도록 제목 링크의 가상 요소를 카드 크기만큼 늘렸다. 향후 태그 링크를 추가할 때 클릭 영역이 겹치지 않도록 확인한다.

### 파일 하나가 여러 주소를 만드는 과정

src/app/posts/[slug]/page.tsx의 generateStaticParams가 네 개의 slug를 반환한다. 예를 들어 binary-search라는 값을 받으면 해당 글을 찾아 out/posts/binary-search/index.html을 생성한다. [PostLink](../../src/components/PostLink.tsx)는 이 정적 경로를 연결한다. 최신순 목록의 현재 위치가 i라면 i+1이 더 오래된 글이고 i−1이 더 최신 글이다. 해당 위치에 글이 없으면 링크를 생략한다.

홈에 All posts 링크를 추가하자 기존 검사에서 Posts를 포함하는 링크 두 개를 찾았다. 헤더의 링크 이름이 정확히 Posts인지 검사해 구분했다. Windows에서 단위 검사 60건과 Chromium 검사 26건을 통과했다. 로컬 Python 서버에서 연결 중단 로그가 남았지만 페이지 검사 실패는 없었다. 실제 Markdown 및 MDX 로더, 같은 날짜 정렬 규칙과 태그 이동은 6단계에 검증한다.

## 5단계 디자인 비교

[Playwright 검사](../../tests/design/review.spec.ts)는 빌드된 페이지를 열고 브라우저 안에서만 CSS를 추가한다. C안 채택 후에는 A와 B에만 이전 스타일을 임시로 적용한다. 각 촬영이 끝나면 삽입했던 스타일을 제거해 C는 실제 앱의 CSS로 확인한다. 브라우저가 글꼴을 가져오는 동안 시스템 글꼴로 먼저 그릴 수 있다. 그래서 document.fonts.load로 글꼴을 확인하고 document.fonts.ready가 끝나야 촬영한다.

한글 글은 검수 중에만 제목을 늘리고 KaTeX 수식과 짧은 코드 예제를 추가한다. 390px 화면에서 첫 문단이 A에서 5줄, B에서 4줄이었다. 같은 18px이라도 글꼴이 달라지면 글자 너비와 줄바꿈이 달라진다. B와 C의 차이에는 글자 크기와 여백 등 여러 요인이 함께 작용한다.

[비교 페이지](../../tests/design/index.html)는 선택한 시안, 화면, 너비, 테마로 파일 이름을 조합해 결과 이미지를 보여 준다. 예를 들어 B-ko-390-light.png는 B안의 모바일 한글 라이트 화면이다. 생성한 이미지는 로컬에만 둔다.

### C안을 실제 화면에 적용하기

[공통 CSS](../../src/app/globals.css)의 @font-face가 public/fonts의 WOFF2 파일과 글꼴 이름을 연결한다. 본문은 Geist에서 영문을 먼저 찾고 한글은 Pretendard로 표시한다. 코드에는 JetBrains Mono를 먼저 사용한다. font-display: swap은 파일을 내려받는 동안 대체 글꼴로 글을 보여 준다. Pretendard 파일이 약 2MB이므로 첫 방문 시 전송량과 글꼴 전환에 따른 줄바꿈을 추후 측정한다.

본문 크기 1.0625rem은 기본 크기 16px에서 17px이다. 단위 없이 지정한 줄 높이 1.8을 곱하면 한 줄 높이는 30.6px이다. 전체 폭과 본문 폭은 각각 --frame-width와 --reading-width에서 관리한다.

### 첫 화면 높이와 스크롤

[홈 페이지](../../src/app/page.tsx)는 빌드할 때 배경 사진의 존재 여부를 확인한다. 브라우저에는 사진 경로와 소개 내용이 전달된다. 파일이 없으면 기존 Orbit을 렌더링하고 사진 요청을 보내지 않는다.

[Hero](../../src/components/Hero.tsx)는 브라우저에서 ResizeObserver로 헤더와 문서 크기를 관찰한다. CSS에서 화면 높이 100dvh에서 헤더의 실제 높이를 뺀 값을 최소 높이로 쓴다. 예를 들어 화면이 844px이고 헤더가 65px이면 히어로는 779px이다.

스크롤 거리를 히어로 높이의 75%와 페이지의 최대 스크롤 거리 중 작은 값으로 나누고 0~1 사이로 제한한다. 1에서 이 진행률을 빼면 불투명도가 된다. CSS 변수만 갱신하므로 스크롤할 때마다 React가 글 목록을 다시 그릴 필요가 없다. 페이지를 떠날 때 관찰과 이벤트 등록을 해제한다.

사진에 background-size: cover를 쓰면 가로세로에 같은 배율을 적용한다. 예를 들어 1600×900 사진으로 390×779 영역을 채우려면 세로를 779px에 맞춰 가로를 약 1385px로 만든다. 가운데 390px만 보여 양쪽에서 약 497px씩 잘린다. 반대로 영역이 사진보다 넓으면 위아래가 잘린다.

## 6단계 콘텐츠 시스템

### 파일에서 정적 HTML까지

이제 [공개 글 폴더](../../content/posts)의 각 파일이 글 한 편이다. [수집기](../../src/lib/content/sources.ts)가 파일을 읽고 [로더](../../src/lib/content/posts.ts)가 gray-matter로 YAML과 본문을 나눈다. Zod는 필요한 속성만 추린다. 앞서 나온 slug를 Map에 파일명과 함께 기록해 두 글의 경로가 충돌하면 양쪽 파일을 알려 준다. 목록과 상세 화면이 같은 최신순 배열을 사용하므로 인접 글도 같은 규칙으로 정해진다.

[본문 렌더러](../../src/lib/markdown/render.tsx)는 Markdown에서 문법 트리를 HTML로 바꾸고 MDX에서는 compileMDX로 React 요소를 얻는다. 차이가 나는 단계 앞뒤로 [공통 플러그인](../../src/lib/markdown/plugins.ts)을 연결했다. 예를 들어 수식은 두 형식에서 동일하게 KaTeX를 거친다. MDX는 직접 관리하는 신뢰한 코드에만 사용한다.

D24에서 미래 글도 게시하기로 정해 날짜로 걸러내는 과정을 없앴다. 같은 날짜면 [공통 비교 함수](../../src/lib/content/options.ts)가 slug를 오름차순으로 정렬한다. 한글 주소 군론을 브라우저가 %EA%B5%B0%EB%A1%A0으로 표현할 수 있으므로 [상세 페이지](../../src/app/posts/[slug]/page.tsx)는 원래 값과 encodeURIComponent로 바꾼 값을 모두 비교한다. 이 처리가 빠졌을 때 빌드 자체는 성공해도 생성된 파일에 404가 들어갔다.

[이미지 검사](../../src/lib/content/images.ts)는 파일이 없으면 경고와 함께 undefined를 반환한다. 썸네일은 배경색이 남고 본문 이미지 노드는 대체 텍스트로 바뀐다. 따라서 발행 전에 로그에서 Missing image를 확인하는 것이 좋다.

### 그림은 언제 만들어질까

[빌드 준비](../../scripts/prepare.mjs)는 TikZ를 한 번씩 실행하고 결과를 해시 이름의 SVG로 저장한다. 같은 그림을 여러 번 참조해도 파일은 하나다. [Diagrams](../../src/components/Diagrams.tsx)는 Mermaid 원문을 브라우저에서 그린다. 사용자가 테마를 선택하면 html 속성 변경을 감지하고 브라우저 설정은 matchMedia로 감지한다. 렌더링 요청마다 번호를 붙여 이전 결과가 늦게 도착하더라도 새 테마의 그림을 덮어쓰지 않게 했다.

MDX에서 summary가 문단 안쪽에 들어가면 브라우저에서 접힌 내용을 열 수 없었다. 합성 예제는 details의 직접 자식으로 summary를 배치했다. [실제 페이지 검사](../../tests/e2e/articles.spec.ts)는 클릭과 테마 변경, SVG 로드 및 JavaScript를 끈 상태까지 확인한다. Markdown 줄 번호는 YAML 이후 본문 기준이다.

### 하나의 정적 페이지로 태그를 선택하는 방법

[태그 인덱스](../../src/lib/content/tags.ts)는 글 하나에 math와 math/group이 함께 있어도 math 개수를 한 번만 늘린다. 집계에 쓴 상위 경로 중 실제로 적힌 태그만 목록에 넣는다. [Categories](../../src/app/categories/Categories.tsx)는 쿼리의 tag를 읽어 이미 정렬된 목록에서 해당 글만 남긴다. 선택이 없으면 태그와 개수만 보여 준다. 글 본문과 파일 경로는 서버에서 제외하고 요약만 전달한다.

기존 카드 제목 링크의 클릭 영역은 카드 전체를 덮는다. 태그 링크를 그보다 위에 배치해 태그를 눌렀을 때 상세 글로 이동하지 않도록 했다. 검색어에 한글이나 슬래시가 들어갈 때도 URLSearchParams로 주소를 조립한다.

## 7단계 검색

1. 빌드할 때 [indexDocument](../../src/lib/search/indexer.ts)가 Markdown과 MDX를 문법 트리로 읽고 텍스트, 수식, 코드, 이미지 설명을 모은다. TikZ 소스와 description은 제외한다. 원문을 분석하므로 Mermaid 코드와 콜아웃 표식 등 화면에 직접 안 보이는 문자가 포함될 수 있다.
2. [검색창](../../src/components/Search.tsx)에 midpoint를 입력하면 120ms 동안 추가 입력을 기다린 뒤 [어댑터](../../src/lib/search/adapter.ts)가 정적 JSON을 읽는다. 한글을 조합 중일 때는 검색을 미룬다. 새 입력이 들어오면 기존 타이머를 취소하고 늦게 도착한 응답을 무시한다.
3. [resultsFor](../../src/lib/search/query.ts)는 공백으로 나눈 단어마다 본문, 제목, 태그에 해당 문자열이 포함되는지 확인한다. 한 단어라도 어디에도 없으면 그 글을 건너뛴다. 본문에서 처음 일치한 위치 주변을 최대 130자로 잘라 카드로 보낸다. 본문에 없으면 첫 부분을 쓴다. 일치한 문자열은 React의 mark 요소로 감싼다.
4. 글 목록과 검색 결과는 [compareNewest](../../src/lib/content/options.ts)를 공유한다. 날짜가 YYYY-MM-DD 형식이므로 날짜 문자열을 내림차순으로 비교하고 날짜가 같을 때만 slug를 오름차순으로 비교한다. 예를 들어 오래된 글의 제목과 새 글의 본문에 모두 midpoint가 있으면 새 글이 먼저 표시된다. #math는 태그 처리기로 보내 하위 글까지 센다.

[검수 방법](../TESTING.md#검색-검수)에 따라 point와 midpoint를 입력해 보자. 두 경우 모두 midpoint가 담긴 글을 찾을 수 있다.

### 결과가 많을 때 왜 느려질까

검색창은 첫 질의 때 글 전체의 검색용 JSON을 가져오고 같은 문서에서 다음 입력에 재사용한다. 새 페이지를 열면 브라우저가 캐시를 활용하더라도 자바스크립트는 다시 색인을 읽어야 한다. [속도 측정](../TESTING.md#문자열-검색-속도)에서 글 500편 중 50편이 일치하면 162ms, 500편이 일치하면 255ms가 걸렸다. 두 경우 모두 500편의 글을 훑지만 일치한 글마다 발췌를 만들고 강조 표시를 적용한 뒤 카드를 배치한다. 이 측정 하나로 각 작업의 비용을 분리할 수는 없다.

## 8단계 통합 검증

글을 지웠을 때 목록에서는 사라져도 예전 주소나 검색 결과에서 여전히 보일 수 있다. [재빌드 실험](../../scripts/check-rebuild.mjs)은 매 실행마다 별도 폴더를 만들고 그 안에서 같은 출력 경로를 반복 사용한다. 첫 빌드에서 former와 kept 두 글을 생성한다. 다음에는 former를 입력 폴더 밖으로 옮기고 kept의 태그를 변경한 뒤 added를 추가한다. 예전 주소의 HTML 파일이 사라졌는지, 홈·목록·상세·분류·검색 파일에 옛 태그가 남았는지 각각 검사한다.

글이 0편인 경우에도 목록 화면은 필요하다. 설치된 Next.js 16.5.1에서 정적 내보내기를 실행하니 generateStaticParams가 빈 배열을 반환하면 빌드가 중단됐다. [상세 페이지](../../src/app/posts/[slug]/page.tsx)는 이때만 유효한 slug로 쓸 수 없는 `_empty`를 경로로 전달한다. 해당 글이 없어서 notFound가 실행되지만 파일은 생성된다. [빌드 후 검사](../../scripts/verify-export.mjs)는 검색 목록이 비었고 생성된 오류 페이지임을 확인한 뒤 해당 경로를 .next 안으로 옮긴다. Next.js가 바뀌면 이 동작을 다시 검증해야 한다. `npm.cmd run build`로 실행해야 준비와 후처리가 모두 적용된다.

별도 폴더에서 앱만 컴파일하자 테스트 파일의 전역 타입 선언이 없어서 Mermaid의 타입 오류가 드러났다. [Diagrams](../../src/components/Diagrams.tsx)는 스크립트가 준비된 뒤에도 전역 객체가 실제로 있는지 검사한다. 타입 검사는 프로그램을 실행하지 않으므로 라이브러리 로딩과 테마 전환은 브라우저에서도 따로 확인한다.

[통합 검사](../../tests/e2e/integration.spec.ts)에서는 검색 파일의 첫 요청에 의도적으로 HTTP 503을 반환한다. 다음 검색에서 정상 결과가 나와야 실패한 요청을 계속 재사용하는 문제가 없음을 알 수 있다. [화면 모음](../../tests/search/gallery.spec.ts)은 같은 페이지에서 너비와 테마를 바꿔 캡처한다. 화면 폭 검사가 통과해도 제목 줄바꿈과 그림 배치는 직접 살펴볼 필요가 있다.

## 10단계 발행 전 검증

9단계는 보류했다. Git의 원격 이름 origin은 다른 저장소의 주소를 가리킨다. 커밋은 로컬 이력을 만들고 push는 지정한 브랜치를 원격에 전송한다. [워크플로](../../.github/workflows/verify.yml)는 새 커밋의 파일을 Linux에서 다시 받아 검사한다. 이 자동 검증을 지속적 통합 또는 CI라고 한다.

1. npm ci가 package-lock.json에 기록된 조합으로 설치한다. 타입 검사와 단위 검사에서 오류가 생기면 이후 작업을 중단한다.
2. 블로그에 다섯 번째 글을 추가해도 기존 네 글의 순서와 표시를 시험할 수 있도록 [고정 예제](../../tests/fixtures/posts)를 분리했다. [수집기](../../src/lib/content/sources.ts)가 BLOG_TEST_FIXTURES 값이 1인 단계에서 이 폴더를 사용한다. Vitest도 같은 예제를 사용한다.
3. 발행 전에는 환경 변수가 없는 단계에서 content/posts를 읽어 새로 빌드한다. [브라우저 검사](../../tests/site/publication.spec.ts)가 파일에서 예상한 목록과 실제 HTTP 응답을 비교한다. 글 수를 고정하지 않고 검색 데이터까지 확인하므로 입력 폴더를 잘못 지정한 경우를 발견할 수 있다.
4. 실패 연습에서 명령이 종료 코드 1을 반환하면 성공 요약을 남기는 단계까지 도달하지 않아야 한다. [배포 계획](../DEPLOYMENT.md)에 실제 알림 수신과 향후 배포 연결 절차를 정리했다.

GitHub 저장소에 코드를 올리는 동작과 사이트를 발행하는 동작은 저장소 설정으로 연결될 수 있다. 이 프로젝트에서는 Verify blog와 별개로 GitHub Pages가 README를 Jekyll로 변환했다. 브랜치 기반 자동 발행을 중단해도 이전에 배포된 페이지가 남을 수 있어 주소를 직접 확인해야 한다.

브라우저가 캐시된 파일의 변경 여부를 물었을 때 서버가 304를 보내면 기존 파일을 사용할 수 있다. 홈 새로고침 검사는 이 상태를 구분하고 다른 실패 응답에는 코드와 URL을 함께 남긴다.

### 검사한 파일을 GitHub Pages에 올리는 과정

GitHub에 소스 코드를 저장하는 것과 방문자에게 보여 줄 파일을 선택하는 것은 별개의 작업이다. 예를 들어 [홈 컴포넌트](../../src/app/page.tsx)를 Next.js가 빌드하면 out/index.html이 생긴다. 검색용 JSON, 그림, 글꼴, 브라우저에서 실행할 코드도 out/에 모인다. 이 폴더의 내용이 사이트 루트이므로 /posts/는 out/posts/index.html에 대응한다.

[워크플로](../../.github/workflows/verify.yml)에서 upload-pages-artifact는 검사한 폴더를 작업 간에 전달할 파일로 묶는다. deploy의 needs가 verify이므로 앞선 검사에 실패하면 배포하지 않는다. main에 푸시한 경우에만 deploy-pages가 그 파일을 발행한다. 이때 재빌드가 없어 브라우저로 검사한 파일과 발행 파일이 일치한다. 실제 환경에서도 HTTPS와 경로 처리를 확인하기 위해 배포 뒤 직접 URL을 열어 본다.

### Mermaid가 두 번 실행될 수 있었던 이유

브라우저에서 Mermaid는 load 이벤트가 발생하면 기본적으로 .mermaid 요소를 찾아 원문을 SVG로 바꾼다. 블로그는 테마 전환을 위해 원문을 별도로 유지하고 매번 이미지로 변환한다. 자동 실행이 먼저 시작하면 블로그가 그릴 원문이 이미 사라질 수 있었다. [Markdown 처리](../../src/lib/markdown/extensions.ts)에서 원문에 diagram-source 클래스를 붙이고 [그림 컴포넌트](../../src/components/Diagrams.tsx)만 이 요소를 선택하게 했다. [회귀 검사](../../tests/e2e/articles.spec.ts)는 이미지가 보이면서 숨긴 원문에 흐름도 코드가 남아 있는지 확인한다.

[MDX 비교 앱](../../tests/export/app/[variant]/page.tsx)은 같은 플러그인의 결과를 받아 pre 요소의 클래스 이름으로 다이어그램을 구분한다. 이 이름이 달라지면 그림 대신 원문이 표시된다. 공유 모듈을 수정하면 그 모듈을 사용하는 앱을 모두 확인해야 하는 사례다.

## 개발 용어집

| 용어 | 이 프로젝트에서의 의미 |
| --- | --- |
| Git 브랜치와 커밋 | 브랜치는 작업 이력을 가리키며 커밋은 선택한 변경을 로컬 이력에 기록한다. push할 때 원격으로 전송된다. |
| npm과 잠금 파일 | npm은 패키지를 설치하고 스크립트를 실행한다. package-lock.json은 실제 의존성 구성을 기록한다. |
| TypeScript와 Zod | TypeScript는 코드의 타입을 검사한다. Zod는 파일에서 실제로 읽은 값이 규칙에 맞는지 검사한다. |
| YAML frontmatter | 글 앞부분의 구분선 사이에 적는 제목, 날짜 등의 속성이다. |
| slug | 글 주소를 구별하는 문자열이다. 제목을 바꿔도 유지할 수 있다. |
| MDX | Markdown 안에 JSX 등 코드 표현을 쓸 수 있는 형식이다. 신뢰 가능한 작성자의 파일만 사용한다. |
| AST | 문서의 구조를 트리로 표현한 것이다. 코드 블록과 일반 문단에 다른 변환을 적용할 수 있다. |
| SSG와 Static Export | 빌드 시 페이지를 미리 생성하고 정적 호스팅에 올릴 파일로 출력하는 과정이다. |
| 검색 인덱스 | 검색어와 글의 관계를 빠르게 찾도록 미리 만든 데이터다. |
| 어댑터 | 검색 엔진의 결과를 화면이 사용하는 공통 형식으로 변환하는 코드다. |
| CI | 변경된 코드를 일정한 환경에서 자동으로 빌드하고 검사하는 절차다. |

## 학습 기록 양식

새 기능을 구현할 때 해당 단계 아래에 소제목을 추가하고 목차를 갱신한다.

1. **목표** — F 번호와 사용자가 확인할 수 있는 동작을 적는다.
2. **파일과 역할** — 진입점, 주요 모듈, 함수와 타입을 실제 경로에 연결한다.
3. **데이터 흐름** — 예제 입력 하나를 따라 중간값과 최종 출력을 보여 준다. 빌드와 브라우저의 실행 시점을 구분한다.
4. **핵심 코드** — 짧은 코드 조각과 함께 제어 흐름, 관련 개념, 오류 처리를 설명한다.
5. **선택 이유** — 고려한 대안과 제약, 변경이 미치는 영향을 적는다.
6. **검증** — 테스트 파일과 실행 명령, 기대값, 실제 결과, 재현할 수 있는 실습을 기록한다.
7. **한계** — 미지원 사례와 미확인 사항, 다음에 배울 내용을 구분한다.
