export type Grade = {
  accuracy: number;
  passed: boolean;
  suggestion: string;
  improvements: string[];
  comment: string;
};
export type Result = Grade & { text: string; index: number; mode: string };
export type Attempt = {
  index: number;
  count: number;
  last: string;
  version: number;
  results: Result[];
};
export type Profile = {
  credits: number;
  points: number;
  days: string[];
  attempts: Record<string, Attempt>;
  saved: string[];
  mode: string;
};
export function status(a: Attempt | undefined, size: number) {
  return !a
    ? "New"
    : a.index === size
      ? "Completed"
      : a.results.length
        ? "In Progress"
        : "Not Started";
}
export function diff(a: string, b: string) {
  const tokenize = (s: string) => s.match(/[\p{L}\p{N}’']+|[^\s]/gu) ?? [];
  const x = tokenize(a),
    y = tokenize(b);
  const rows = Array.from(
    { length: x.length + 1 },
    () => new Uint16Array(y.length + 1),
  );
  for (let i = 1; i <= x.length; i++)
    for (let j = 1; j <= y.length; j++)
      rows[i][j] =
        x[i - 1] === y[j - 1]
          ? rows[i - 1][j - 1] + 1
          : Math.max(rows[i - 1][j], rows[i][j - 1]);
  let i = x.length,
    j = y.length;
  const out: { value: string; type: string }[] = [];
  while (i || j) {
    if (i && j && x[i - 1] === y[j - 1]) {
      out.push({ value: x[--i], type: "same" });
      j--;
    } else if (j && (!i || rows[i][j - 1] >= rows[i - 1][j]))
      out.push({ value: y[--j], type: "add" });
    else out.push({ value: x[--i], type: "remove" });
  }
  return out.reverse();
}
