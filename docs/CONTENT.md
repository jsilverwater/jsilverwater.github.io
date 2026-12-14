# 공개 글 작성과 검증

개인 Vault는 블로그와 분리한다. 사용자가 공개할 글과 필요한 이미지만 직접 복사한다. 실제 경로는 content/posts/와 public/images/이다. 공개 Git 이력에는 렌더링되지 않은 주석과 원문도 남으므로 복사 전에 확인한다. 개인 자료를 자동 검색하거나 연결된 파일을 따라가지 않는다.

## 글 한 편의 예

```markdown
---
title: 군론의 기초
date: 2026-12-14
slug: group-theory
tags: [Algebra, 군론, math/group]
lang: ko
description: 군의 정의와 기본 성질에 대한 기록.
thumbnail: /images/group-theory.png
---

# 군의 정의

항등원을 $e$로 쓴다.
```

- title, date, slug, description은 필수다. lang 기본값은 ko다. thumbnail은 직접 지정하며 생략할 수 있다. 예시 이미지는 포함되어 있지 않다. 날짜는 작성자가 확인한다. 일부 잘못된 날짜는 파서가 다른 날짜로 보정할 수 있다.
- 확장자에 관계없이 slug는 고유해야 한다. 제목을 바꿔도 기존 링크를 유지하도록 slug 유지를 권장한다. 한글 주소도 허용한다. 예를 들어 slug가 군론이면 주소는 /posts/군론/이다. 같은 날짜에는 slug 오름차순을 적용한다. 미래 날짜도 바로 공개되므로 예약용으로 쓸 수 없다. 사용하지 않는 YAML 속성은 무시한다.
- MDX는 직접 작성한 신뢰 가능한 코드만 사용한다. 채택한 next-mdx-remote/rsc의 기본 설정에서는 본문 JavaScript 표현식이 생략된다. 상호작용은 등록한 컴포넌트로 작성한다. 일반 Markdown에서는 직접 쓴 HTML을 생략하고 경고한다. HTML 블록은 내용까지 빠질 수 있으므로 Markdown 문법을 우선 사용한다.
- 분류와 태그 검색에는 YAML의 `tags` 목록만 사용한다. `#` 없이 적고, 생략하거나 빈 목록을 주면 태그가 없다. 본문의 `#군론`은 본문 텍스트로 남는다.
- [Obsidian 태그 문법](https://help.obsidian.md/tags)처럼 대소문자를 구분하지 않는다. 같은 글에 `Algebra`와 `algebra`가 있으면 첫 표기만 남긴다. 숫자만 있는 값과 공백이 있는 값은 피한다.
- 위 예제는 `#math`와 `#math/group` 검색에 모두 나타난다. `math` 카테고리를 자동 생성하지 않는다.
- Wikilink를 변환하지 않으며 Obsidian 주석을 별도로 지우지 않는다. 미지원 문법은 출력이 달라질 수 있다. 오류 정책은 [배포 문서](DEPLOYMENT.md)를 따른다.

## 일반 수식과 TikZ 예제

빌드할 때 다음 문법을 사용한다. 일반 수식은 달러 기호로 감싸고 그림에는 별도 코드 블록을 사용한다. 그림 내부의 수식은 TikZ가 처리한다.

식은 $a^2+b^2=c^2$이다.

```tikz alt="직각삼각형"
\begin{tikzpicture}
\draw (0,0) -- (4,0) -- (4,3) -- cycle;
\node at (2,-0.3) {$a$};
\end{tikzpicture}
```

```tikz alt="A에서 D로 가는 가환도표"
\begin{tikzcd}
A \arrow[r] \arrow[d] & B \arrow[d] \\
C \arrow[r] & D
\end{tikzcd}
```

코드 블록에 `document` 환경을 따로 쓰지 않는다. 생성기가 이를 감싸고 `tikz-cd` 패키지를 불러온다. `alt`는 선택적 이미지 설명이다. 생략하면 기본 설명이 붙는다.

## 로컬 처리

- content/posts 아래의 일반 .md, .mdx 파일만 읽는다. 숨김 항목과 심볼릭 링크는 건너뛴다. 현재 네 편은 검수용이므로 공개 전에 실제 글로 교체한다.
- 본문 이미지와 썸네일은 `/images/파일명`으로 적고 public/images에 복사한다. 외부 HTTP(S) 주소는 가용성을 검사하지 않는다. MDX에 직접 쓴 JSX 이미지와 참조식 이미지의 경로 검사는 아직 지원하지 않는다.
- `npm.cmd run build`와 `npm.cmd run dev` 시작 전 TikZ를 생성한다. 개발 도중 그림을 추가하거나 바꿨다면 서버를 재시작한다. public/generated에는 직접 파일을 넣지 않는다.
- [콘텐츠 정책](DECISIONS.md#콘텐츠-정책)에 따라 누락된 로컬 이미지에 경고를 남기고 계속한다. 썸네일은 빈 배경, 본문은 대체 텍스트로 표시한다. 실제 수동 발행이나 배포는 수행하지 않았다.

## 발행 전 확인

수정·삭제 시 공개본과 관련 이미지를 검토하고 목록, 상세, 태그, 검색 인덱스가 함께 갱신되는지 정적 빌드에서 확인한다. 이후 사용자가 커밋하고 push하는 발행 흐름은 배포 설정 후 사용할 수 있다.
