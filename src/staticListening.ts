import source from "../dictation-data.json";
import times from "../dictation-timing.json";
import { compare, makeCatalog, type Source } from "./listenModel";
const lessons = source as Source[];
export async function listen(
  url: string,
  body: { text?: string; skip?: boolean; full?: boolean },
) {
  const u = new URL(url, location.origin);
  const [, , , id, part] = u.pathname.split("/");
  if (id === "catalog") return Response.json(makeCatalog(lessons, times));
  if (id === "ipa") {
    const { default: ipa } = await import("../dictation-ipa.json");
    const word = (u.searchParams.get("word") ?? "")
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/[^a-z0-9']/g, "");
    return Response.json(
      Object.hasOwn(ipa, word)
        ? ipa[word as keyof typeof ipa]
        : { us: "", uk: "" },
    );
  }
  const lines = lessons.find((l) => l.id === Number(id))!.lines;
  if (part === "transcript")
    return Response.json(
      lines.map(([text, translation]) => ({ text, translation })),
    );
  const [answer, translation] = lines[Number(part)];
  const result = compare(body.text ?? "", answer);
  if (body.skip) result.correct = false;
  return Response.json({
    ...result,
    answer: body.skip || body.full || result.correct ? answer : undefined,
    translation: body.skip || result.correct ? translation : undefined,
  });
}
