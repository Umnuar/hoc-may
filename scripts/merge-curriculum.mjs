#!/usr/bin/env node
// Offline merge, validation, conflict-detection, and coverage tool for Học Mây.
// Default mode is dry-run: writes nothing unless --apply is explicitly passed.

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const SUBJECTS = ["math", "physics", "english"];
export const BOOK_KINDS = ["sgk", "sbt", "chuyende"];
export const LESSON_STATUSES = ["draft", "checked"];

export const EXPECTED_PARTS = [
  { file: "math-sgk.json", subject: "math", bookKinds: ["sgk"] },
  { file: "math-sbt.json", subject: "math", bookKinds: ["sbt"] },
  { file: "math-cd.json", subject: "math", bookKinds: ["chuyende"] },
  { file: "physics-sgk.json", subject: "physics", bookKinds: ["sgk"] },
  { file: "physics-sbt.json", subject: "physics", bookKinds: ["sbt"] },
  { file: "physics-cd.json", subject: "physics", bookKinds: ["chuyende"] },
  { file: "english-sgk1.json", subject: "english", bookKinds: ["sgk"] },
  { file: "english-sgk2.json", subject: "english", bookKinds: ["sgk"] },
  { file: "english-sbt.json", subject: "english", bookKinds: ["sbt"] },
];

const isNonEmptyString = (v) => typeof v === "string" && v.trim().length > 0;
const isPlainObject = (v) =>
  v !== null && typeof v === "object" && !Array.isArray(v);
const isValidHttpUrl = (v) => {
  if (!isNonEmptyString(v) || !URL.canParse(v)) return false;
  return ["https:", "http:"].includes(new URL(v).protocol);
};

export function normalizeText(value) {
  return String(value).normalize("NFC").trim().toLowerCase().replace(/\s+/g, " ");
}

export function normalizePrompt(value) {
  return normalizeText(value);
}

export function questionFingerprint(question) {
  const prompt = normalizePrompt(question.prompt);
  const choices = Array.isArray(question.choices)
    ? question.choices.map(normalizeText).sort()
    : [];
  return JSON.stringify([prompt, choices]);
}

function normalizeSourcesForCompare(sources) {
  if (!Array.isArray(sources)) return [];
  return sources
    .map((s) => ({
      bookId: typeof s?.bookId === "string" ? s.bookId.trim() : "",
      locator: typeof s?.locator === "string" ? s.locator.trim() : "",
    }))
    .sort((a, b) =>
      a.bookId === b.bookId
        ? a.locator.localeCompare(b.locator)
        : a.bookId.localeCompare(b.bookId),
    );
}

function normalizeQuestionsForCompare(questions) {
  if (!Array.isArray(questions)) return [];
  return questions.map((q) => ({
    prompt: typeof q?.prompt === "string" ? q.prompt.trim() : "",
    choices: Array.isArray(q?.choices)
      ? q.choices.map((c) => (typeof c === "string" ? c.trim() : ""))
      : [],
    answer: q?.answer,
    explanation: typeof q?.explanation === "string" ? q.explanation.trim() : "",
  }));
}

function lessonsEqualIgnoringStatus(a, b) {
  return (
    a.unitId === b.unitId &&
    a.title.trim() === b.title.trim() &&
    a.summary.trim() === b.summary.trim() &&
    a.example.trim() === b.example.trim() &&
    JSON.stringify(normalizeSourcesForCompare(a.sources)) ===
      JSON.stringify(normalizeSourcesForCompare(b.sources)) &&
    JSON.stringify(normalizeQuestionsForCompare(a.questions)) ===
      JSON.stringify(normalizeQuestionsForCompare(b.questions))
  );
}

function detectEol(raw) {
  const crlf = (raw.match(/\r\n/g) || []).length;
  const lf = (raw.match(/(?<!\r)\n/g) || []).length;
  return crlf > lf ? "\r\n" : "\n";
}

function readJsonFile(filePath, origin, subject, diagnostics) {
  let raw;
  try {
    raw = readFileSync(filePath, "utf8");
  } catch (err) {
    diagnostics.push({
      severity: "error",
      code: "read_error",
      origin,
      subject,
      file: filePath,
      location: filePath,
      message: `Cannot read file: ${err.message}`,
    });
    return null;
  }
  const hasBom = raw.charCodeAt(0) === 0xfeff;
  if (hasBom) {
    diagnostics.push({
      severity: "info",
      code: "bom_stripped",
      origin,
      subject,
      file: filePath,
      location: filePath,
      message: "UTF-8 BOM detected and stripped on read.",
    });
    raw = raw.slice(1);
  }
  const eol = detectEol(raw);
  try {
    return { data: JSON.parse(raw), eol, raw };
  } catch (err) {
    diagnostics.push({
      severity: "error",
      code: "invalid_json",
      origin,
      subject,
      file: filePath,
      location: filePath,
      message: `Invalid JSON: ${err.message}`,
    });
    return null;
  }
}

function pushDiag(diagnostics, severity, code, meta, message) {
  diagnostics.push({
    severity,
    code,
    origin: meta.origin,
    subject: meta.subject,
    file: meta.file,
    location: meta.location ?? meta.file,
    message,
  });
}

