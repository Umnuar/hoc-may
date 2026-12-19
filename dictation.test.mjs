import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { statSync } from "node:fs";
import { compare, listenApi } from "./dictation.ts";
import { lessonUrl, topics } from "./src/listenTypes.ts";
async function setup(t) {
  const s = createServer(listenApi());
  s.listen(0, "127.0.0.1");
  await once(s, "listening");
  t.after(() => s.close());
  return "http://127.0.0.1:" + s.address().port;
}
test("masked hints and canonical prefix", () => {
  assert.deepEqual(compare("It is snowing", "Today is November 26th."), {
    correct: false,
    canonical: "",
    firstWrong: "Today",
    masked: ["**", "********", "*****"],
  });
  assert.deepEqual(
    compare(" it  snowed all day ", "It snowed all day today."),
    {
      correct: false,
      canonical: "It snowed all day",
      firstWrong: "today.",
      masked: [],
    },
  );
  assert.ok(
    compare("today is november 26th", "Today is November 26th.").correct,
  );
  assert.equal(
    compare("today is november 26th now", "Today is November 26th.").correct,
    false,
  );
  assert.equal(
    compare("It snowed day all today", "It snowed all day today.").correct,
    false,
  );
});
test("13 categories, timeline, MP3 files, translations, IPA and API disclosure", async (t) => {
  const base = (await setup(t)) + "/api/dictation";
  const lessons = await (await fetch(base + "/catalog")).json();
  assert.equal(new Set(lessons.map((l) => l.id)).size, lessons.length);
  assert.deepEqual(
    [...new Set(lessons.map((l) => l.category))],
    topics.map((t) => t[0]),
  );
  assert.equal(
    lessonUrl(lessons[0]),
    "/exercises/short-stories/1-first-snowfall.1/listen-and-type",
  );
  for (const lesson of lessons) {
    assert.ok(!lesson.lines);
    const transcript = await (
      await fetch(base + "/" + lesson.id + "/transcript")
    ).json();
    assert.equal(transcript.length, lesson.count);
    assert.equal(lesson.starts[0], 0);
    assert.equal(lesson.starts.length, lesson.count);
    assert.ok(
      statSync("public/dictation/" + lesson.id + "/full.mp3").size > 3000,
    );
    for (const [i, line] of transcript.entries()) {
      assert.ok(!i || lesson.starts[i] > lesson.starts[i - 1]);
      assert.ok(line.translation && line.text);
      assert.ok(
        statSync("public/dictation/" + lesson.id + "/" + i + ".mp3").size >
          2000,
      );
    }
  }
  const ipa = await (await fetch(base + "/ipa?word=Today.")).json();
  assert.ok(ipa.us && ipa.uk);
  const check = async (body) =>
    (
      await fetch(base + "/1/0/check", {
        method: "POST",
        body: JSON.stringify(body),
      })
    ).json();
  assert.equal((await check({ text: "wrong" })).answer, undefined);
  assert.equal(
    (await check({ text: "wrong", full: true })).answer,
    "Today is November 26th.",
  );
  const skip = await check({ skip: true });
  assert.ok(!skip.correct && skip.translation);
});
test("dictation editor, enter, retry, skip, transcript syncing and stored state", async (t) => {
  const base = await setup(t);
  const { JSDOM } = await import("jsdom");
  const { window } = new JSDOM("<main></main>", {
    url: base + "/exercises/short-stories/1-first-snowfall.1/listen-and-type",
  });
  Object.assign(globalThis, {
    window,
    document: window.document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const native = globalThis.fetch;
  globalThis.fetch = (path, init) => native(base + path, init);
  window.HTMLMediaElement.prototype.pause = () => {};
  window.HTMLMediaElement.prototype.play = async () => {};
  t.after(() => {
    globalThis.fetch = native;
    window.close();
  });
  const { act, createElement } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { Dictation } = await import("./src/Dictation.tsx");
  const el = (s) => document.querySelector(s);
  const root = createRoot(el("main"));
  let earned = 0;
  const mount = () =>
    act(async () =>
      root.render(createElement(Dictation, { onCorrect: () => earned++ })),
    );
  const click = (s) => act(async () => el(s).click());
  const until = async (s) => {
    for (let i = 0; i < 80 && !el(s); i++)
      await act(async () => new Promise((r) => setTimeout(r, 8)));
    assert.ok(el(s), s);
  };
  const type = (value) =>
    act(async () => {
      Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype,
        "value",
      ).set.call(el(".ls-entry"), value);
      el(".ls-entry").dispatchEvent(
        new window.Event("input", { bubbles: true }),
      );
    });
  const enter = () =>
    act(async () =>
      el(".ls-entry").dispatchEvent(
        new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
      ),
    );
  await mount();
  await until(".ls-entry");
  assert.equal(document.querySelectorAll(".ls-audio option").length, 14);
  await type("It is snowing");
  await enter();
  await until(".ls-hint");
  assert.equal(el(".ls-hint").textContent.trim(), "Today ** ******** *****");
  assert.equal(el(".ls-entry").value, "It is snowing");
  await click(".ls-options input");
  await enter();
  assert.ok(el(".ls-hint"));
  await type("today is November 26th");
  await enter();
  await until(".ls-status.correct");
  assert.equal(el(".ls-entry").value, "Today is November 26th.");
  await enter();
  assert.equal(el(".ls-entry").value, "");
  await click(".ls-skip");
  await until(".ls-status.skipped");
  assert.equal(earned, 1);
  await click(".ls-next");
  await type("Our garden");
  await act(async () => root.render(null));
  await mount();
  await until(".ls-entry");
  assert.equal(el(".ls-entry").value, "Our garden");
  await click(".ls-tabs button:nth-child(2)");
  await until(".ls-transcript button");
  assert.ok(el("audio").src.endsWith("/full.mp3"));
  await act(async () => {
    el("audio").currentTime = 4;
    el("audio").dispatchEvent(new window.Event("timeupdate"));
  });
  assert.match(el(".ls-quote").textContent, /It snowed/);
  await click(".ls-tabs button");
  assert.equal(el(".ls-entry").value, "Our garden");
  await act(async () => root.unmount());
});

test("audio reuse, error recovery, pending seek, high-speed repeat and accessibility", async (t) => {
  const base = await setup(t);
  const { JSDOM } = await import("jsdom");
  const { window } = new JSDOM("<main></main>", {
    url: base + "/exercises/short-stories/1-first-snowfall.1/listen-and-type",
  });
  Object.assign(globalThis, {
    window,
    document: window.document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const native = globalThis.fetch;
  globalThis.fetch = (path, init) => native(base + path, init);
  let loadCalls = 0;
  let playBehavior = async () => {};
  window.HTMLMediaElement.prototype.pause = () => {};
  window.HTMLMediaElement.prototype.load = () => {
    loadCalls++;
  };
  window.HTMLMediaElement.prototype.play = function () {
    return playBehavior.call(this);
  };
  t.after(() => {
    globalThis.fetch = native;
    window.close();
  });
  const { act, createElement } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { Dictation } = await import("./src/Dictation.tsx");
  const el = (s) => document.querySelector(s);
  const root = createRoot(el("main"));
  const until = async (s) => {
    for (let i = 0; i < 80 && !el(s); i++)
      await act(async () => new Promise((r) => setTimeout(r, 8)));
    assert.ok(el(s), s);
  };
  await act(async () =>
    root.render(createElement(Dictation, { onCorrect: () => {} })),
  );
  await until(".ls-entry");

  // Accessibility landmarks, tabs, meter labels, and mobile enterKeyHint
  assert.equal(el("nav.ls-path").getAttribute("aria-label"), "Đường dẫn");
  assert.equal(el('.ls-tabs[role="tablist"]').tagName, "DIV");
  assert.equal(el('.ls-tabs [role="tab"]').getAttribute("aria-selected"), "true");
  assert.match(
    el(".ls-meter button").getAttribute("aria-label"),
    /^Câu 1: /,
  );
  assert.equal(el(".ls-entry").getAttribute("enterkeyhint"), "done");
  assert.equal(el(".ls-entry").getAttribute("inputmode"), "text");

  // Single <audio> element persists across sentence navigation
  const audioEl = el("audio");
  await act(async () => el('button[aria-label="Câu sau"]').click());
  assert.strictEqual(el("audio"), audioEl);
  assert.ok(audioEl.src.endsWith("/1.mp3"));

  // Audio error shows alert with retry; retry calls load() and clears on play
  await act(async () =>
    audioEl.dispatchEvent(new window.Event("error")),
  );
  assert.ok(el(".ls-alert"));
  const retryBtn = el(".ls-alert button");
  assert.ok(retryBtn);
  await act(async () => retryBtn.click());
  assert.equal(loadCalls, 1);
  await act(async () => audioEl.dispatchEvent(new window.Event("play")));
  assert.equal(el(".ls-alert"), null);

  // Autoplay block reports specific guidance
  playBehavior = () =>
    Promise.reject(Object.assign(new Error("blocked"), { name: "NotAllowedError" }));
  await act(async () => el(".ls-play").click());
  assert.match(el(".ls-alert").textContent, /chặn tự phát/i);
  playBehavior = async () => {};

  // Switch to transcript via keyboard ArrowRight on tablist; pendingSeek applies on loadedmetadata
  await act(async () =>
    el(".ls-tabs").dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
    ),
  );
  await until(".ls-transcript button");
  assert.strictEqual(el("audio"), audioEl);
  assert.ok(audioEl.src.endsWith("/full.mp3"));
  await act(async () =>
    audioEl.dispatchEvent(new window.Event("loadedmetadata")),
  );
  assert.ok(audioEl.currentTime > 0);

  // High-speed (2x) repeat loop handles >0.6s timeupdate drift
  const speedSelect = el('.ls-audio select');
  await act(async () => {
    speedSelect.value = "2";
    speedSelect.dispatchEvent(new window.Event("change", { bubbles: true }));
  });
  const repeatCheckbox = document.querySelectorAll('.ls-head input[type="checkbox"]')[1];
  await act(async () => repeatCheckbox.click());
  const transcriptBtns = document.querySelectorAll(".ls-transcript button");
  await act(async () => transcriptBtns[0].click());
  Object.defineProperty(audioEl, "paused", { value: false, configurable: true });
  await act(async () => {
    // At 2x speed, a 0.9s overshoot past sentence 1 start should still loop back to 0
    audioEl.currentTime = 4.2;
    audioEl.dispatchEvent(new window.Event("timeupdate"));
  });
  assert.equal(audioEl.currentTime, 0);

  await act(async () => root.unmount());
});

test("catalog retry, category live filtering and phone numbers numeric inputMode", async (t) => {
  const base = await setup(t);
  const { JSDOM } = await import("jsdom");
  const { window } = new JSDOM("<main></main>", {
    url: base + "/exercises/numbers",
  });
  Object.assign(globalThis, {
    window,
    document: window.document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const native = globalThis.fetch;
  let failOnce = true;
  globalThis.fetch = (path, init) => {
    if (failOnce && String(path).includes("/catalog")) {
      failOnce = false;
      return Promise.reject(new Error("offline"));
    }
    return native(base + path, init);
  };
  window.HTMLMediaElement.prototype.pause = () => {};
  window.HTMLMediaElement.prototype.play = async () => {};
  t.after(() => {
    globalThis.fetch = native;
    window.close();
  });
  const { act, createElement } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { Dictation } = await import("./src/Dictation.tsx");
  const el = (s) => document.querySelector(s);
  const root = createRoot(el("main"));
  const until = async (s) => {
    for (let i = 0; i < 80 && !el(s); i++)
      await act(async () => new Promise((r) => setTimeout(r, 8)));
    assert.ok(el(s), s);
  };

  await act(async () =>
    root.render(createElement(Dictation, { onCorrect: () => {} })),
  );
  // First attempt fails -> retry button recovers without page reload
  await until('.earAlert[role="alert"] button');
  await act(async () => el(".earAlert button").click());
  await until('input[type="search"]');

  // Sections open by default when <= 2 sections
  assert.ok(el("details.earGroup").open);
  assert.equal(document.querySelectorAll(".earTopic").length, 2);

  // Live search filtering without extra submit button
  await act(async () => {
    const input = el('input[type="search"]');
    Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value",
    ).set.call(input, "Phone");
    input.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
  assert.equal(document.querySelectorAll(".earTopic").length, 1);
  assert.match(el(".earFilterMeta").textContent, /1 \/ 2/);

  // Clear filter restores all lessons
  await act(async () => el(".earClear").click());
  assert.equal(document.querySelectorAll(".earTopic").length, 2);

  // Navigate to phone numbers lesson -> numeric inputMode
  window.history.replaceState(
    {},
    "",
    el(".earTopic").getAttribute("href"),
  );
  await act(async () => root.render(null));
  await act(async () =>
    root.render(createElement(Dictation, { onCorrect: () => {} })),
  );
  await until(".ls-entry");
  assert.equal(el(".ls-entry").getAttribute("inputmode"), "numeric");

  await act(async () => root.unmount());
});
