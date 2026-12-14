const commands = [
  'git config --global user.name "Example Author"',
  'git config --global user.email "author@example.com"',
];
const rows = Array.from({ length: 11 }, (_, i) => `echo "row ${i + 1}"`);
const title = 'title="Title here"';
const mixed = "{1, 5-10}";

type Sample = {
  meta: string;
  lines: string[];
  highlighted: number[];
  inserted?: number[];
  deleted?: number[];
  numbers: boolean;
  title: string;
};

export const samples: Sample[] = [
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
  {
    meta: "ins={1}",
    lines: rows,
    highlighted: [],
    inserted: [1],
    numbers: false,
    title: "",
  },
  {
    meta: "del={5-10}",
    lines: rows,
    highlighted: [],
    deleted: [5, 6, 7, 8, 9, 10],
    numbers: false,
    title: "",
  },
  {
    meta: "ins={1} del={5-10}",
    lines: rows,
    highlighted: [],
    inserted: [1],
    deleted: [5, 6, 7, 8, 9, 10],
    numbers: false,
    title: "",
  },
  {
    meta: `showLineNumbers ${title} {2} ins={3-5} del={8}`,
    lines: rows,
    highlighted: [2],
    inserted: [3, 4, 5],
    deleted: [8],
    numbers: true,
    title: "Title here",
  },
];

export const codeFixture = samples
  .map(({ meta, lines }) =>
    ["```bash" + (meta ? " " + meta : ""), ...lines, "```"].join("\n"),
  )
  .join("\n\n");
