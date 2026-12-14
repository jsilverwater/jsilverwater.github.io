# 2단계 실험 · Markdown과 MDX에서 같은 코드 블록 표시하기

## 검증 범위

F-01·03·10~13·15 관련 실험이다. 설치한 도구는 개발 의존성으로 관리한다. 실험은 tests/ 안에서 합성 문자열로 실행하며 실제 사이트의 게시글 경로나 개인 노트를 읽지 않는다.

[Obsidian Shiki Highlighter 0.8.1](https://community.obsidian.md/plugins/shiki-highlighter)과 [원본 프로젝트](https://github.com/mProjectsCode/obsidian-shiki-plugin)의 옵션을 [테스트 입력](../../tests/content/code.ts)으로 만들었다. 웹에서는 rehype-expressive-code 0.44.4가 Shiki 4.6.1을 사용한다. Obsidian 앱 자체의 화면은 비교하지 않았다.

## 코드 블록의 변환 과정

1. 코드 펜스의 첫 줄에서 bash는 언어, 그 뒤는 부가 옵션이다. [렌더러](../../tests/content/render.ts)는 Markdown을 remark-parse로 읽어 remark-rehype로 HTML 트리로 바꾼다. MDX는 next-mdx-remote/rsc의 compileMDX가 React 요소를 만들고 renderToStaticMarkup이 HTML로 출력한다. 신뢰하는 예제만 컴파일한다.
2. 두 경로에 공통 플러그인을 전달한다. [줄 번호 플러그인](https://expressive-code.com/plugins/line-numbers/)을 등록하고 showLineNumbers 기본값을 false로 두면 옵션이 있는 블록에만 번호가 붙는다. Expressive Code는 제목과 강조할 줄을 해석하고 Shiki가 코드의 부분별 색상을 지정한다.
3. [단위 테스트](../../tests/unit/render.test.ts)는 HTML의 언어, 터미널 프레임, 제목, 번호, 강조된 행을 확인한다. @mdx-js/mdx의 evaluate를 직접 호출한 결과도 같은 기준으로 검사한다. 두 MDX 경로 모두 이 예제를 처리했다. 상호작용과 Next.js 페이지 통합은 추가 검증이 필요하다.
4. [브라우저 검사](../../tests/e2e/code.spec.ts)는 렌더링한 HTML을 Chromium에 직접 넣어 표시된 텍스트, 실제 토큰 색상과 행별 배경색을 읽는다. 생성된 클래스가 있어도 CSS가 적용되지 않으면 실패한다. 데스크톱 라이트와 모바일 다크에서 각각 실행한다.

예를 들어 아래 첫 줄은 제목, 줄 번호, 첫 행과 3~4행 강조를 함께 요청한다.

```bash showLineNumbers title="Title here" {1, 3-4}
echo "first"
echo "second"
echo "third"
echo "fourth"
```

재현하려면 프로젝트 루트에서 `npm.cmd test`와 `npm.cmd run test:e2e`를 실행한다. [검증표](../TESTING.md)에 자동 검사의 정확한 행 번호를 정리했다.

## 다른 콘텐츠와의 관계

- [메타데이터 실험](../../tests/unit/content.test.ts)은 gray-matter로 YAML을 분리하고 Zod로 필수값, 기본 언어와 추가 속성을 확인한다. slug 중복 검사는 여러 글을 함께 읽어야 한다. 잘못된 날짜가 이미 변환된 뒤에는 원래의 일자를 Zod가 알 수 없다. 날짜 자동 보정 재현은 오류 차단 성공으로 집계하지 않는다.
- 태그는 Markdown 트리에서 일반 텍스트 노드를 대상으로 찾았다. 코드·수식 속 해시와 제목 기호는 제외한다. 전체 Obsidian 문자 범위, YAML 태그와 중첩 검색 정책은 실험 범위 밖이다.
- [확장 문법 실험](../../tests/content/extensions.ts)은 기본 note 인용문을 aside로 변환하고 Mermaid 원문을 별도 pre로 분리한다. 이를 통해 Shiki가 다이어그램을 일반 코드로 처리하는 일을 피한다. [브라우저 검사](../../tests/e2e/diagram.spec.ts)는 기본 수식 표시와 두 노드가 있는 SVG 생성을 확인한다. KaTeX 글꼴 배포, 복잡한 콜아웃, Mermaid 테마 실시간 변경과 빌드 시 생성은 미검증이다.
- 일반 Markdown에서 원시 HTML을 허용하는 정책, 미지원 문법 경고와 실제 글 빌드 실패 처리는 후속 결정과 통합 검사가 필요하다.
