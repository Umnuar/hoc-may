import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { validate } from "./src/curriculum.ts";
import {
  EXPECTED_PARTS,
  formatReport,
  questionFingerprint,
  runMerge,
} from "./scripts/merge-curriculum.mjs";

const CLI_PATH = resolve("scripts/merge-curriculum.mjs");

function makeWorkspace(t) {
  const root = mkdtempSync(join(tmpdir(), "hocmay-merge-test-"));
  const baseDir = join(root, "base");
  const partsDir = join(root, "parts");
  const backupDir = join(root, "backup");
  execFileSync(
    process.execPath,
    [
      "-e",
      `const fs=require("fs");fs.mkdirSync(${JSON.stringify(baseDir)},{recursive:true});fs.mkdirSync(${JSON.stringify(partsDir)},{recursive:true});`,
    ],
  );
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return { root, baseDir, partsDir, backupDir };
}

function writeJson(dir, file, data, eol = "\n") {
  const raw = JSON.stringify(data, null, 2) + "\n";
  writeFileSync(join(dir, file), eol === "\r\n" ? raw.replace(/\n/g, "\r\n") : raw, "utf8");
}

function readJson(dir, file) {
  return JSON.parse(readFileSync(join(dir, file), "utf8"));
}

function makeBaseFixtures() {
  return {
    math: {
      subject: "math",
      books: [
        { id: "math-sgk1", title: "Toán 10 Tập 1", kind: "sgk", url: "https://example.org/math-sgk1" },
        { id: "math-sbt1", title: "SBT Toán 10 Tập 1", kind: "sbt", url: "https://example.org/math-sbt1" },
        { id: "math-cd", title: "Chuyên đề Toán 10", kind: "chuyende", url: "https://example.org/math-cd" },
      ],
      units: [
        { id: "math-sgk1-u1", title: "Mệnh đề", bookId: "math-sgk1", locator: "Chương I", skills: ["Phủ định mệnh đề"] },
        { id: "math-sbt1-u1", title: "Bài tập Chương I", bookId: "math-sbt1", locator: "Chương I", skills: [] },
        { id: "math-cd-u1", title: "Hệ phương trình", bookId: "math-cd", locator: "Chuyên đề 1", skills: [] },
      ],
      lessons: [
        {
          id: "math-sgk1-l1",
          unitId: "math-sgk1-u1",
          title: "Bài 1",
          summary: "Tóm tắt cũ",
          example: "Ví dụ cũ",
          sources: [{ bookId: "math-sgk1", locator: "Bài 1" }],
          status: "checked",
          questions: [
            { prompt: "1+1=?", choices: ["1", "2", "3", "4"], answer: 1, explanation: "Bằng 2" },
          ],
        },
      ],
      gaps: ["Math base gap."],
    },
    physics: {
      subject: "physics",
      books: [
        { id: "physics-sgk", title: "Vật lí 10", kind: "sgk", url: "https://example.org/phy-sgk" },
        { id: "physics-sbt", title: "SBT Vật lí 10", kind: "sbt", url: "https://example.org/phy-sbt" },
        { id: "physics-cd", title: "Chuyên đề Vật lí 10", kind: "chuyende", url: "https://example.org/phy-cd" },
      ],
      units: [
        { id: "physics-sgk-u1", title: "Mở đầu", bookId: "physics-sgk", locator: "Chương I", skills: ["Sai số"] },
        { id: "physics-sbt-u1", title: "BT Mở đầu", bookId: "physics-sbt", locator: "Chương I", skills: [] },
        { id: "physics-cd-u1", title: "Nghề nghiệp", bookId: "physics-cd", locator: "Chuyên đề 1", skills: [] },
      ],
      lessons: [
        {
          id: "physics-sgk-b1",
          unitId: "physics-sgk-u1",
          title: "Bài 1 (đã sửa)",
          summary: "Tóm tắt đã rà soát",
          example: "Ví dụ đã sửa sai số 4/3 g",
          sources: [{ bookId: "physics-sgk", locator: "Bài 1" }],
          status: "checked",
          questions: [
            {
              prompt: "Đơn vị lực trong SI là gì?",
              choices: ["J", "N", "W", "Pa"],
              answer: 1,
              explanation: "Đơn vị lực là niutơn (N).",
            },
          ],
        },
      ],
      gaps: ["Physics base gap."],
    },
    english: {
      subject: "english",
      books: [
        { id: "english-sgk-10", title: "Tiếng Anh 10 Global Success", kind: "sgk", url: "https://example.org/eng-sgk" },
        { id: "english-sbt-10", title: "SBT Tiếng Anh 10", kind: "sbt", url: "https://example.org/eng-sbt" },
      ],
      units: [
        { id: "english-sgk-u01", title: "Unit 1", bookId: "english-sgk-10", locator: "Unit 1", skills: ["Present simple"] },
        { id: "english-sbt-u01", title: "Unit 1 WB", bookId: "english-sbt-10", locator: "Unit 1", skills: [] },
      ],
      lessons: [
        {
          id: "english-sgk-u01-l1",
          unitId: "english-sgk-u01",
          title: "Family Life",
          summary: "Checked summary",
          example: "Checked example",
          sources: [{ bookId: "english-sgk-10", locator: "Unit 1" }],
          status: "checked",
          questions: [
            { prompt: "She ___ dinner every day.", choices: ["cook", "cooks", "cooking", "cooked"], answer: 1, explanation: "Present simple." },
          ],
        },
      ],
      gaps: ["English base gap."],
    },
  };
}

