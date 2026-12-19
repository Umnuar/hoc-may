import type { Subject } from "./content";
type Book = {
  id: string;
  title: string;
  kind: "sgk" | "sbt" | "chuyende";
  url: string;
};
type Source = { bookId: string; locator: string };
type Unit = Source & { id: string; title: string; skills: string[] };
type Question = {
  prompt: string;
  choices: string[];
  answer: number;
  explanation: string;
};
export type BookLesson = {
  id: string;
  unitId: string;
  title: string;
  summary: string;
  example: string;
  questions: Question[];
  sources: Source[];
  status: "draft" | "checked";
};
export type Curriculum = {
  subject: Subject;
  books: Book[];
  units: Unit[];
  lessons: BookLesson[];
  gaps: string[];
};

export function validate(input: unknown, subject: string, includeDrafts = false): Curriculum {
  const c = input as Curriculum;
  function requireValid(ok: unknown, field: string): asserts ok {
    if (!ok) throw new Error(subject + " curriculum: " + field);
  }
  const string = (v: unknown) => typeof v === "string" && !!v.trim();
  const strings = (v: string[]) => Array.isArray(v) && v.every(string);
  function ids(rows: { id: string; title: string }[], name: string) {
    requireValid(Array.isArray(rows), name);
    const seen = new Set<string>();
    for (const row of rows) {
      requireValid(
        string(row?.id) &&
          row.id === row.id.trim() &&
          !seen.has(row.id) &&
          string(row.title),
        name + " id/title " + row?.id,
      );
      seen.add(row.id);
    }
    return seen;
  }
  requireValid(
    ["math", "physics", "english"].includes(subject) && c?.subject === subject,
    "subject",
  );
  requireValid(strings(c.gaps), "gaps");
  const books = ids(c.books, "books"),
    units = ids(c.units, "units");
  ids(c.lessons, "lessons");
  const source = (s: Source) => books.has(s?.bookId) && string(s.locator);
  for (const b of c.books)
    requireValid(
      ["sgk", "sbt", "chuyende"].includes(b.kind) &&
        string(b.url) &&
        URL.canParse(b.url) &&
        ["https:", "http:"].includes(new URL(b.url).protocol),
      b.id,
    );
  for (const u of c.units) requireValid(source(u) && strings(u.skills), u.id);
  for (const l of c.lessons) {
    requireValid(
      units.has(l.unitId) &&
        ["checked", "draft"].includes(l.status) &&
        string(l.summary) &&
        string(l.example),
      l.id,
    );
    requireValid(
      Array.isArray(l.sources) && l.sources.length && l.sources.every(source),
      l.id + " sources",
    );
    requireValid(
      Array.isArray(l.questions) && l.questions.length,
      l.id + " questions",
    );
    for (const q of l.questions)
      requireValid(
        string(q?.prompt) &&
          string(q.explanation) &&
          strings(q.choices) &&
          q.choices.length >= 2 &&
          new Set(q.choices.map((x) => x.trim())).size === q.choices.length &&
          Number.isInteger(q.answer) &&
          q.answer >= 0 &&
          q.answer < q.choices.length,
        l.id + " answer/choices",
      );
  }
  return includeDrafts ? c : { ...c, lessons: c.lessons.filter((l) => l.status === "checked") };
}
