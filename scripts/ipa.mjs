// Extract only the vocabulary used by this course. See IPA-NOTICES.md.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const data = JSON.parse(
  readFileSync("dictation-data.json", "utf8").replace(/^\uFEFF/, ""),
);
const words = new Set(
  data
    .flatMap((s) =>
      s.lines.flatMap(([t]) =>
        t
          .toLowerCase()
          .replace(/[’‘]/g, "'")
          .split(/\s+/)
          .map((w) => w.replace(/[^a-z0-9']/g, "")),
      ),
    )
    .filter(Boolean),
);
const ipa = Object.fromEntries(
  [...words].sort().map((w) => [w, { us: "", uk: "" }]),
);
for (const accent of ["US", "UK"]) {
  const file = "en_" + accent + ".txt";
  let dict;
  if (process.argv[2])
    dict = readFileSync(join(process.argv[2], "hocmay-ipa-" + file), "utf8");
  else {
    const response = await fetch(
      "https://raw.githubusercontent.com/open-dict-data/ipa-dict/master/data/" +
        file,
    );
    if (!response.ok) throw Error("Missing dictionary " + file);
    dict = await response.text();
  }
  for (const line of dict.split(/\r?\n/)) {
    const [term, val] = line.split("\t");
    if (words.has(term)) ipa[term][accent.toLowerCase()] = val;
  }
}
const british = {
  a: "ə",
  afternoon: "ˌɑːftəˈnuːn",
  are: "ɑː",
  as: "æz",
  closes: "ˈkləʊzɪz",
  deliberate: "dɪˈlɪbərət",
  emma: "ˈemə",
  eric: "ˈerɪk",
  finish: "ˈfɪnɪʃ",
  friday: "ˈfraɪdeɪ",
  graduate: "ˈɡrædʒuət",
  have: "hæv",
  he: "hiː",
  helen: "ˈhelən",
  i: "aɪ",
  inside: "ɪnˈsaɪd",
  lucy: "ˈluːsi",
  no: "nəʊ",
  november: "nəʊˈvembə",
  object: "ˈɒbdʒɪkt",
  outside: "aʊtˈsaɪd",
  project: "ˈprɒdʒekt",
  puts: "pʊts",
  reading: "ˈriːdɪŋ",
  research: "rɪˈsɜːtʃ",
  reserve: "rɪˈzɜːv",
  rose: "rəʊz",
  sake: "seɪk",
  simon: "ˈsaɪmən",
  thursday: "ˈθɜːzdeɪ",
  upstairs: "ˌʌpˈsteəz",
  use: "juːz",
};
for (const [w, v] of Object.entries(british))
  if (ipa[w]) ipa[w].uk = "/" + v + "/";
if (ipa.cartographer) ipa.cartographer.us = "/kɑɹˈtɑɡɹəfɚ/";
if (ipa.loudness) ipa.loudness.us = "/ˈlaʊdnəs/";
if (ipa["26th"])
  ipa["26th"] = { uk: "/ˌtwenti ˈsɪksθ/", us: "/ˌtwɛnti ˈsɪksθ/" };
for (const w of Object.keys(ipa).filter((k) => /^\d+$/.test(k))) {
  for (const accent of ["us", "uk"]) {
    const digits = [
      accent === "us" ? "zɪɹoʊ" : "zɪərəʊ",
      "wʌn",
      accent === "us" ? "tu" : "tuː",
      accent === "us" ? "θɹi" : "θriː",
      accent === "us" ? "fɔɹ" : "fɔː",
      "faɪv",
      "sɪks",
      "sevən",
      "eɪt",
      "naɪn",
    ];
    ipa[w][accent] = "/" + [...w].map((n) => digits[n]).join(" ") + "/";
  }
}
console.log(
  words.size,
  Object.entries(ipa)
    .filter(([w, v]) => !v.uk || !v.us)
    .map(([w, v]) => w)
    .join(" "),
);
writeFileSync("dictation-ipa.json", JSON.stringify(ipa, null, 2) + "\n");
