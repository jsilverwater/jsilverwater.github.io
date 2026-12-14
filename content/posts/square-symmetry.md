---
slug: "square-symmetry"
date: "2026-12-12"
lang: "ko"
title: "정사각형의 대칭으로 이해하는 군의 연산"
description: "회전과 반사의 순서를 바꾸면 꼭짓점은 어디로 갈까?"
tags: ["Algebra","GroupTheory","math/algebra"]
thumbnail: "/images/square.svg"
---

정사각형의 오른쪽 위 꼭짓점에 점을 찍어 보자. 정사각형을 중심에서 시계 방향으로 90도 돌리면 점은 오른쪽 아래로 간다. 이어서 세로 중심선을 기준으로 반사하면 왼쪽 아래에 도착한다.

이번에는 먼저 반사해 보자. 점은 왼쪽 위로 옮겨 간다. 이제 시계 방향으로 90도 돌리면 원래의 오른쪽 위로 돌아온다.

두 변환이 같으려면 모든 꼭짓점의 도착점이 같아야 한다. 한 꼭짓점에서 이미 결과가 다르므로 두 변환은 다르다. 정사각형의 대칭을 합성하는 연산에는 교환법칙이 성립하지 않는다.

> [!note]- 기호로 확인하기
> 회전을 $R$, 반사를 $S$라고 하면 합성 순서에 따라 결과가 달라진다.

$$
S \circ R \ne R \circ S
$$

```tikz alt="정사각형의 오른쪽 위 꼭짓점과 세로 대칭축"
\begin{tikzpicture}
\draw[thick] (-1,-1) rectangle (1,1);
\draw[dashed] (0,-1.4) -- (0,1.4);
\fill (1,1) circle (2pt);
\end{tikzpicture}
```
