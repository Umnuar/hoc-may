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
  let p: Profile & { date: string };
  try {
    p = JSON.parse(localStorage.getItem(key) ?? "null") ?? {
      mode: "Mẫu",
      attempts: {},
      days: [],
      saved: [],
      points: 0,
    };
  } catch {
    return Response.json(
      {
        error:
          "Không đọc được tiến độ Writing trên thiết bị này. Hãy kiểm tra quyền lưu trữ của trình duyệt.",
      },
      { status: 503 },
    );
  }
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
  if (url !== "/me") {
    try {
      localStorage.setItem(key, JSON.stringify(p));
    } catch {
      return Response.json(
        {
          error:
            "Chưa lưu được bài. Hãy giữ trang này mở và kiểm tra dung lượng lưu trữ.",
        },
        { status: 507 },
      );
    }
  }
  return Response.json(p);
}