function validateDocument({
  doc,
  file,
  origin,
  expectedSubject,
  knownBooks,
  knownUnits,
  diagnostics,
  expectedBookKinds = null,
}) {
  const meta = { origin, subject: expectedSubject, file };
  const add = (severity, code, location, message) =>
    pushDiag(diagnostics, severity, code, { ...meta, location }, message);

  if (!isPlainObject(doc)) {
    add("error", "invalid_schema", file, "Top-level value must be a JSON object.");
    return false;
  }

  let ok = true;
  if (!SUBJECTS.includes(doc.subject) || doc.subject !== expectedSubject) {
    add(
      "error",
      "subject_mismatch",
      `${file}#subject`,
      `Expected subject "${expectedSubject}", got ${JSON.stringify(doc.subject)}.`,
    );
    ok = false;
  }

  if (!Array.isArray(doc.gaps) || !doc.gaps.every(isNonEmptyString)) {
    add(
      "error",
      "invalid_schema",
      `${file}#gaps`,
      "Field 'gaps' must be an array of non-empty strings.",
    );
    ok = false;
  }

  const localBookIds = new Set();
  const localBooks = new Map();
  if (!Array.isArray(doc.books)) {
    add("error", "invalid_schema", `${file}#books`, "Field 'books' must be an array.");
    ok = false;
  } else {
    for (const [i, b] of doc.books.entries()) {
      const loc = `${file}#books[${i}]`;
      if (!isPlainObject(b)) {
        add("error", "invalid_schema", loc, "Book entry must be an object.");
        ok = false;
        continue;
      }
      if (!isNonEmptyString(b.id) || b.id !== b.id.trim()) {
        add("error", "invalid_schema", loc, `Invalid book id: ${JSON.stringify(b.id)}.`);
        ok = false;
        continue;
      }
      if (localBookIds.has(b.id)) {
        add("error", "duplicate_id", `${file}#books/${b.id}`, `Duplicate book id "${b.id}".`);
        ok = false;
        continue;
      }
      localBookIds.add(b.id);
      localBooks.set(b.id, b);
      if (!isNonEmptyString(b.title)) {
        add("error", "invalid_schema", `${file}#books/${b.id}`, `Book "${b.id}" needs a non-empty title.`);
        ok = false;
      }
      if (!BOOK_KINDS.includes(b.kind)) {
        add(
          "error",
          "bad_book_kind",
          `${file}#books/${b.id}`,
          `Book "${b.id}" has invalid kind ${JSON.stringify(b.kind)} (expected sgk|sbt|chuyende).`,
        );
        ok = false;
      }
      if (!isValidHttpUrl(b.url)) {
        add(
          "error",
          "bad_url",
          `${file}#books/${b.id}`,
          `Book "${b.id}" has invalid http(s) URL: ${JSON.stringify(b.url)}.`,
        );
        ok = false;
      }
    }
  }

  const resolvedBooks = new Map([...knownBooks.entries(), ...localBooks.entries()]);

  const localUnitIds = new Set();
  const localUnits = new Map();
  if (!Array.isArray(doc.units)) {
    add("error", "invalid_schema", `${file}#units`, "Field 'units' must be an array.");
    ok = false;
  } else {
    for (const [i, u] of doc.units.entries()) {
      const loc = `${file}#units[${i}]`;
      if (!isPlainObject(u)) {
        add("error", "invalid_schema", loc, "Unit entry must be an object.");
        ok = false;
        continue;
      }
      if (!isNonEmptyString(u.id) || u.id !== u.id.trim()) {
        add("error", "invalid_schema", loc, `Invalid unit id: ${JSON.stringify(u.id)}.`);
        ok = false;
        continue;
      }
      if (localUnitIds.has(u.id)) {
        add("error", "duplicate_id", `${file}#units/${u.id}`, `Duplicate unit id "${u.id}".`);
        ok = false;
        continue;
      }
      localUnitIds.add(u.id);
      localUnits.set(u.id, u);
      if (!isNonEmptyString(u.title)) {
        add("error", "invalid_schema", `${file}#units/${u.id}`, `Unit "${u.id}" needs a non-empty title.`);
        ok = false;
      }
      if (!isNonEmptyString(u.bookId) || !resolvedBooks.has(u.bookId)) {
        add(
          "error",
          "bad_source_ref",
          `${file}#units/${u.id}`,
          `Unit "${u.id}" references unknown bookId ${JSON.stringify(u.bookId)}.`,
        );
        ok = false;
      } else if (expectedBookKinds) {
        const book = resolvedBooks.get(u.bookId);
        if (book && BOOK_KINDS.includes(book.kind) && !expectedBookKinds.includes(book.kind)) {
          add(
            "warning",
            "book_kind_mismatch",
            `${file}#units/${u.id}`,
            `Unit "${u.id}" uses book "${u.bookId}" of kind "${book.kind}", expected ${expectedBookKinds.join("|")}.`,
          );
        }
      }
      if (!isNonEmptyString(u.locator)) {
        add(
          "error",
          "bad_source_ref",
          `${file}#units/${u.id}`,
          `Unit "${u.id}" needs a non-empty locator.`,
        );
        ok = false;
      }
      if (!Array.isArray(u.skills) || !u.skills.every(isNonEmptyString)) {
        add(
          "error",
          "invalid_schema",
          `${file}#units/${u.id}`,
          `Unit "${u.id}" skills must be an array of non-empty strings.`,
        );
        ok = false;
      }
    }
  }

  const resolvedUnits = new Map([...knownUnits.entries(), ...localUnits.entries()]);

  const localLessonIds = new Set();
  if (!Array.isArray(doc.lessons)) {
    add("error", "invalid_schema", `${file}#lessons`, "Field 'lessons' must be an array.");
    ok = false;
  } else {
    for (const [i, l] of doc.lessons.entries()) {
      const loc = `${file}#lessons[${i}]`;
      if (!isPlainObject(l)) {
        add("error", "invalid_schema", loc, "Lesson entry must be an object.");
        ok = false;
        continue;
      }
      if (!isNonEmptyString(l.id) || l.id !== l.id.trim()) {
        add("error", "invalid_schema", loc, `Invalid lesson id: ${JSON.stringify(l.id)}.`);
        ok = false;
        continue;
      }
      if (localLessonIds.has(l.id)) {
        add("error", "duplicate_id", `${file}#lessons/${l.id}`, `Duplicate lesson id "${l.id}".`);
        ok = false;
        continue;
      }
      localLessonIds.add(l.id);

      const lessonLoc = `${file}#lessons/${l.id}`;
      if (!isNonEmptyString(l.title)) {
        add("error", "invalid_schema", lessonLoc, `Lesson "${l.id}" needs a non-empty title.`);
        ok = false;
      }
      if (!isNonEmptyString(l.summary)) {
        add("error", "invalid_schema", lessonLoc, `Lesson "${l.id}" needs a non-empty summary.`);
        ok = false;
      }
      if (!isNonEmptyString(l.example)) {
        add("error", "invalid_schema", lessonLoc, `Lesson "${l.id}" needs a non-empty example.`);
        ok = false;
      }
      if (!LESSON_STATUSES.includes(l.status)) {
        add(
          "error",
          "invalid_schema",
          lessonLoc,
          `Lesson "${l.id}" has invalid status ${JSON.stringify(l.status)} (expected draft|checked).`,
        );
        ok = false;
      }
      const unit = isNonEmptyString(l.unitId) ? resolvedUnits.get(l.unitId) : null;
      if (!unit) {
        add(
          "error",
          "bad_source_ref",
          lessonLoc,
          `Lesson "${l.id}" references unknown unitId ${JSON.stringify(l.unitId)}.`,
        );
        ok = false;
      }
      if (!Array.isArray(l.sources) || l.sources.length === 0) {
        add(
          "error",
          "bad_source_ref",
          `${lessonLoc}.sources`,
          `Lesson "${l.id}" must have a non-empty sources array.`,
        );
        ok = false;
      } else {
        let coversUnitBook = false;
        for (const [si, s] of l.sources.entries()) {
          const sLoc = `${lessonLoc}.sources[${si}]`;
          if (!isPlainObject(s) || !isNonEmptyString(s.bookId) || !resolvedBooks.has(s.bookId)) {
            add(
              "error",
              "bad_source_ref",
              sLoc,
              `Lesson "${l.id}" source[${si}] references unknown bookId ${JSON.stringify(s?.bookId)}.`,
            );
            ok = false;
            continue;
          }
          if (!isNonEmptyString(s.locator)) {
            add(
              "error",
              "bad_source_ref",
              sLoc,
              `Lesson "${l.id}" source[${si}] needs a non-empty locator.`,
            );
            ok = false;
          }
          if (unit && s.bookId === unit.bookId) coversUnitBook = true;
        }
        if (unit && !coversUnitBook) {
          add(
            "warning",
            "source_unit_mismatch",
            `${lessonLoc}.sources`,
            `Lesson "${l.id}" sources do not reference its unit's bookId "${unit.bookId}".`,
          );
        }
      }

      if (!Array.isArray(l.questions) || l.questions.length === 0) {
        add(
          "error",
          "invalid_schema",
          `${lessonLoc}.questions`,
          `Lesson "${l.id}" must have at least one question.`,
        );
        ok = false;
      } else {
        const seenQuestionKeys = new Map();
        const seenPromptKeys = new Map();
        for (const [qi, q] of l.questions.entries()) {
          const qLoc = `${lessonLoc}.questions[${qi}]`;
          if (!isPlainObject(q)) {
            add("error", "invalid_schema", qLoc, `Question[${qi}] must be an object.`);
            ok = false;
            continue;
          }
          if (!isNonEmptyString(q.prompt)) {
            add("error", "invalid_schema", qLoc, `Question[${qi}] needs a non-empty prompt.`);
            ok = false;
          }
          if (!isNonEmptyString(q.explanation)) {
            add("error", "invalid_schema", qLoc, `Question[${qi}] needs a non-empty explanation.`);
            ok = false;
          }
          if (!Array.isArray(q.choices) || q.choices.length < 2 || !q.choices.every(isNonEmptyString)) {
            add(
              "error",
              "invalid_schema",
              qLoc,
              `Question[${qi}] choices must be an array of at least 2 non-empty strings.`,
            );
            ok = false;
          } else {
            const seenChoices = new Map();
            for (const [ci, choice] of q.choices.entries()) {
              const norm = normalizeText(choice);
              if (seenChoices.has(norm)) {
                add(
                  "error",
                  "repeated_distractor",
                  `${qLoc}.choices[${ci}]`,
                  `Repeated choice ${JSON.stringify(choice)} duplicates choices[${seenChoices.get(norm)}] in "${l.id}".`,
                );
                ok = false;
              } else {
                seenChoices.set(norm, ci);
              }
            }
          }
          const choiceCount = Array.isArray(q.choices) ? q.choices.length : 0;
          if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= choiceCount) {
            add(
              "error",
              "bad_answer",
              `${qLoc}.answer`,
              `Invalid answer index ${JSON.stringify(q.answer)} for ${choiceCount} choices in "${l.id}".`,
            );
            ok = false;
          }

          if (isNonEmptyString(q.prompt) && Array.isArray(q.choices)) {
            const fp = questionFingerprint(q);
            const pk = normalizePrompt(q.prompt);
            if (seenQuestionKeys.has(fp)) {
              add(
                "error",
                "duplicate_question_in_lesson",
                qLoc,
                `Duplicate question in "${l.id}" (matches questions[${seenQuestionKeys.get(fp)}]).`,
              );
              ok = false;
            } else {
              seenQuestionKeys.set(fp, qi);
              if (seenPromptKeys.has(pk)) {
                add(
                  "warning",
                  "similar_prompt_in_lesson",
                  qLoc,
                  `Same prompt as questions[${seenPromptKeys.get(pk)}] in "${l.id}" with different choices.`,
                );
              } else {
                seenPromptKeys.set(pk, qi);
              }
            }
          }
        }
      }
    }
  }

  return ok;
}

