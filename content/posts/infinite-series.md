---
slug: "infinite-series"
date: "2026-12-03"
lang: "ko"
title: "무한히 더해도 1을 넘지 않는 이유"
description: "한 변의 길이가 1인 정사각형에서 등비급수의 부분합을 읽는다."
tags: ["Analysis","Series","math/analysis"]
thumbnail: "/images/series.svg"
---

넓이가 1인 정사각형의 절반을 색칠한다. 다음에는 남은 영역의 절반을 칠한다. 이 과정을 반복하면 새로 색칠하는 넓이는 1/2, 1/4, 1/8 순서로 줄어든다.

n번 색칠한 뒤 남은 넓이는 (1/2)ⁿ이다. 따라서 색칠한 넓이는 항상 1보다 작다. 남은 넓이를 원하는 만큼 작게 만들 수 있으므로 부분합의 극한은 1이다.

$$
\sum_{k=1}^{n}\frac{1}{2^k} = 1-\frac{1}{2^n}
$$

![넓이를 절반씩 나눈 정사각형](/images/series.svg)
