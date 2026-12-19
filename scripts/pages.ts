import { copyFileSync, mkdirSync } from "node:fs";
import { catalog, levels, kinds, slug } from "../src/catalog.ts";
import { lessonUrl, topics } from "../src/listenTypes.ts";
import { makeCatalog, type Source } from "../src/listenModel.ts";
import source from "../dictation-data.json";
import times from "../dictation-timing.json";
const paths = [
  "/writing",
  "/writing/free",
  "/vocabulary",
  "/exercises",
  ...catalog.map((e) => "/writing/" + e.id),
  ...levels.flatMap((l) =>
    kinds.map((_, i) => "/writing/" + l.toLowerCase() + "/" + slug(i)),
  ),
  ...topics.map(([category]) => "/exercises/" + category),
  ...makeCatalog(source as Source[], times).map(lessonUrl),
];
for (const path of paths) {
  mkdirSync("dist" + path, { recursive: true });
  copyFileSync("dist/index.html", "dist" + path + "/index.html");
}
console.log(paths.length, "Pages routes");
