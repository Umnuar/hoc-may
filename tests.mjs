import { orders } from "./src/Shift.tsx";
import test from "node:test";
import assert from "node:assert/strict";
import { lessons, subjects } from "./src/content.ts";
test("unique IDs and valid questions", () => {
  assert.equal(new Set(lessons.map((l) => l.id)).size, lessons.length);
  for (const l of lessons) {
    assert.ok(subjects[l.subject] && l.choices[l.answer] && l.reason);
    assert.equal(new Set(l.choices).size, l.choices.length);
  }
});
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./src/App.tsx";
test("retry, bookmark and restore after remount", async () => {
  const { window } = new JSDOM("<main></main>", { url: "http://localhost" });
  Object.assign(globalThis, {
    window,
    document: window.document,
    localStorage: window.localStorage,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  window.HTMLElement.prototype.scrollTo = window.scrollTo = () => {};
  const mount = async () => {
    const root = createRoot(document.body.firstChild);
    await act(async () => root.render(createElement(App)));
    return root;
  };
  const click = async (selector) =>
    act(async () => document.querySelector(selector).click());
  const root = await mount();
  assert.equal(document.querySelector("#hm-labs-heading, .hm-lab-card"), null);
  const daily = orders(new Date().toLocaleDateString("sv-SE"));
  for (let round = 0; round < 2; round++) {
    for (const o of daily) {
      const choice = (ok) =>
        Array.from(document.querySelectorAll(".options button")).find(
          (b) => (b.textContent === o.correct) === ok,
        );
      await act(async () => choice(false).click());
      assert.ok(document.querySelector(".clue"));
      await act(async () => choice(true).click());
      assert.ok(document.querySelector(".nextOrder"));
      await click(".nextOrder");
    }
    assert.equal(JSON.parse(localStorage.getItem("hocmay.v1")).shift.total, 3);
    if (!round) await click(".actions button:last-child");
  }
  await click(".theme");
  await click(".primary");
  await click("dialog .mark");
  await click(".choice");
  assert.ok(document.querySelector(".no"));
  assert.equal(JSON.parse(localStorage.getItem("hocmay.v1")).done.length, 0);
  await click(".choice:nth-of-type(2)");
  assert.ok(document.querySelector(".yes"));
  await act(async () => root.unmount());
  const restored = await mount();
  assert.match(document.querySelector(".progress").textContent, /33%/);
  await click("nav button:last-child");
  assert.equal(document.querySelectorAll("article").length, 1);
  assert.equal(document.documentElement.dataset.theme, "night");
  assert.equal(document.querySelectorAll("nav button").length, 3);
  await click("nav button:nth-child(2)");
  assert.equal(document.querySelectorAll(".card").length, 3);
  await click(".card.math");
  assert.equal(document.querySelector(".subjectTools a"), null);
  await click(".subjectTools button:nth-child(2)");
  assert.ok(document.querySelector(".modes"));
  assert.equal(document.querySelectorAll(".entry i:not(.math)").length, 0);
  await click(".modes button:last-child");
  await click(".session .choice:nth-of-type(2)");
  await click(".session .primary");
  assert.deepEqual(
    JSON.parse(localStorage.getItem("hocmay.v1")).review.wrong,
    [],
  );
  await click(".session .top button");
  await click(".modes button");
  await click(".flash");
  await click(".ratings .primary");
  assert.equal(
    Object.keys(JSON.parse(localStorage.getItem("hocmay.v1")).review.cards)
      .length,
    1,
  );
  await click(".session .top button");
  await click(".modes button:nth-child(3)");
  assert.equal(document.querySelector("progress").max, 6);
  await click("nav button:nth-child(2)");
  await click(".card.english");
  assert.equal(
    document.querySelector(".subjectTools a").getAttribute("href"),
    "/vocabulary",
  );
  await click(".subjectTools button:nth-child(3)");
  await click(".subjectBack");
  assert.equal(window.location.hash, "#subjects/english");
  await click(".subjectTools button:nth-child(3)");
  assert.equal(document.querySelectorAll(".tile").length, 3);
  await click(".tile:nth-child(3)");
  assert.equal(
    document.querySelector(".pwKind").getAttribute("href"),
    "/writing/advanced/email",
  );
  await act(async () => restored.unmount());
  window.history.replaceState(null, "", "/writing/free");
  const oldWriting = await mount();
  assert.equal(document.querySelectorAll(".shelf button").length, 12);
  await click(".shelf button");
  assert.ok(document.querySelector("textarea"));
  await act(async () => oldWriting.unmount());
  const persisted = JSON.parse(localStorage.getItem("hocmay.v1"));
  persisted.journal = { cat: { draft: "i is happy", attempts: [] } };
  localStorage.setItem("hocmay.v1", JSON.stringify(persisted));
  const writing = await mount();
  await click(".shelf button");
  assert.equal(document.querySelector("textarea").value, "i is happy");
  window.requestAnimationFrame = globalThis.requestAnimationFrame = (fn) =>
    fn();
  await click(".send button");
  assert.match(document.querySelector(".report").textContent, /Chủ ngữ I/);
  await click(".writing .heading button");
  await click(".shelf button");
  assert.match(document.querySelector(".history").textContent, /i is happy/);
  await act(async () => writing.unmount());
  window.close();
});

import { schedule, empty, questions, check } from "./src/review.ts";
test("review intervals, reset and typed answers", () => {
  const now = new Date(2026, 11, 30, 12);
  const first = schedule(empty, "m1", true, now);
  assert.equal(first.cards.m1.due, "2026-12-31");
  assert.equal(schedule(first, "m1", true, now).cards.m1.due, "2027-01-02");
  assert.equal(schedule(first, "m1", false, now).cards.m1.level, 0);
  const all = lessons.flatMap(questions);
  assert.equal(new Set(all.map((q) => q.id)).size, all.length);
  assert.ok(
    check(
      all.find((q) => q.id === "m3-write"),
      "−3,0",
    ),
  );
  assert.ok(
    check(
      all.find((q) => q.id === "e2-write"),
      " ARE doing ",
    ),
  );
});

import { passages } from "./src/passages.ts";
import { analyze } from "./src/feedback.ts";
test("writing samples and targeted feedback", () => {
  for (const p of passages) {
    const report = analyze(p, p.lines.map((l) => l[1]).join(" "));
    assert.deepEqual(report.notes, []);
    assert.deepEqual(
      report.ideas.flatMap((i) => i.missing),
      [],
    );
  }
  const r = analyze(
    passages[0],
    "She go to school. i look forward to hear from you",
  );
  assert.equal(r.notes.length, 2);
  assert.ok(r.ideas[0].missing.includes("cat"));
  assert.ok(r.notes[1].messages.some((m) => m.msg.includes("V-ing")));
});