function makeFullPartsFixtures(base) {
  return {
    "math-sgk.json": {
      subject: "math",
      books: [{ ...base.math.books[0] }],
      units: [
        { ...base.math.units[0], skills: ["Phủ định mệnh đề", "Mệnh đề kéo theo"] },
      ],
      lessons: [
        // Re-emitting existing checked lesson as draft must stay unchanged & checked.
        { ...base.math.lessons[0], status: "draft" },
        {
          id: "math-sgk1-l2",
          unitId: "math-sgk1-u1",
          title: "Bài 2",
          summary: "Tập hợp",
          example: "A = {1, 2}",
          sources: [{ bookId: "math-sgk1", locator: "Bài 2" }],
          status: "checked", // must be forced to draft
          questions: [
            { prompt: "Số phần tử của {1,2,3}?", choices: ["2", "3", "4", "1"], answer: 1, explanation: "Có 3 phần tử." },
          ],
        },
      ],
      gaps: ["Math base gap.", "Math SGK new gap."],
    },
    "math-sbt.json": {
      subject: "math",
      books: [{ ...base.math.books[1] }],
      units: [],
      lessons: [
        {
          id: "math-sbt1-l1",
          unitId: "math-sbt1-u1",
          title: "Ôn tập mệnh đề",
          summary: "Bài tập SBT",
          example: "Ví dụ SBT",
          sources: [{ bookId: "math-sbt1", locator: "Bài 1.1" }],
          status: "draft",
          questions: [
            { prompt: "2+3=?", choices: ["4", "5", "6", "7"], answer: 1, explanation: "Bằng 5." },
          ],
        },
      ],
      gaps: [],
    },
    "math-cd.json": {
      subject: "math",
      books: [{ ...base.math.books[2] }],
      units: [],
      lessons: [],
      gaps: ["Math CD still empty."],
    },
    "physics-sgk.json": {
      subject: "physics",
      books: [{ ...base.physics.books[0] }],
      units: [],
      lessons: [
        {
          id: "physics-sgk-b1",
          unitId: "physics-sgk-u1",
          title: "Incoming title (must NOT overwrite)",
          summary: "Incoming summary (must NOT overwrite)",
          example: "Incoming example (must NOT overwrite)",
          sources: [{ bookId: "physics-sgk", locator: "Bài 1 mới" }],
          status: "checked",
          questions: [
            // Duplicate of base question with reordered choices & extra spaces/case
            {
              prompt: "  đơn vị lực trong SI là gì?  ",
              choices: ["pa", "W", "n ", "J"],
              answer: 2,
              explanation: "Duplicate should be skipped.",
            },
            // Truly new question to append
            {
              prompt: "Đơn vị công trong SI là gì?",
              choices: ["N", "J", "W", "m/s"],
              answer: 1,
              explanation: "Đơn vị công là jun (J).",
            },
          ],
        },
      ],
      gaps: ["Physics SGK new gap."],
    },
    "physics-sbt.json": {
      subject: "physics",
      books: [{ ...base.physics.books[1] }],
      units: [],
      lessons: [
        {
          id: "physics-sbt-c1",
          unitId: "physics-sbt-u1",
          title: "BT Chương 1",
          summary: "Ôn tập mở đầu",
          example: "Đo chiều dài",
          sources: [{ bookId: "physics-sbt", locator: "Chương I" }],
          status: "draft",
          questions: [
            { prompt: "Đại lượng nào là vectơ?", choices: ["Khối lượng", "Vận tốc", "Nhiệt độ", "Thời gian"], answer: 1, explanation: "Vận tốc có hướng." },
          ],
        },
      ],
      gaps: [],
    },
    "physics-cd.json": {
      subject: "physics",
      books: [{ ...base.physics.books[2] }],
      units: [],
      lessons: [],
      gaps: [],
    },
    "english-sgk1.json": {
      subject: "english",
      books: [{ ...base.english.books[0] }],
      units: [],
      lessons: [
        {
          id: "english-sgk-u01-l2",
          unitId: "english-sgk-u01",
          title: "Grammar: Present Continuous",
          summary: "am/is/are + V-ing",
          example: "She is reading now.",
          sources: [{ bookId: "english-sgk-10", locator: "Unit 1 · Language" }],
          status: "draft",
          questions: [
            { prompt: "Look! They ___ football.", choices: ["play", "plays", "are playing", "played"], answer: 2, explanation: "Happening now." },
          ],
        },
      ],
      gaps: [],
    },
    "english-sgk2.json": {
      subject: "english",
      books: [{ ...base.english.books[0] }],
      units: [
        { id: "english-sgk-u06", title: "Unit 6", bookId: "english-sgk-10", locator: "Unit 6", skills: ["Passive voice"] },
      ],
      lessons: [
        {
          id: "english-sgk-u06-l1",
          unitId: "english-sgk-u06",
          title: "Gender Equality",
          summary: "Modal passive",
          example: "Equal rights should be protected.",
          sources: [{ bookId: "english-sgk-10", locator: "Unit 6" }],
          status: "draft",
          questions: [
            { prompt: "Girls must ___ equal opportunities.", choices: ["give", "be given", "giving", "gave"], answer: 1, explanation: "Passive voice." },
          ],
        },
      ],
      gaps: ["English SGK2 new gap."],
    },
    "english-sbt.json": {
      subject: "english",
      books: [{ ...base.english.books[1] }],
      units: [],
      lessons: [
        {
          id: "english-sbt-u01-l1",
          unitId: "english-sbt-u01",
          title: "Unit 1 Workbook",
          summary: "Practice chores",
          example: "do the laundry",
          sources: [{ bookId: "english-sbt-10", locator: "Unit 1" }],
          status: "draft",
          questions: [
            { prompt: "I help ___ the washing-up.", choices: ["make", "do", "take", "put"], answer: 1, explanation: "Collocation: do the washing-up." },
          ],
        },
      ],
      gaps: [],
    },
  };
}

