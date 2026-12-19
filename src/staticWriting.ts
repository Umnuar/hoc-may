import { catalog } from "./catalog";
import type { Profile } from "./writingModel";
import { gradeLocal } from "./gradeLocal";
export function write(
  url: string,
  body: {
    term: string;
    restart: boolean;
    text: string;
    index: number;
    version: number;
  },
) {
  const key = "hocmay.pages.writing.v1";
  const day = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Asia/Ho_Chi_Minh",
  });
  const p: Profile & { date: string } = JSON.parse(
    localStorage.getItem(key) ?? "null",
  ) ?? { mode: "Mẫu", attempts: {}, days: [], saved: [], points: 0 };
  if (p.date !== day) {
    p.date = day;
    p.credits = 60;
  }
  if (url === "/vocab/saved") p.saved = [...new Set([...p.saved, body.term])];
  const [, , id, action] = url.split("/");
  const e = catalog.find((x) => x.id === Number(id));
  if (e) {
    const a = p.attempts[id],
      last = new Date().toISOString();
    if (action === "start") {
      if (!a || (body.restart && a.index === e.lines.length))
        p.attempts[id] = {
          index: 0,
          results: [],
          last,
          count: (a?.count ?? 0) + 1,
          version: (a?.version ?? 0) + 1,
        };
    } else if (action === "submissions") {
      const text = body.text.trim();
      if (
        !a ||
        a.version !== body.version ||
        a.index !== body.index ||
        !e.lines[a.index] ||
        !p.credits ||
        !text ||
        text.length > 600
      )
        return Response.json(
          { error: "Tải lại để tiếp tục." },
          { status: 409 },
        );
      const result = gradeLocal(text, e.lines[a.index][1]);
      p.credits--;
      a.version++;
      a.last = last;
      a.results.push({ ...result, text, index: a.index, mode: p.mode });
      if (result.passed) {
        a.index++;
        p.days = [...new Set([...p.days, day])];
        p.points += a.index === e.lines.length ? 15 : 5;
      }
    }
  }
  localStorage.setItem(key, JSON.stringify(p));
  return Response.json(p);
}
