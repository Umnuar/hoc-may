import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { Manifest } from "vite";
import { catalog, levels, kinds, slug } from "../src/catalog.ts";
import { lessonUrl, topics } from "../src/listenTypes.ts";
import { makeCatalog, type Source } from "../src/listenModel.ts";
import source from "../dictation-data.json";
import times from "../dictation-timing.json";
const paths = [
  "/writing",
  "/writing/free",
  "/exercises",
  ...catalog.map((e) => "/writing/" + e.id),
  ...levels.flatMap((l) =>
    kinds.map((_, i) => "/writing/" + l.toLowerCase() + "/" + slug(i)),
  ),
  ...topics.map(([category]) => "/exercises/" + category),
  ...makeCatalog(source as Source[], times).map(lessonUrl),
];
const html = readFileSync("dist/index.html", "utf8");
const manifest: Manifest = JSON.parse(
  readFileSync("dist/.vite/manifest.json", "utf8"),
);
const entry = manifest["index.html"].file;
const base = html.match(/<script type="module"[^>]*src="([^"]+)"/)?.[1];
if (!base?.endsWith(entry)) throw new Error("Missing Pages entry script");
const prefix = base.slice(0, -entry.length);
for (const path of paths) {
  mkdirSync("dist" + path, { recursive: true });
  const writing = path.startsWith("/writing");
  const modules = writing
    ? ["Paragraph.tsx", "writing.css", "paragraph.css"]
    : ["Dictation.tsx", "dictation.css", "listening.css", "staticListening.ts"];
  if (path === "/writing/free") modules.push("Writing.tsx");
  else if (writing && path !== "/writing") modules.push("staticWriting.ts");
  const links = modules.map((name) => {
    const href = prefix + manifest["src/" + name].file;
    return (
      '<link rel="' +
      (name.endsWith(".css") ? "stylesheet" : "modulepreload") +
      '" crossorigin href="' +
      href +
      '">'
    );
  });
  const page = html
    .replace(
      /<title>.*?<\/title>/,
      "<title>" + (writing ? "Writing" : "Dictation") + " · Học Mây</title>",
    )
    .replace("</head>", links.join("\n") + "</head>");
  writeFileSync("dist" + path + "/index.html", page);
}
console.log(paths.length, "Pages routes");