function seedBase(baseDir, base) {
  // math uses CRLF to test line-ending preservation.
  writeJson(baseDir, "math.json", base.math, "\r\n");
  writeJson(baseDir, "physics.json", base.physics, "\n");
  writeJson(baseDir, "english.json", base.english, "\n");
}

function seedParts(partsDir, parts) {
  for (const [file, data] of Object.entries(parts)) {
    writeJson(partsDir, file, data);
  }
}

test("dry-run default merges all 9 parts in memory without modifying base files", (t) => {
  const { baseDir, partsDir } = makeWorkspace(t);
  const base = makeBaseFixtures();
  seedBase(baseDir, base);
  seedParts(partsDir, makeFullPartsFixtures(base));

  const mathBefore = readFileSync(join(baseDir, "math.json"), "utf8");
  const phyBefore = readFileSync(join(baseDir, "physics.json"), "utf8");
  const engBefore = readFileSync(join(baseDir, "english.json"), "utf8");

  const report = runMerge({ baseDir, partsDir });
  assert.equal(report.mode, "dry-run");
  assert.equal(report.blocked, false);
  assert.equal(report.summary.errors, 0);
  assert.deepEqual(report.appliedFiles, []);

  // Verify base files are byte-for-byte untouched.
  assert.equal(readFileSync(join(baseDir, "math.json"), "utf8"), mathBefore);
  assert.equal(readFileSync(join(baseDir, "physics.json"), "utf8"), phyBefore);
  assert.equal(readFileSync(join(baseDir, "english.json"), "utf8"), engBefore);

  // Verify per-book totals & gaps.
  const mathReport = report.subjectsReport.find((r) => r.subject === "math");
  assert.equal(mathReport.stats.newLessons, 2);
  assert.equal(mathReport.stats.unchangedLessons, 1);
  assert.equal(mathReport.stats.forcedDraftLessons, 1);
  assert.equal(mathReport.stats.skillsAppended, 1);
  assert.equal(mathReport.stats.newGaps, 2);
  const mathCdBook = mathReport.booksAfter.find((b) => b.id === "math-cd");
  assert.equal(mathCdBook.emptyUnits.length, 1);

  const phyReport = report.subjectsReport.find((r) => r.subject === "physics");
  assert.equal(phyReport.stats.appendedQuestions, 1);
  assert.equal(phyReport.stats.skippedDuplicateQuestions, 1);
  assert.equal(phyReport.stats.demotedToDraftLessons, 1);
  assert.ok(report.diagnostics.some((d) => d.code === "physics_base_preserved"));
  assert.ok(report.diagnostics.some((d) => d.code === "status_demoted_to_draft"));
  assert.ok(report.diagnostics.some((d) => d.code === "duplicate_question_skipped"));
  assert.ok(report.diagnostics.some((d) => d.code === "forced_draft"));

  const text = formatReport(report);
  assert.match(text, /Dry-run only/);
  assert.match(text, /math-sgk1/);
  assert.match(text, /physics-sgk/);
  assert.match(text, /english-sgk-10/);
  assert.match(text, /Math CD still empty/);
});