export function validateMergedCurriculum(c, subject) {
  const diagnostics = [];
  const ok = validateDocument({
    doc: c,
    file: `merged:${subject}.json`,
    origin: "merged",
    expectedSubject: subject,
    knownBooks: new Map(),
    knownUnits: new Map(),
    diagnostics,
  });
  const errors = diagnostics.filter((d) => d.severity === "error");
  return { ok: ok && errors.length === 0, errors };
}

function summarizeByBook(curriculum) {
  const unitToBook = new Map();
  const bookMap = new Map();
  for (const b of curriculum.books) {
    bookMap.set(b.id, {
      id: b.id,
      kind: b.kind,
      title: b.title,
      url: b.url,
      units: 0,
      lessons: 0,
      checked: 0,
      draft: 0,
      questions: 0,
      emptyUnits: [],
    });
  }
  const lessonCountByUnit = new Map();
  for (const u of curriculum.units) {
    unitToBook.set(u.id, u.bookId);
    lessonCountByUnit.set(u.id, 0);
    const entry = bookMap.get(u.bookId);
    if (entry) entry.units += 1;
  }
  for (const l of curriculum.lessons) {
    lessonCountByUnit.set(l.unitId, (lessonCountByUnit.get(l.unitId) || 0) + 1);
    const bookId = unitToBook.get(l.unitId);
    const entry = bookMap.get(bookId);
    if (!entry) continue;
    entry.lessons += 1;
    if (l.status === "checked") entry.checked += 1;
    else entry.draft += 1;
    entry.questions += l.questions.length;
  }
  for (const u of curriculum.units) {
    if ((lessonCountByUnit.get(u.id) || 0) === 0) {
      const entry = bookMap.get(u.bookId);
      if (entry) entry.emptyUnits.push({ id: u.id, title: u.title, locator: u.locator });
    }
  }
  return [...bookMap.values()];
}

