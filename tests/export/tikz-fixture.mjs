export const article = [
  "# 피타고라스 정리",
  "",
  "$a^2+b^2=c^2$",
  "",
  '```tikz alt="Right triangle with sides a, b and c"',
  String.raw`\begin{tikzpicture}
\draw (0,0) -- (4,0) -- (4,3) -- cycle;
\node at (2,-0.3) {$a$};
\node at (4.3,1.5) {$b$};
\node at (1.7,1.8) {$c$};
\end{tikzpicture}`,
  "```",
  "",
  "## 가환도표",
  "",
  '```tikz alt="Commutative square from A to D"',
  String.raw`\begin{tikzcd}
A \arrow[r] \arrow[d] & B \arrow[d] \\
C \arrow[r] & D
\end{tikzcd}`,
  "```",
  "",
  "```bash",
  "echo diagram",
  "```",
].join("\n");
