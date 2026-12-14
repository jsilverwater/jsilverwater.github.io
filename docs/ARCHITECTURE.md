# 정적 사이트의 구조

현재 src/app의 루트 레이아웃과 임시 홈, 정적 출력 설정을 구현했다. 아래 콘텐츠 처리와 검색 흐름은 계획이다. Next.js App Router, React, TypeScript, Tailwind CSS와 CSS Variables로 구성한다. 요청 시 실행하는 애플리케이션 서버나 DB는 두지 않는다.

## 빌드에서 브라우저까지

1. src/lib/content 후보 모듈이 Node fs로 공개 글만 읽고 gray-matter로 본문과 YAML을 분리한다. src/lib/validation에서 Zod로 개별 속성을 검사하고 전체 글을 모아 slug 중복을 찾는다. 태그 인덱스는 YAML tags에서만 만든다. 상위 검색은 경로가 일치하거나 검색어 다음에 슬래시가 오는 경우에만 하위 글을 포함한다.
2. src/lib/markdown에서 Unified, Remark, Rehype, remark-gfm으로 Markdown을 처리한다. 문법 트리에서 미지원 구문을 탐지하고 remark-math와 rehype-katex, Expressive Code와 Shiki를 적용한다. MDX는 next-mdx-remote/rsc의 compileMDX로 처리한다. 두 컴파일 방식은 [정적 빌드 실험](development/SUMMARY.md#mdx와-mermaid-정적-빌드-비교)에서 검증했다. 원시 HTML 처리 정책은 미정이다.
3. src/app 페이지는 정렬한 글과 태그 관계를 받아 src/components의 공통 UI를 구성한다. generateStaticParams로 상세 경로를 열거하고 output 설정을 "export"로 지정한다. [정적 내보내기 제약](https://nextjs.org/docs/app/guides/static-exports)에 맞춰 서버 이미지 최적화와 요청별 처리에 의존하지 않는다.
4. next build가 생성한 out/을 대상으로 pagefind --site out을 시험한다. 글 본문만 검색 대상으로 지정하고 공통 탐색과 이전·다음 링크가 결과에 섞이지 않는지 확인한다.
5. 브라우저는 테마, 태그 선택, 검색과 인터랙티브 MDX를 처리한다. Mermaid 원문을 정적 HTML에 보존하고 그림이 필요한 글에서 브라우저가 렌더링한다. 원본 파일 로더는 클라이언트로 보내지 않는다. 정적 HTML을 처음 열 때와 상호작용이 활성화된 뒤의 표시를 비교한다.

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

일반 검색은 제목·본문·태그를 대상으로 한다. #tag 입력은 별도 태그 인덱스로 Categories에 연결한다. 강조 문자열은 임의 HTML로 삽입하지 않는다. 관련도 정렬과 발췌 100~150자는 검증 후보이다.