function mergeSubject({ subject, baseDir, partsDir, allowPartial, diagnostics }) {
  const basePath = join(baseDir, `${subject}.json`);
  const partSpecs = EXPECTED_PARTS.filter((p) => p.subject === subject);
  const partStatuses = [];

  if (!existsSync(basePath)) {
    pushDiag(
      diagnostics,
      "error",
      "missing_base",
      { origin: "base", subject, file: basePath },
      `Missing base curriculum file: ${basePath}`,
    );
    return null;
  }

  const baseRead = readJsonFile(basePath, "base", subject, diagnostics);
  if (!baseRead) return null;
  const base = baseRead.data;

  const baseValid = validateDocument({
    doc: base,
    file: basePath,
    origin: "base",
    expectedSubject: subject,
    knownBooks: new Map(),
    knownUnits: new Map(),
    diagnostics,
  });

  if (!baseValid) {
    for (const spec of partSpecs) {
      const partPath = join(partsDir, spec.file);
      partStatuses.push({
        file: spec.file,
        subject,
        status: existsSync(partPath) ? "skipped-invalid-base" : "missing",
        path: partPath,
      });
    }
    return {
      subject,
      basePath,
      eol: baseRead.eol,
      changed: false,
      merged: null,
      outputText: "",
      stats: {
        newBooks: 0,
        newUnits: 0,
        newLessons: 0,
        appendedQuestions: 0,
        skippedDuplicateQuestions: 0,
        unchangedLessons: 0,
        conflicts: 0,
        forcedDraftLessons: 0,
        demotedToDraftLessons: 0,
        newGaps: 0,
        skillsAppended: 0,
      },
      beforeByBook: [],
      afterByBook: [],
      baseGapsCount: Array.isArray(base?.gaps) ? base.gaps.length : 0,
      mergedGaps: Array.isArray(base?.gaps) ? base.gaps : [],
      partStatuses,
      valid: false,
    };
  }

  // Collect all valid base books & units for resolving fragment references.
  const baseBooks = new Map();
  if (Array.isArray(base?.books)) {
    for (const b of base.books) {
      if (isPlainObject(b) && isNonEmptyString(b.id) && !baseBooks.has(b.id)) {
        baseBooks.set(b.id, b);
      }
    }
  }
  const baseUnits = new Map();
  if (Array.isArray(base?.units)) {
    for (const u of base.units) {
      if (isPlainObject(u) && isNonEmptyString(u.id) && !baseUnits.has(u.id)) {
        baseUnits.set(u.id, u);
      }
    }
  }

  // Load present fragments for this subject first so cross-fragment references can be validated cleanly.
  const loadedParts = [];
  const subjectBooks = new Map(baseBooks);
  const subjectUnits = new Map(baseUnits);

  for (const spec of partSpecs) {
    const partPath = join(partsDir, spec.file);
    if (!existsSync(partPath)) {
      partStatuses.push({ file: spec.file, subject, status: "missing", path: partPath });
      pushDiag(
        diagnostics,
        allowPartial ? "warning" : "error",
        "missing_part",
        { origin: "fragment", subject, file: partPath },
        `Missing expected fragment "${spec.file}" in ${partsDir}.`,
      );
      continue;
    }
    const read = readJsonFile(partPath, "fragment", subject, diagnostics);
    if (!read) {
      partStatuses.push({ file: spec.file, subject, status: "invalid", path: partPath });
      continue;
    }
    const doc = read.data;
    if (Array.isArray(doc?.books)) {
      for (const b of doc.books) {
        if (isPlainObject(b) && isNonEmptyString(b.id) && !subjectBooks.has(b.id)) {
          subjectBooks.set(b.id, b);
        }
      }
    }
    if (Array.isArray(doc?.units)) {
      for (const u of doc.units) {
        if (isPlainObject(u) && isNonEmptyString(u.id) && !subjectUnits.has(u.id)) {
          subjectUnits.set(u.id, u);
        }
      }
    }
    loadedParts.push({ spec, partPath, doc });
  }

  // Validate every loaded fragment strictly.
  const validParts = [];
  for (const part of loadedParts) {
    const errCountBefore = diagnostics.filter((d) => d.severity === "error").length;
    validateDocument({
      doc: part.doc,
      file: part.partPath,
      origin: "fragment",
      expectedSubject: subject,
      knownBooks: subjectBooks,
      knownUnits: subjectUnits,
      diagnostics,
      expectedBookKinds: part.spec.bookKinds,
    });
    const hasNewError =
      diagnostics.filter((d) => d.severity === "error").length > errCountBefore;
    partStatuses.push({
      file: part.spec.file,
      subject,
      status: hasNewError ? "invalid" : "present",
      path: part.partPath,
    });
    if (!hasNewError) validParts.push(part);
  }

  // Start merged output as deep clone of base to guarantee base is never mutated.
  const merged = structuredClone(base);
  const beforeByBook = summarizeByBook(base);
  const stats = {
    newBooks: 0,
    newUnits: 0,
    newLessons: 0,
    appendedQuestions: 0,
    skippedDuplicateQuestions: 0,
    unchangedLessons: 0,
    conflicts: 0,
    forcedDraftLessons: 0,
    demotedToDraftLessons: 0,
    newGaps: 0,
    skillsAppended: 0,
  };

  const mergedBooks = new Map(merged.books.map((b) => [b.id, b]));
  const mergedUnits = new Map(merged.units.map((u) => [u.id, u]));
  const baseLessonIds = new Set(merged.lessons.map((l) => l.id));
  const mergedLessons = new Map(merged.lessons.map((l) => [l.id, l]));
  const mergedGapKeys = new Set(merged.gaps.map(normalizeText));
  const bookOrigin = new Map(merged.books.map((b) => [b.id, basePath]));
  const unitOrigin = new Map(merged.units.map((u) => [u.id, basePath]));
  const lessonOrigin = new Map(merged.lessons.map((l) => [l.id, basePath]));

  for (const { spec, partPath, doc } of validParts) {
    // Warn if fragment declares a new book whose kind does not match its manifest role.
    for (const incoming of doc.books) {
      if (!baseBooks.has(incoming.id) && !spec.bookKinds.includes(incoming.kind)) {
        pushDiag(
          diagnostics,
          "warning",
          "book_kind_mismatch",
          {
            origin: "fragment",
            subject,
            file: partPath,
            location: `${partPath}#books/${incoming.id}`,
          },
          `New book "${incoming.id}" has kind "${incoming.kind}", expected ${spec.bookKinds.join("|")} for ${spec.file}.`,
        );
      }
    }

    // Merge books by stable ID.
    for (const incoming of doc.books) {
      const existing = mergedBooks.get(incoming.id);
      if (!existing) {
        const clone = structuredClone(incoming);
        merged.books.push(clone);
        mergedBooks.set(clone.id, clone);
        bookOrigin.set(clone.id, partPath);
        stats.newBooks += 1;
        continue;
      }
      const bookDiffs = [];
      if (existing.title.trim() !== incoming.title.trim()) bookDiffs.push("title");
      if (existing.kind !== incoming.kind) bookDiffs.push("kind");
      if (existing.url.trim() !== incoming.url.trim()) bookDiffs.push("url");
      if (bookDiffs.length > 0) {
        stats.conflicts += 1;
        pushDiag(
          diagnostics,
          "error",
          "book_conflict",
          {
            origin: "fragment",
            subject,
            file: partPath,
            location: `${partPath}#books/${incoming.id}`,
          },
          `Book "${incoming.id}" conflicts with ${bookOrigin.get(incoming.id)} (changed: ${bookDiffs.join(", ")}). Kept existing definition.`,
        );
      }
    }

    // Merge units by stable ID.
    for (const incoming of doc.units) {
      const existing = mergedUnits.get(incoming.id);
      if (!existing) {
        const clone = structuredClone(incoming);
        merged.units.push(clone);
        mergedUnits.set(clone.id, clone);
        unitOrigin.set(clone.id, partPath);
        stats.newUnits += 1;
        continue;
      }
      const unitDiffs = [];
      if (existing.bookId !== incoming.bookId) unitDiffs.push("bookId");
      if (existing.title.trim() !== incoming.title.trim()) unitDiffs.push("title");
      if (existing.locator.trim() !== incoming.locator.trim()) unitDiffs.push("locator");
      if (unitDiffs.length > 0) {
        stats.conflicts += 1;
        pushDiag(
          diagnostics,
          "error",
          "unit_conflict",
          {
            origin: "fragment",
            subject,
            file: partPath,
            location: `${partPath}#units/${incoming.id}`,
          },
          `Unit "${incoming.id}" conflicts with ${unitOrigin.get(incoming.id)} (changed: ${unitDiffs.join(", ")}). Kept existing definition.`,
        );
        continue;
      }
      const existingSkills = new Set(existing.skills.map(normalizeText));
      const addedSkills = [];
      for (const skill of incoming.skills) {
        const key = normalizeText(skill);
        if (!existingSkills.has(key)) {
          existing.skills.push(skill);
          existingSkills.add(key);
          addedSkills.push(skill);
        }
      }
      if (addedSkills.length > 0) {
        stats.skillsAppended += addedSkills.length;
        pushDiag(
          diagnostics,
          "info",
          "unit_skills_appended",
          {
            origin: "fragment",
            subject,
            file: partPath,
            location: `${partPath}#units/${incoming.id}`,
          },
          `Appended ${addedSkills.length} new skill(s) to unit "${incoming.id}" without removing prior skills.`,
        );
      }
    }

    // Merge lessons by stable ID.
    for (const incoming of doc.lessons) {
      const existing = mergedLessons.get(incoming.id);
      if (!existing) {
        const clone = structuredClone(incoming);
        if (clone.status !== "draft") {
          clone.status = "draft";
          stats.forcedDraftLessons += 1;
          pushDiag(
            diagnostics,
            "warning",
            "forced_draft",
            {
              origin: "fragment",
              subject,
              file: partPath,
              location: `${partPath}#lessons/${incoming.id}`,
            },
            `New lesson "${incoming.id}" from ${spec.file} had status "checked"; forced to "draft" pending review.`,
          );
        }
        merged.lessons.push(clone);
        mergedLessons.set(clone.id, clone);
        lessonOrigin.set(clone.id, partPath);
        stats.newLessons += 1;
        continue;
      }

      const isBaseLesson = baseLessonIds.has(incoming.id);
      if (subject === "physics" && isBaseLesson) {
        if (existing.unitId !== incoming.unitId) {
          stats.conflicts += 1;
          pushDiag(
            diagnostics,
            "error",
            "lesson_conflict",
            {
              origin: "fragment",
              subject,
              file: partPath,
              location: `${partPath}#lessons/${incoming.id}`,
            },
            `Physics lesson "${incoming.id}" changes unitId from "${existing.unitId}" to "${incoming.unitId}". Kept base lesson unchanged.`,
          );
          continue;
        }
        const ignoredFields = [];
        if (existing.title.trim() !== incoming.title.trim()) ignoredFields.push("title");
        if (existing.summary.trim() !== incoming.summary.trim()) ignoredFields.push("summary");
        if (existing.example.trim() !== incoming.example.trim()) ignoredFields.push("example");
        if (
          JSON.stringify(normalizeSourcesForCompare(existing.sources)) !==
          JSON.stringify(normalizeSourcesForCompare(incoming.sources))
        ) {
          ignoredFields.push("sources");
        }
        if (ignoredFields.length > 0) {
          pushDiag(
            diagnostics,
            "warning",
            "physics_base_preserved",
            {
              origin: "fragment",
              subject,
              file: partPath,
              location: `${partPath}#lessons/${incoming.id}`,
            },
            `Existing physics lesson "${incoming.id}": preserved base ${ignoredFields.join(", ")} and prior corrections; appending new questions only.`,
          );
        }

        const existingKeys = new Set(existing.questions.map(questionFingerprint));
        let appendedHere = 0;
        let skippedHere = 0;
        for (const [qi, q] of incoming.questions.entries()) {
          const fp = questionFingerprint(q);
          if (existingKeys.has(fp)) {
            skippedHere += 1;
            stats.skippedDuplicateQuestions += 1;
            pushDiag(
              diagnostics,
              "warning",
              "duplicate_question_skipped",
              {
                origin: "fragment",
                subject,
                file: partPath,
                location: `${partPath}#lessons/${incoming.id}.questions[${qi}]`,
              },
              `Skipped duplicate question in existing physics lesson "${incoming.id}".`,
            );
            continue;
          }
          existing.questions.push(structuredClone(q));
          existingKeys.add(fp);
          appendedHere += 1;
          stats.appendedQuestions += 1;
        }
        if (appendedHere > 0) {
          if (existing.status === "checked") {
            existing.status = "draft";
            stats.demotedToDraftLessons += 1;
            pushDiag(
              diagnostics,
              "warning",
              "status_demoted_to_draft",
              {
                origin: "fragment",
                subject,
                file: partPath,
                location: `${partPath}#lessons/${incoming.id}`,
              },
              `Existing checked physics lesson "${incoming.id}" received ${appendedHere} new question(s); set to "draft" pending review. Stored progress key 10/physics/${incoming.id} is preserved.`,
            );
          }
        } else if (skippedHere > 0 || ignoredFields.length === 0) {
          stats.unchangedLessons += 1;
        }
        continue;
      }

      // Non-physics existing base lesson OR duplicate new lesson across fragments.
      if (isBaseLesson && lessonsEqualIgnoringStatus(existing, incoming)) {
        stats.unchangedLessons += 1;
        continue;
      }
      stats.conflicts += 1;
      pushDiag(
        diagnostics,
        "error",
        "lesson_conflict",
        {
          origin: "fragment",
          subject,
          file: partPath,
          location: `${partPath}#lessons/${incoming.id}`,
        },
        `Lesson "${incoming.id}" conflicts with ${lessonOrigin.get(incoming.id)}. No silent overwrite performed.`,
      );
    }

    // Merge gaps (preserve base order, append new unique gap notes).
    let addedGaps = 0;
    for (const gap of doc.gaps) {
      const key = normalizeText(gap);
      if (!mergedGapKeys.has(key)) {
        merged.gaps.push(gap);
        mergedGapKeys.add(key);
        addedGaps += 1;
        stats.newGaps += 1;
      }
    }
    if (addedGaps > 0) {
      pushDiag(
        diagnostics,
        "info",
        "gaps_appended",
        { origin: "fragment", subject, file: partPath, location: `${partPath}#gaps` },
        `Appended ${addedGaps} new gap note(s) from ${spec.file}.`,
      );
    }
  }

  // Cross-lesson duplicate question check across the entire merged subject.
  const crossMap = new Map();
  for (const lesson of merged.lessons) {
    for (const [qi, q] of lesson.questions.entries()) {
      if (!isNonEmptyString(q?.prompt) || !Array.isArray(q?.choices)) continue;
      const fp = questionFingerprint(q);
      const ref = `${lesson.id}.questions[${qi}]`;
      if (crossMap.has(fp)) {
        const first = crossMap.get(fp);
        if (first.lessonId !== lesson.id) {
          pushDiag(
            diagnostics,
            "warning",
            "duplicate_question_across_lessons",
            { origin: "merged", subject, file: `${subject}.json`, location: ref },
            `Question matches ${first.ref} across different lessons (${first.lessonId} vs ${lesson.id}).`,
          );
        }
      } else {
        crossMap.set(fp, { lessonId: lesson.id, ref });
      }
    }
  }

  // Final validation gate on the merged result.
  const mergedValidation = validateMergedCurriculum(merged, subject);
  for (const err of mergedValidation.errors) {
    pushDiag(
      diagnostics,
      "error",
      "merged_validation_failed",
      { origin: "merged", subject, file: basePath, location: err.location },
      `Final merged validation failed: ${err.message}`,
    );
  }

  const afterByBook = summarizeByBook(merged);
  const serialized = JSON.stringify(merged, null, 2) + "\n";
  const withEol =
    baseRead.eol === "\r\n" ? serialized.replace(/\n/g, "\r\n") : serialized;
  const changed =
    stats.newBooks > 0 ||
    stats.newUnits > 0 ||
    stats.newLessons > 0 ||
    stats.appendedQuestions > 0 ||
    stats.newGaps > 0 ||
    stats.skillsAppended > 0;

  return {
    subject,
    basePath,
    eol: baseRead.eol,
    changed,
    merged,
    outputText: withEol,
    stats,
    beforeByBook,
    afterByBook,
    baseGapsCount: base.gaps.length,
    mergedGaps: merged.gaps,
    partStatuses,
    valid: mergedValidation.ok,
  };
}