test("explicit --apply writes validated outputs, preserves backups and EOL, and is idempotent", (t) => {
  const { baseDir, partsDir, backupDir } = makeWorkspace(t);
  const base = makeBaseFixtures();
  seedBase(baseDir, base);
  seedParts(partsDir, makeFullPartsFixtures(base));

  const origMathRaw = readFileSync(join(baseDir, "math.json"), "utf8");
  const report = runMerge({ baseDir, partsDir, apply: true, backupDir });
  assert.equal(report.mode, "apply");
  assert.equal(report.blocked, false);
  assert.equal(report.appliedFiles.length, 3);

  // Backups preserved original content.
  assert.equal(readFileSync(join(backupDir, "math.json"), "utf8"), origMathRaw);
  assert.ok(existsSync(join(backupDir, "physics.json")));
  assert.ok(existsSync(join(backupDir, "english.json")));

  // Line endings preserved.
  const newMathRaw = readFileSync(join(baseDir, "math.json"), "utf8");
  assert.ok(newMathRaw.includes("\r\n"));
  assert.ok(!newMathRaw.replace(/\r\n/g, "").includes("\n"));
  const newPhyRaw = readFileSync(join(baseDir, "physics.json"), "utf8");
  assert.ok(!newPhyRaw.includes("\r\n"));

  // Real src/curriculum.ts validate() accepts all merged files.
  const mathMerged = readJson(baseDir, "math.json");
  const phyMerged = readJson(baseDir, "physics.json");
  const engMerged = readJson(baseDir, "english.json");
  const mathChecked = validate(mathMerged, "math");
  const phyChecked = validate(phyMerged, "physics");
  const engChecked = validate(engMerged, "english");

  // New math lesson forced to draft; existing checked math lesson preserved!
  assert.deepEqual(
    mathChecked.lessons.map((l) => l.id),
    ["math-sgk1-l1"],
  );
  assert.equal(
    mathMerged.lessons.find((l) => l.id === "math-sgk1-l2").status,
    "draft",
  );
  assert.deepEqual(
    mathMerged.units.find((u) => u.id === "math-sgk1-u1").skills,
    ["Phủ định mệnh đề", "Mệnh đề kéo theo"],
  );

  // Existing physics lesson preserved prior material & corrections, appended only 1 new Q, demoted to draft.
  const phyB1 = phyMerged.lessons.find((l) => l.id === "physics-sgk-b1");
  assert.equal(phyB1.title, "Bài 1 (đã sửa)");
  assert.equal(phyB1.summary, "Tóm tắt đã rà soát");
  assert.equal(phyB1.example, "Ví dụ đã sửa sai số 4/3 g");
  assert.equal(phyB1.questions.length, 2);
  assert.equal(phyB1.status, "draft");
  assert.equal(phyChecked.lessons.length, 0);

  // English existing checked lesson stayed checked; two SGK fragments merged into shared book.
  assert.deepEqual(
    engChecked.lessons.map((l) => l.id),
    ["english-sgk-u01-l1"],
  );
  assert.equal(engMerged.lessons.length, 4);

  // Re-applying immediately makes no further writes.
  const second = runMerge({ baseDir, partsDir, apply: true });
  assert.equal(second.blocked, false);
  assert.equal(second.appliedFiles.length, 0);
  assert.equal(second.subjectsReport.every((s) => !s.changed), true);
});

