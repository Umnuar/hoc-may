import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { validate } from "./src/curriculum.ts";
const source = { bookId: "b", locator: "1" };
const fixture = {
  subject: "math",
  gaps: [],
  books: [{ id: "b", title: "B", kind: "sgk", url: "https://example.org" }],
  units: [{ ...source, id: "u", title: "U", skills: [] }],
  lessons: [
    {
      id: "l",
      title: "L",
      unitId: "u",
      status: "checked",
      summary: "S",
      example: "E",
      sources: [source],
      questions: [
        { prompt: "P", choices: ["A", "B"], answer: 0, explanation: "X" },
      ],
    },
  ],
};
test("only checked lessons enter the index", () => {
  const draft = { ...fixture.lessons[0], id: "d", status: "draft" };
  assert.deepEqual(
    validate({ ...fixture, lessons: [draft] }, "math", true).lessons,
    [draft],
  );
  assert.deepEqual(
    validate({ ...fixture, lessons: [draft, ...fixture.lessons] }, "math")
      .lessons,
    fixture.lessons,
  );
});
test("reject invalid curriculum references, IDs and answers", () => {
  for (const change of [
    ...["books", "units", "lessons"].map((k) => (c) => c[k].push(c[k][0])),
    (c) => (c.subject = "physics"),
    (c) => (c.books[0].url = "javascript:void(0)"),
    (c) => (c.units[0].bookId = "x"),
    (c) => (c.lessons[0].unitId = "x"),
    (c) => (c.lessons[0].sources = [{ ...source, bookId: "x" }]),
    (c) => (c.lessons[0].questions = []),
    (c) => (c.lessons[0].questions[0].choices = ["A", "A"]),
    ...[-1, 2, 0.5, "0"].map(
      (n) => (c) => (c.lessons[0].questions[0].answer = n),
    ),
  ]) {
    const copy = structuredClone(fixture);
    change(copy);
    assert.throws(() => validate(copy, "math"));
  }
});
for (const file of readdirSync("src/curriculum").filter((f) =>
  f.endsWith(".json"),
)) {
  test("validate " + file, () =>
    validate(
      JSON.parse(readFileSync("src/curriculum/" + file, "utf8")),
      file.slice(0, -5),
    ),
  );
}
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { BookStudy } from "./src/BookStudy.tsx";
import { SubjectPath } from "./src/SubjectPath.tsx";
import { subjects } from "./src/content.ts";
import { getMotif, motifs } from "./src/motifs.tsx";
import { empty } from "./src/review.ts";
test("motifs cover every subject and ignore missing or prototype keys", () => {
  for (const key of Object.keys(subjects)) {
    assert.equal(typeof motifs[key], "function");
    assert.equal(getMotif(key), motifs[key]);
  }
  for (const missing of [
    "",
    "chemistry",
    "toString",
    "constructor",
    "__proto__",
  ]) {
    assert.equal(getMotif(missing), null);
  }
});
test("retry and restore separate book progress", async () => {
  const { window } = new JSDOM("<main></main>");
  Object.assign(globalThis, {
    window,
    document: window.document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  let data = { done: ["old"] };
  const course = validate(fixture, "math");
  const mount = async () => {
    const root = createRoot(document.querySelector("main"));
    await act(async () =>
      root.render(
        createElement(BookStudy, {
          subject: "math",
          course,
          data,
          update: (d) => (data = d),
        }),
      ),
    );
    return root;
  };
  const root = await mount();
  assert.ok(document.querySelector(".book-motif svg"));
  assert.equal(
    document
      .querySelector(".bookLesson.is-current summary")
      ?.getAttribute("aria-current"),
    "step",
  );
  const click = async (i) =>
    act(async () => document.querySelectorAll("fieldset button")[i].click());
  await click(1);
  assert.match(document.body.textContent, /Chưa đúng/);
  assert.equal(data.bookDone, undefined);
  await click(0);
  assert.deepEqual(data, { done: ["old"], bookDone: ["10/math/l"] });
  await act(async () => root.unmount());
  const restored = await mount();
  assert.match(document.body.textContent, /1\/1 bài hoàn thành/);
  assert.equal(document.querySelector(".bookLesson.is-current"), null);
  assert.ok(document.querySelector(".bookLesson.is-done"));
  await act(async () => restored.unmount());
  window.close();
});
test("BookStudy and SubjectPath handle missing motif keys and advance current lesson", async () => {
  const { window } = new JSDOM("<main></main>");
  Object.assign(globalThis, {
    window,
    document: window.document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const twoLessonCourse = validate(
    {
      ...fixture,
      lessons: [
        fixture.lessons[0],
        { ...fixture.lessons[0], id: "l2", title: "L2" },
      ],
    },
    "math",
  );
  const root = createRoot(document.querySelector("main"));
  await act(async () =>
    root.render(
      createElement(BookStudy, {
        subject: "toString",
        course: twoLessonCourse,
        data: { done: [], saved: [], days: [], bookDone: ["10/toString/l"] },
        update: () => {},
      }),
    ),
  );
  assert.equal(document.querySelector(".book-motif"), null);
  const currentSummary = document.querySelector(
    ".bookLesson.is-current summary",
  );
  assert.ok(currentSummary);
  assert.match(currentSummary.textContent, /L2/);
  assert.match(currentSummary.textContent, /Bài hiện tại/);

  for (const subject of Object.keys(subjects)) {
    await act(async () =>
      root.render(
        createElement(SubjectPath, {
          grade: 10,
          subjectCards: null,
          list: [],
          done: () => false,
          bookmark: () => null,
          start: () => {},
          go: () => {},
          data: { done: [], saved: [], days: [] },
          update: () => {},
          page: 1,
          filter: subject,
          query: "",
          search: () => {},
          select: () => {},
          matches: [],
          review: empty,
        }),
      ),
    );
    assert.ok(document.querySelector(".subject-motif svg"));
  }

  for (const [page, filter] of [
    [1, "toString"],
    [5, "math"],
  ]) {
    await act(async () =>
      root.render(
        createElement(SubjectPath, {
          grade: 10,
          subjectCards: null,
          list: [],
          done: () => false,
          bookmark: () => null,
          start: () => {},
          go: () => {},
          data: { done: [], saved: [], days: [] },
          update: () => {},
          page,
          filter,
          query: "",
          search: () => {},
          select: () => {},
          matches: [],
          review: empty,
        }),
      ),
    );
    assert.equal(document.querySelector(".subject-motif"), null);
  }
  await act(async () => root.unmount());
  window.close();
});

import { orderedLessons } from "./src/bookPath.ts";
import { dialogue } from "./src/dialogue.ts";

test("all book lessons reachable and numbered lessons precede extra practice", () => {
  for (const [subject, first, intros] of [
    ["math", "math-sgk-extra-bai-01", 54],
    ["physics", "physics-sgk-b1", 61],
    ["english", "english-sgk1-extra-u01-getting-started", 10],
  ]) {
    const c = validate(
      JSON.parse(readFileSync("src/curriculum/" + subject + ".json", "utf8")),
      subject,
      true,
    );
    const path = c.books.flatMap((b) =>
      c.units
        .filter((u) => u.bookId === b.id)
        .flatMap((u) => orderedLessons(c, u.id)),
    );
    assert.equal(path[0].id, first);
    assert.equal(new Set(path.map((l) => l.id)).size, c.lessons.length);
    assert.equal(path.filter((l) => dialogue(l.id)).length, intros);
  }
});

test("guided study saves mistakes, resumes, completes once and moves to the next chapter", async () => {
  const { window } = new JSDOM("<main></main>");
  Object.assign(globalThis, {
    window,
    document: window.document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const course = structuredClone(fixture);
  course.units.push({ ...course.units[0], id: "u2" });
  course.lessons.push({
    ...course.lessons[0],
    unitId: "u2",
    id: "l2",
    title: "Next",
  });
  course.lessons[0].questions.push({
    ...course.lessons[0].questions[0],
    prompt: "Q2",
    answer: 1,
  });
  let data = { done: ["old"] };
  let root = createRoot(document.querySelector("main"));
  const render = () =>
    root.render(
      createElement(BookStudy, {
        course,
        subject: "math",
        data,
        update: (d) => {
          data = d;
          render();
        },
      }),
    );
  const click = async (selector, i = 0) =>
    act(async () =>
      document.querySelectorAll(".teacher " + selector)[i].click(),
    );
  const next = () => click(".teacherNext");
  await act(async () => render());
  await next();
  await next();
  await next();
  await click("fieldset button", 1);
  assert.match(document.querySelector(".teacher").textContent, /Chưa đúng/);
  assert.equal(data.bookDone, undefined);
  await click("fieldset button");
  await next();
  await act(async () => root.unmount());
  root = createRoot(document.querySelector("main"));
  await act(async () => render());
  assert.equal(document.querySelector(".teacher legend").textContent, "Q2");
  await click("fieldset button", 1);
  assert.deepEqual(data.bookDone, ["10/math/l"]);
  await next();
  assert.match(
    document.querySelector(".teacher").textContent,
    /1 câu đúng ngay lần đầu/,
  );
  await next();
  assert.equal(document.querySelector(".teacher h3").textContent, "Next");
  assert.deepEqual(data.done, ["old"]);
  await act(async () => root.unmount());
  window.close();
});

test("direct link shows the round trip first, with optional feedback and a single idea per step", async () => {
  const { window } = new JSDOM("<main></main>", {
    url: "https://example.org/#subjects/physics/books/physics-sgk-b4",
  });
  Object.assign(globalThis, {
    window,
    document: window.document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const course = validate(
    JSON.parse(readFileSync("src/curriculum/physics.json", "utf8")),
    "physics",
    true,
  );
  const root = createRoot(document.querySelector("main"));
  let data = { done: [] };
  const render = () =>
    root.render(
      createElement(BookStudy, {
        course,
        subject: "physics",
        data,
        update: (d) => {
          data = d;
          render();
        },
      }),
    );
  await act(async () => render());
  const panel = document.querySelector(".teacher");
  assert.equal(document.querySelector(".bookMenu").open, false);
  assert.ok(panel.querySelector(".walkScene svg"));
  assert.equal(panel.querySelectorAll("p").length, 1);
  assert.equal(panel.querySelectorAll("fieldset").length, 0);
  await act(async () => panel.querySelector(".guesses button").click());
  assert.match(
    panel.querySelector("[role=status]").textContent,
    /độ dịch chuyển/,
  );
  await act(async () =>
    panel.querySelector(".guesses button:last-child").click(),
  );
  assert.match(panel.querySelector("[role=status]").textContent, /6 m/);
  await act(async () => panel.querySelector(".teacherNext").click());
  assert.equal(panel.querySelectorAll("p").length, 1);
  assert.match(panel.textContent, /Cộng độ dài/);
  await act(async () => panel.querySelector(".teacherNext").click());
  assert.equal(data.bookPath["10/physics/physics-sgk-b4"].part, 1);
  assert.equal(panel.querySelectorAll("p").length, 1);
  await act(async () => root.unmount());
  window.close();
});