export function runMerge({
  baseDir = "src/curriculum",
  partsDir = "curriculum-parts",
  subjects = SUBJECTS,
  apply = false,
  allowPartial = false,
  strict = false,
  backupDir = null,
} = {}) {
  const absBase = resolve(baseDir);
  const absParts = resolve(partsDir);
  const diagnostics = [];

  // Detect unexpected JSON files in partsDir.
  const expectedFiles = new Set(EXPECTED_PARTS.map((p) => p.file));
  const unexpectedParts = [];
  if (existsSync(absParts)) {
    for (const name of readdirSync(absParts).sort()) {
      if (name.endsWith(".json") && !expectedFiles.has(name)) {
        unexpectedParts.push(name);
        pushDiag(
          diagnostics,
          "warning",
          "unexpected_part",
          { origin: "fragment", subject: null, file: join(absParts, name) },
          `Unexpected fragment file "${name}" is not in the 9-part manifest and will be ignored.`,
        );
      }
    }
  } else {
    pushDiag(
      diagnostics,
      allowPartial ? "warning" : "error",
      "missing_part",
      { origin: "fragment", subject: null, file: absParts },
      `Parts directory does not exist: ${absParts}`,
    );
  }

  const results = [];
  for (const subject of subjects) {
    const res = mergeSubject({
      subject,
      baseDir: absBase,
      partsDir: absParts,
      allowPartial,
      diagnostics,
    });
    if (res) results.push(res);
  }

  const errors = diagnostics.filter((d) => d.severity === "error");
  const warnings = diagnostics.filter((d) => d.severity === "warning");
  const info = diagnostics.filter((d) => d.severity === "info");
  const blocked = errors.length > 0 || (strict && warnings.length > 0);

  const appliedFiles = [];
  if (apply && !blocked) {
    const toWrite = results.filter((r) => r.changed);
    if (toWrite.length > 0) {
      if (backupDir) {
        const absBackup = resolve(backupDir);
        mkdirSync(absBackup, { recursive: true });
        for (const r of toWrite) {
          copyFileSync(r.basePath, join(absBackup, `${r.subject}.json`));
        }
      }
      for (const r of toWrite) {
        const tmpPath = `${r.basePath}.tmp-${process.pid}`;
        try {
          writeFileSync(tmpPath, r.outputText, "utf8");
          renameSync(tmpPath, r.basePath);
          appliedFiles.push(r.basePath);
        } catch (err) {
          try {
            if (existsSync(tmpPath)) unlinkSync(tmpPath);
          } catch {
            // ignore cleanup failure
          }
          throw err;
        }
      }
    }
  }

  return {
    mode: apply ? (blocked ? "apply-blocked" : "apply") : "dry-run",
    baseDir: absBase,
    partsDir: absParts,
    subjects,
    allowPartial,
    strict,
    blocked,
    appliedFiles,
    unexpectedParts,
    summary: {
      errors: errors.length,
      warnings: warnings.length,
      info: info.length,
    },
    subjectsReport: results.map((r) => ({
      subject: r.subject,
      changed: r.changed,
      stats: r.stats,
      parts: r.partStatuses,
      booksBefore: r.beforeByBook,
      booksAfter: r.afterByBook,
      baseGapsCount: r.baseGapsCount,
      gapsCount: r.mergedGaps.length,
      gaps: r.mergedGaps,
    })),
    diagnostics,
  };
}