test("detects missing parts, blocks apply unless --allow-partial, and warns on unexpected files", (t) => {
  const { baseDir, partsDir } = makeWorkspace(t);
  const base = makeBaseFixtures();
  seedBase(baseDir, base);
  const parts = makeFullPartsFixtures(base);
  delete parts["math-cd.json"];
  seedParts(partsDir, parts);
  writeJson(partsDir, "extra-random.json", { hello: "world" });

  const blocked = runMerge({ baseDir, partsDir, apply: true });
  assert.equal(blocked.mode, "apply-blocked");
  assert.equal(blocked.blocked, true);
  assert.equal(blocked.appliedFiles.length, 0);
  assert.ok(blocked.diagnostics.some((d) => d.code === "missing_part" && d.severity === "error"));
  assert.ok(blocked.diagnostics.some((d) => d.code === "unexpected_part" && d.severity === "warning"));
  assert.deepEqual(blocked.unexpectedParts, ["extra-random.json"]);

  const partial = runMerge({ baseDir, partsDir, allowPartial: true });
  assert.equal(partial.blocked, false);
  assert.ok(partial.diagnostics.some((d) => d.code === "missing_part" && d.severity === "warning"));
});

test("detects book, unit, non-physics lesson, physics unitId, and cross-fragment lesson conflicts", (t) => {
  const { baseDir, partsDir } = makeWorkspace(t);
  const base = makeBaseFixtures();
  seedBase(baseDir, base);
  const parts = makeFullPartsFixtures(base);

  // Book conflict
  parts["math-sgk.json"].books[0].url = "https://other.example/changed";
  // Unit conflict
  parts["math-sgk.json"].units[0].title = "Tên chương bị đổi";
  // Non-physics lesson conflict
  parts["math-sgk.json"].lessons[0].summary = "Ghi đè bài cũ";
  // Physics unitId conflict
  parts["physics-sgk.json"].lessons[0].unitId = "physics-sbt-u1";
  // Duplicate new lesson ID across english-sgk1 and english-sgk2
  parts["english-sgk2.json"].lessons.push({
    ...structuredClone(parts["english-sgk1.json"].lessons[0]),
    title: "Conflicting duplicate",
  });
  seedParts(partsDir, parts);

  const report = runMerge({ baseDir, partsDir, apply: true });
  assert.equal(report.blocked, true);
  assert.equal(report.appliedFiles.length, 0);

  const codes = new Set(report.diagnostics.filter((d) => d.severity === "error").map((d) => d.code));
  assert.ok(codes.has("book_conflict"));
  assert.ok(codes.has("unit_conflict"));
  assert.ok(codes.has("lesson_conflict"));
});

