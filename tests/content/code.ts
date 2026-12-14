const commands = [
  'git config --global user.name "Example Author"',
  'git config --global user.email "author@example.com"',
];
const rows = Array.from({ length: 11 }, (_, i) => `echo "row ${i + 1}"`);
const title = 'title="Title here"';
const mixed = "{1, 5-10}";

export const samples = [
  {
    meta: "",
    lines: [...commands, ""],
    highlighted: [],
    numbers: false,
    title: "",
  },
  {
    meta: "showLineNumbers",
    lines: commands,
    highlighted: [],
    numbers: true,
    title: "",
  },
  {
    meta: title,
    lines: commands,
    highlighted: [],
    numbers: false,
    title: "Title here",
  },
  { meta: "{2}", lines: commands, highlighted: [2], numbers: false, title: "" },
  {
    meta: "{5-10}",
    lines: rows,
    highlighted: [5, 6, 7, 8, 9, 10],
    numbers: false,
    title: "",
  },
  {
    meta: mixed,
    lines: rows,
    highlighted: [1, 5, 6, 7, 8, 9, 10],
    numbers: false,
    title: "",
  },
  {
    meta: `showLineNumbers ${title} ${mixed}`,
    lines: rows,
    highlighted: [1, 5, 6, 7, 8, 9, 10],
    numbers: true,
    title: "Title here",
  },
];

export const codeFixture = samples
  .map(({ meta, lines }) =>
    ["```bash" + (meta ? " " + meta : ""), ...lines, "```"].join("\n"),
  )
  .join("\n\n");