export function formatReport(report) {
  const lines = [];
  lines.push(`# Học Mây Curriculum Merge & Coverage Report`);
  lines.push(`Mode: ${report.mode} | Blocked: ${report.blocked ? "YES" : "NO"}`);
  lines.push(`Base: ${report.baseDir}`);
  lines.push(`Parts: ${report.partsDir}`);
  lines.push(
    `Diagnostics: ${report.summary.errors} error(s), ${report.summary.warnings} warning(s), ${report.summary.info} info`,
  );
  if (report.appliedFiles.length > 0) {
    lines.push(`Applied files: ${report.appliedFiles.join(", ")}`);
  } else if (report.mode === "dry-run") {
    lines.push(`Dry-run only: no curriculum files were written.`);
  } else if (report.mode === "apply-blocked") {
    lines.push(`Apply blocked: resolve errors (or warnings under --strict) before writing.`);
  } else {
    lines.push(`No changes to write.`);
  }

  for (const s of report.subjectsReport) {
    lines.push("");
    lines.push(`## Subject: ${s.subject} (${s.changed ? "changes detected" : "no changes"})`);
    lines.push(
      `Parts: ` +
        s.parts.map((p) => `${p.file}=${p.status}`).join(", "),
    );
    const st = s.stats;
    lines.push(
      `Delta: +${st.newBooks} book(s), +${st.newUnits} unit(s), +${st.newLessons} lesson(s), ` +
        `+${st.appendedQuestions} appended Q(s), ${st.skippedDuplicateQuestions} dup Q(s) skipped, ` +
        `${st.unchangedLessons} unchanged lesson(s), ${st.conflicts} conflict(s), ` +
        `+${st.skillsAppended} skill(s), +${st.newGaps} gap(s)`,
    );
    lines.push(
      `Per-book totals (after merge):`,
    );
    lines.push(
      `| Book ID | Kind | Units | Lessons | Checked | Draft | Questions | Empty units |`,
    );
    lines.push(`| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |`);
    const beforeMap = new Map(s.booksBefore.map((b) => [b.id, b]));
    for (const b of s.booksAfter) {
      const prev = beforeMap.get(b.id);
      const deltaL = prev ? b.lessons - prev.lessons : b.lessons;
      const deltaQ = prev ? b.questions - prev.questions : b.questions;
      const lStr = deltaL > 0 ? `${b.lessons} (+${deltaL})` : `${b.lessons}`;
      const qStr = deltaQ > 0 ? `${b.questions} (+${deltaQ})` : `${b.questions}`;
      lines.push(
        `| ${b.id} | ${b.kind} | ${b.units} | ${lStr} | ${b.checked} | ${b.draft} | ${qStr} | ${b.emptyUnits.length} |`,
      );
    }
    const emptyUnits = s.booksAfter.flatMap((b) =>
      b.emptyUnits.map((u) => `${b.id}/${u.id} (${u.locator})`),
    );
    if (emptyUnits.length > 0) {
      lines.push(`Empty units (no lessons): ${emptyUnits.join(", ")}`);
    }
    lines.push(`Gaps (${s.gapsCount} total, ${s.gapsCount - s.baseGapsCount} new):`);
    if (s.gaps.length === 0) {
      lines.push(`- (none)`);
    } else {
      for (const gap of s.gaps) lines.push(`- ${gap}`);
    }
  }

  for (const level of ["error", "warning", "info"]) {
    const items = report.diagnostics.filter((d) => d.severity === level);
    if (items.length === 0) continue;
    lines.push("");
    lines.push(`## ${level.toUpperCase()} (${items.length})`);
    for (const d of items) {
      lines.push(`- [${d.code}] ${d.location}: ${d.message}`);
    }
  }

  return lines.join("\n") + "\n";
}