test("detects bad source refs, bad URLs, subject mismatch, bad answers, repeated distractors, and duplicate questions", (t) => {
  const { baseDir, partsDir } = makeWorkspace(t);
  const base = makeBaseFixtures();
  seedBase(baseDir, base);
  const parts = makeFullPartsFixtures(base);

  parts["math-sbt.json"].subject = "physics"; // subject mismatch
  parts["math-cd.json"].books.push({
    id: "bad-book",
    title: "Bad URL Book",
    kind: "chuyende",
    url: "javascript:alert(1)",
  });
  parts["math-sgk.json"].lessons[1].sources = [{ bookId: "nonexistent", locator: "p.1" }];
  parts["math-sgk.json"].lessons[1].questions.push(
    { prompt: "Bad answer?", choices: ["A", "B"], answer: 2, explanation: "OOB" },
    { prompt: "Repeated distractor?", choices: ["Same", " same  ", "Other"], answer: 0, explanation: "Dup" },
  );
  // Duplicate question inside same fragment lesson
  parts["english-sbt.json"].lessons[0].questions.push(
    structuredClone(parts["english-sbt.json"].lessons[0].questions[0]),
  );
  // Cross-lesson duplicate question (matches english-sgk-u01-l1)
  parts["english-sgk1.json"].lessons[0].questions.push(
    structuredClone(base.english.lessons[0].questions[0]),
  );
  // Same prompt different choices in same lesson
  parts["english-sgk2.json"].lessons[0].questions.push({
    prompt: parts["english-sgk2.json"].lessons[0].questions[0].prompt,
    choices: ["offer", "be offered", "offering", "offered"],
    answer: 1,
    explanation: "Different choices.",
  });
  // Invalid JSON syntax file
  seedParts(partsDir, parts);
  writeFileSync(join(partsDir, "physics-cd.json"), "{ invalid json", "utf8");

  const report = runMerge({ baseDir, partsDir, apply: true });
  assert.equal(report.blocked, true);
  assert.equal(report.appliedFiles.length, 0);

  const has = (code, severity) =>
    report.diagnostics.some((d) => d.code === code && (!severity || d.severity === severity));
  assert.ok(has("subject_mismatch", "error"));
  assert.ok(has("bad_url", "error"));
  assert.ok(has("bad_source_ref", "error"));
  assert.ok(has("bad_answer", "error"));
  assert.ok(has("repeated_distractor", "error"));
  assert.ok(has("duplicate_question_in_lesson", "error"));
  assert.ok(has("invalid_json", "error"));
  assert.ok(has("similar_prompt_in_lesson", "warning"));

  // Also test cross-lesson duplicate warning when parts are otherwise valid.
  const ws2 = makeWorkspace(t);
  seedBase(ws2.baseDir, base);
  const validParts = makeFullPartsFixtures(base);
  validParts["english-sgk1.json"].lessons[0].questions.push(
    structuredClone(base.english.lessons[0].questions[0]),
  );
  seedParts(ws2.partsDir, validParts);
  const report2 = runMerge({ baseDir: ws2.baseDir, partsDir: ws2.partsDir, strict: true });
  assert.ok(report2.diagnostics.some((d) => d.code === "duplicate_question_across_lessons" && d.severity === "warning"));
  assert.equal(report2.blocked, true); // --strict blocks on warnings
});

