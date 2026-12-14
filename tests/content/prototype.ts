// Original four samples serve as a migration reference for browser assertions.
export type Post = {
  slug: string;
  title: string;
  date: string;
  lang: "ko" | "en";
  description: string;
  tags: string[];
  thumbnail?: string;
  paragraphs: string[];
};

const samples: Post[] = [
  {
    slug: "binary-search",
    date: "2026-12-08",
    lang: "en",
    title: "Binary search and the first true value",
    description:
      "A single invariant turns a search for an exact match into a search for a boundary.",
    tags: ["Algorithms", "Search"],
    thumbnail: "/images/search.svg",
    paragraphs: [
      "Suppose a row of lamps begins with unlit bulbs and ends with lit ones. Which lamp is the first to glow? Checking a lamp in the middle tells us which half can still contain the boundary.",
      "Number the lamps from 0 to n − 1. Put an imaginary unlit lamp at −1 and a lit lamp at n. Keep two indices, left and right, whose lamps are unlit and lit respectively.",
      "While the gap exceeds one, inspect the midpoint rounded down. A lit lamp replaces right, and an unlit lamp replaces left. Each step preserves the invariant and shrinks the gap. At the end, right is the first lit index, or n if all real lamps are unlit.",
    ],
  },
  {
    slug: "square-symmetry",
    date: "2026-12-12",
    lang: "ko",
    title: "정사각형의 대칭으로 이해하는 군의 연산",
    description: "회전과 반사의 순서를 바꾸면 꼭짓점은 어디로 갈까?",
    tags: ["Algebra", "GroupTheory"],
    thumbnail: "/images/square.svg",
    paragraphs: [
      "정사각형의 오른쪽 위 꼭짓점에 점을 찍어 보자. 정사각형을 중심에서 시계 방향으로 90도 돌리면 점은 오른쪽 아래로 간다. 이어서 세로 중심선을 기준으로 반사하면 왼쪽 아래에 도착한다.",
      "이번에는 먼저 반사해 보자. 점은 왼쪽 위로 옮겨 간다. 이제 시계 방향으로 90도 돌리면 원래의 오른쪽 위로 돌아온다.",
      "두 변환이 같으려면 모든 꼭짓점의 도착점이 같아야 한다. 한 꼭짓점에서 이미 결과가 다르므로 두 변환은 다르다. 정사각형의 대칭을 합성하는 연산에는 교환법칙이 성립하지 않는다.",
    ],
  },
  {
    slug: "infinite-series",
    date: "2026-12-03",
    lang: "ko",
    title: "무한히 더해도 1을 넘지 않는 이유",
    description: "한 변의 길이가 1인 정사각형에서 등비급수의 부분합을 읽는다.",
    tags: ["Analysis", "Series"],
    thumbnail: "/images/series.svg",
    paragraphs: [
      "넓이가 1인 정사각형의 절반을 색칠한다. 다음에는 남은 영역의 절반을 칠한다. 이 과정을 반복하면 새로 색칠하는 넓이는 1/2, 1/4, 1/8 순서로 줄어든다.",
      "n번 색칠한 뒤 남은 넓이는 (1/2)ⁿ이다. 따라서 색칠한 넓이는 항상 1보다 작다. 남은 넓이를 원하는 만큼 작게 만들 수 있으므로 부분합의 극한은 1이다.",
    ],
  },
  {
    slug: "handshakes",
    date: "2026-11-28",
    lang: "en",
    title: "Counting handshakes twice",
    description:
      "Why the number of vertices of odd degree is always even in a finite undirected graph.",
    tags: ["GraphTheory"],
    paragraphs: [
      "At a gathering, ask everyone how many hands they shook. Add the answers. Every handshake appears in two answers, so the total is even.",
      "Discard all even answers. The remaining sum is still even. Since each remaining answer is odd, there must be an even number of them. In graph language, these are the vertices of odd degree.",
    ],
  },
];

export function newestFirst(posts: Post[]) {
  return [...posts].sort((a, b) => b.date.localeCompare(a.date));
}

export const posts = newestFirst(samples);
