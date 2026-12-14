# 정적 사이트의 구조

현재 src/app의 공통 헤더·푸터·테마와 홈, Posts, 상세 페이지와 About, 정적 출력 설정을 구현했다. 공개 글은 src/lib/content에서 읽는다. 로컬 검색과 Pagefind를 같은 UI에서 비교한다. Next.js App Router, React, TypeScript, Tailwind CSS와 CSS Variables로 구성한다. 요청 시 실행하는 애플리케이션 서버나 DB는 두지 않는다.

## 빌드에서 브라우저까지

1. src/lib/content 모듈이 Node fs로 공개 글만 읽고 gray-matter로 본문과 YAML을 분리한다. src/lib/content/posts.ts에서 Zod로 개별 속성을 검사하고 전체 글을 모아 slug 중복을 찾는다. 태그 인덱스는 YAML tags에서만 만든다. 상위 검색은 경로가 일치하거나 검색어 다음에 슬래시가 오는 경우에만 하위 글을 포함한다.
2. src/lib/markdown에서 Unified, Remark, Rehype, remark-gfm으로 Markdown을 처리한다. 문법 트리에서 미지원 구문을 탐지하고 remark-math와 rehype-katex, Expressive Code와 Shiki를 적용한다. MDX는 next-mdx-remote/rsc의 compileMDX로 처리한다. 두 컴파일 방식은 [정적 빌드 실험](development/SUMMARY.md#mdx와-mermaid-정적-빌드-비교)에서 검증했다. 일반 Markdown의 원시 HTML은 생략하고 경고한다. 직접 작성한 MDX의 JSX는 유지한다.
3. src/app 페이지는 정렬한 글과 태그 관계를 받아 src/components의 공통 UI를 구성한다. generateStaticParams로 상세 경로를 열거하고 output 설정을 "export"로 지정한다. [정적 내보내기 제약](https://nextjs.org/docs/app/guides/static-exports)에 맞춰 서버 이미지 최적화와 요청별 처리에 의존하지 않는다.
4. [정적 경로](../src/app/search-index.json/route.ts)가 제목, 태그, 본문 텍스트와 카드 필드를 out/search-index.json에 쓴다. 검색할 때 이 파일을 한 번 내려받는다. 비교용 빌드에서는 [Pagefind Node API](https://pagefind.app/docs/node-api/)에 같은 제목, 태그, 본문을 전달한다. 브라우저는 [검색 API](https://pagefind.app/docs/api/)에서 일치한 글의 순서를 얻고 공통 데이터에서 발췌를 만든다.
5. 브라우저는 테마, 태그 선택, 검색과 인터랙티브 MDX를 처리한다. Mermaid 원문을 정적 HTML에 보존하고 그림이 필요한 글에서 브라우저가 렌더링한다. 원본 파일 로더는 클라이언트로 보내지 않는다. 정적 HTML을 처음 열 때와 상호작용이 활성화된 뒤의 표시를 비교한다.

## 수식과 그림의 처리 경계

현재 [수식 모듈](../src/lib/markdown/math.ts)이 달러 기호로 감싼 수식의 구문 분석, KaTeX 렌더링, 경고 수집을 담당한다. [TikZ 플러그인](../src/lib/markdown/tikz.ts)은 인식한 코드 블록을 이미지로 바꾸고 [SVG 생성기](../src/lib/markdown/tikz-svg.mjs)는 Node.js에서 그림을 만든다. TikZ 블록 안의 수식까지 이 생성기가 처리한다. 나머지 코드는 기존 Mermaid와 Shiki 경로를 유지한다.

[준비 스크립트](../scripts/prepare.mjs)는 MD와 MDX에 맞는 파서로 TikZ를 수집해 실행 전 public/generated에 기록한다. 이전 빌드가 만든 SVG 중 글에서 빠지고 내용 해시가 그대로인 파일만 로컬 캐시로 옮긴다. Mermaid는 해당 글에서 브라우저 스크립트가 로드되며 테마 변경에 따라 다시 그린다.

## 검색 경계

Pagefind는 잠정 후보이다. src/lib/search 어댑터에서 엔진 결과를 아래 계약으로 변환한다. UI는 엔진별 응답 형식을 알 필요가 없다.

```ts
interface SearchResult {
    title: string;
    slug: string;
    date: string;
    thumbnail?: string;
    snippet: string;
    tags: string[];
}
```

일반 검색은 제목·본문·태그를 대상으로 한다. #tag 입력은 별도 태그 인덱스로 Categories에 연결한다. 강조 문자열은 임의 HTML로 삽입하지 않는다. 관련도 정렬과 발췌 최대 130자를 기본으로 비교한다.
