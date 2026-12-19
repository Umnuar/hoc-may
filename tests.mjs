import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./src/App.tsx";
test("English-only home, writing navigation and free writing drafts", async (t) => {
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
  window.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  window.HTMLElement.prototype.scrollTo = window.scrollTo = () => {};
  const mount = async () => {
    const root = createRoot(document.body.firstChild);
    await act(async () => root.render(createElement(App)));
    return root;
  };
  const click = async (selector) =>
    act(async () => document.querySelector(selector).click());
  t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(url, "/api/me");
    return Response.json({ saved: ["scarf"], days: [] });
  });
  const root = await mount();
  assert.equal(document.querySelector("#hm-labs-heading, .hm-lab-card"), null);

  assert.deepEqual(
    [...document.querySelectorAll(".skills a")].map((a) =>
      a.getAttribute("href"),
    ),
    ["/exercises", "/writing"],
  );
  await click(".theme");
  await act(async () => root.unmount());
  window.history.replaceState(null, "", "/writing");
  const restored = await mount();
  assert.equal(document.documentElement.dataset.theme, "night");
  assert.equal(document.querySelectorAll("nav a").length, 2);
  assert.equal(
    document.querySelector("nav [aria-current]").textContent,
    "Writing",
  );
  assert.equal(document.querySelector('a[href="/vocabulary"]'), null);
  assert.equal(document.querySelectorAll(".tile").length, 3);
  await click(".crumbs button");
  assert.match(
    document.querySelector('dialog[aria-label="Từ đã lưu"]').textContent,
    /scarf/,
  );
  await click('dialog button[aria-label="Đóng"]');
  assert.equal(document.querySelector("dialog"), null);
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

import { gradeLocal } from "./src/gradeLocal.ts";
import { write } from "./src/staticWriting.ts";
import { listen } from "./src/staticListening.ts";

test("local writing keeps normalized matches and edit scores", () => {
  assert.equal(gradeLocal("I'm happy!", "I am happy.").accuracy, 100);
  for (const [input, sample, distance] of [
    ["book", "look", 1],
    ["book", "books", 1],
    ["books", "book", 1],
    ["kitten", "sitting", 3],
    ["", "word", 4],
  ]) {
    const result = gradeLocal(input, sample);
    assert.equal(result.passed, false);
    assert.equal(
      result.accuracy,
      100 * (1 - distance / Math.max(input.length, sample.length)),
    );
  }
});

test("Pages reads Writing progress without writing and reports storage failures", () => {
  const original = globalThis.localStorage;
  let writes = 0;
  try {
    globalThis.localStorage = {
      getItem: () => null,
      setItem: () => {
        writes++;
        throw new Error("Full");
      },
    };
    assert.equal(write("/me", {}).status, 200);
    assert.equal(writes, 0);
    assert.equal(write("/vocab/saved", { term: "scarf" }).status, 507);
    assert.equal(writes, 1);
    globalThis.localStorage.getItem = () => "{";
    assert.equal(write("/me", {}).status, 503);
    assert.equal(writes, 1);
  } finally {
    globalThis.localStorage = original;
  }
});

test("Pages loads IPA separately and still checks dictation", async () => {
  const original = globalThis.location;
  try {
    globalThis.location = new URL("https://example.org/hoc-may/");
    const catalog = await (await listen("/api/dictation/catalog", {})).json();
    const base = "/api/dictation/" + catalog[0].id;
    const lines = await (await listen(base + "/transcript", {})).json();
    const result = await (
      await listen(base + "/0/check", { text: lines[0].text })
    ).json();
    assert.equal(result.correct, true);
    const ipa = await (await listen("/api/dictation/ipa?word=the", {})).json();
    assert.ok(ipa.us || ipa.uk);
  } finally {
    globalThis.location = original;
  }
});
