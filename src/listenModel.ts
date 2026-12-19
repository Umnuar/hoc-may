import { topics, type ListenLesson } from "./listenTypes.ts";

export type Source = Omit<
  ListenLesson,
  "count" | "starts" | "categoryTitle" | "number"
> & {
  lines: [string, string, string?][];
};
function words(value: string) {
  return value
    .trim()
    .split(/\s+/)
    .map((raw) => ({
      raw,
      key: raw
        .toLowerCase()
        .replace(/[’‘]/g, "'")
        .replace(/[^a-z0-9']/g, ""),
    }))
    .filter((x) => x.key);
}
export function compare(text: string, answer: string) {
  const typed = words(text),
    expected = words(answer);
  let i = 0;
  while (
    i < typed.length &&
    i < expected.length &&
    typed[i].key === expected[i].key
  )
    i++;
  return {
    correct: i === typed.length && i === expected.length,
    canonical: expected
      .slice(0, i)
      .map((x) => x.raw)
      .join(" "),
    firstWrong: expected[i]?.raw ?? null,
    masked: expected.slice(i + 1).map((x) => "*".repeat(x.raw.length)),
  };
}
export function makeCatalog(source: Source[], times: Record<number, number[]>) {
  const catalog: ListenLesson[] = topics.flatMap(([category, categoryTitle]) =>
    source
      .filter((s) => s.category === category)
      .map(({ id, title, level, section, lines }, i) => ({
        id,
        title,
        level,
        section,
        category,
        categoryTitle,
        number: i + 1,
        count: lines.length,
        starts: times[id],
      })),
  );
  return catalog;
}
