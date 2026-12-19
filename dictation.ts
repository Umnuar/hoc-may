import type { IncomingMessage, ServerResponse } from "node:http";
import { readFileSync } from "node:fs";
import { compare, makeCatalog, type Source } from "./src/listenModel.ts";
export { compare };
function load<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
}
export function listenApi() {
  const times = load<Record<number, number[]>>("dictation-timing.json");
  const source = load<Source[]>("dictation-data.json");
  const ipa =
    load<Record<string, { us: string; uk: string }>>("dictation-ipa.json");
  const catalog = makeCatalog(source, times);
  return async (req: IncomingMessage, res: ServerResponse) => {
    const url = new URL(req.url!, "http://localhost");
    const path = url.pathname.replace(/^\/api\/dictation/, "");
    function send(data: unknown, code = 200) {
      res.writeHead(code, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify(data));
    }
    const get = req.method === "GET";
    if (get && (path === "/" || path === "/catalog")) return send(catalog);
    if (get && path === "/ipa") {
      const word = (url.searchParams.get("word") ?? "")
        .toLowerCase()
        .replace(/[’‘]/g, "'")
        .replace(/[^a-z0-9']/g, "");
      return send(Object.hasOwn(ipa, word) ? ipa[word] : { us: "", uk: "" });
    }
    const match = path.match(/^\/(\d+)\/(?:transcript|(\d+)\/check)$/);
    const item = source.find((s) => s.id === Number(match?.[1]));
    if (!item || !match)
      return send({ error: "Không tìm thấy bài nghe." }, 404);
    if (get && !match[2])
      return send(
        item.lines.map(([text, translation]) => ({ text, translation })),
      );
    const line = item.lines[Number(match[2])];
    if (!line || req.method !== "POST")
      return send({ error: "Không tìm thấy câu." }, 404);
    try {
      let raw = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 12000) return send({ error: "Câu quá dài." }, 413);
      }
      const { text = "", skip = false, full = false } = JSON.parse(raw);
      if (
        typeof text !== "string" ||
        typeof skip !== "boolean" ||
        typeof full !== "boolean"
      )
        throw Error();
      const [answer, translation] = line;
      const result = compare(text, answer);
      if (skip) result.correct = false;
      send({
        ...result,
        answer: skip || full || result.correct ? answer : undefined,
        translation: skip || result.correct ? translation : undefined,
      });
    } catch {
      send({ error: "Không thể kiểm tra câu này." }, 400);
    }
  };
}