function printHelp() {
  console.log(`Usage: node scripts/merge-curriculum.mjs [options]

Options:
  --base-dir <dir>       Base curriculum directory (default: src/curriculum)
  --parts-dir <dir>      Fragment directory (default: curriculum-parts)
  --subjects <list>      Comma-separated subjects: math,physics,english (default: all)
  --apply                Write merged files to --base-dir (default: dry-run, no writes)
  --allow-partial        Allow missing expected fragment files
  --strict               Treat warnings as blockers
  --backup-dir <dir>     With --apply, copy original base files here before writing
  --json                 Print JSON report to stdout
  --report <file>        Write JSON report to the specified file
  --help, -h             Show this help
`);
}

function parseArgs(argv) {
  const opts = {
    baseDir: "src/curriculum",
    partsDir: "curriculum-parts",
    subjects: SUBJECTS,
    apply: false,
    allowPartial: false,
    strict: false,
    backupDir: null,
    json: false,
    reportFile: null,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${arg}`);
      return argv[++i];
    };
    if (arg === "--help" || arg === "-h") opts.help = true;
    else if (arg === "--apply") opts.apply = true;
    else if (arg === "--allow-partial") opts.allowPartial = true;
    else if (arg === "--strict") opts.strict = true;
    else if (arg === "--json") opts.json = true;
    else if (arg === "--base-dir") opts.baseDir = next();
    else if (arg === "--parts-dir") opts.partsDir = next();
    else if (arg === "--backup-dir") opts.backupDir = next();
    else if (arg === "--report") opts.reportFile = next();
    else if (arg === "--subjects") {
      const list = next()
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (list.length === 0 || list.some((s) => !SUBJECTS.includes(s))) {
        throw new Error(
          `Invalid --subjects value. Allowed: ${SUBJECTS.join(", ")}`,
        );
      }
      opts.subjects = [...new Set(list)];
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return opts;
}

const isMain =
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (isMain) {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(2);
  }
  if (opts.help) {
    printHelp();
    process.exit(0);
  }
  const report = runMerge(opts);
  if (opts.reportFile) {
    const absReport = resolve(opts.reportFile);
    mkdirSync(dirname(absReport), { recursive: true });
    writeFileSync(absReport, JSON.stringify(report, null, 2) + "\n", "utf8");
  }
  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    process.stdout.write(formatReport(report));
  }
  process.exit(report.blocked ? 1 : 0);
}