test("handles invalid base schema gracefully and strips UTF-8 BOM with info diagnostic", (t) => {
  const { baseDir, partsDir } = makeWorkspace(t);
  const base = makeBaseFixtures();
  writeFileSync(
    join(baseDir, "math.json"),
    "\uFEFF" + JSON.stringify({ subject: "math", gaps: [], books: "not-an-array", units: [], lessons: [] }),
    "utf8",
  );
  writeJson(baseDir, "physics.json", base.physics);
  writeJson(baseDir, "english.json", base.english);
  seedParts(partsDir, makeFullPartsFixtures(base));

  const report = runMerge({ baseDir, partsDir, apply: true });
  assert.equal(report.blocked, true);
  assert.equal(report.appliedFiles.length, 0);
  assert.ok(report.diagnostics.some((d) => d.code === "bom_stripped" && d.severity === "info"));
  assert.ok(report.diagnostics.some((d) => d.code === "invalid_schema" && d.origin === "base"));
});

test("CLI exit codes, --json, --report, --strict, and blocked --apply behavior", (t) => {
  const { root, baseDir, partsDir } = makeWorkspace(t);
  const base = makeBaseFixtures();
  seedBase(baseDir, base);
  seedParts(partsDir, makeFullPartsFixtures(base));

  const helpRes = spawnSync(process.execPath, [CLI_PATH, "--help"], { encoding: "utf8" });
  assert.equal(helpRes.status, 0);
  assert.match(helpRes.stdout, /--apply/);

  const badArgRes = spawnSync(process.execPath, [CLI_PATH, "--bogus"], { encoding: "utf8" });
  assert.equal(badArgRes.status, 2);

  const reportPath = join(root, "reports", "out.json");
  const dryRes = spawnSync(
    process.execPath,
    [CLI_PATH, "--base-dir", baseDir, "--parts-dir", partsDir, "--json", "--report", reportPath],
    { encoding: "utf8" },
  );
  assert.equal(dryRes.status, 0);
  const parsed = JSON.parse(dryRes.stdout);
  assert.equal(parsed.mode, "dry-run");
  assert.equal(parsed.blocked, false);
  assert.ok(existsSync(reportPath));

  // With --strict, warnings (like forced_draft / physics_base_preserved) return exit 1.
  const strictRes = spawnSync(
    process.execPath,
    [CLI_PATH, "--base-dir", baseDir, "--parts-dir", partsDir, "--strict"],
    { encoding: "utf8" },
  );
  assert.equal(strictRes.status, 1);

  // Blocked --apply returns exit 1 and leaves base untouched.
  const before = readFileSync(join(baseDir, "math.json"), "utf8");
  rmSync(join(partsDir, "math-cd.json"));
  const blockedRes = spawnSync(
    process.execPath,
    [CLI_PATH, "--base-dir", baseDir, "--parts-dir", partsDir, "--apply"],
    { encoding: "utf8" },
  );
  assert.equal(blockedRes.status, 1);
  assert.equal(readFileSync(join(baseDir, "math.json"), "utf8"), before);

  // Sanity check EXPECTED_PARTS manifest length and questionFingerprint normalization.
  assert.equal(EXPECTED_PARTS.length, 9);
  assert.equal(
    questionFingerprint({ prompt: "Q?", choices: ["A", "b "] }),
    questionFingerprint({ prompt: " q? ", choices: ["B", "a"] }),
  );
});
