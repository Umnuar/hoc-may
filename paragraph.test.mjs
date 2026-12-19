import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { createApi } from "./server.ts";
import { catalog, slug } from "./src/catalog.ts";
import { diff, status } from "./src/writingModel.ts";
async function serve(t, handler) {
  const s = createServer(handler);
  s.listen(0, "127.0.0.1");
  await once(s, "listening");
  t.after(() => s.close());
  return "http://127.0.0.1:" + s.address().port;
}
async function api(t, env = {}) {
  const base = await serve(t, createApi(env, ":memory:"));
  let cookie = "";
  return async (url, body, code = 200) => {
    const res = await fetch(base + "/api/" + url, {
      headers: { cookie, "content-type": "application/json" },
      method: body ? "POST" : "GET",
      body: JSON.stringify(body),
    });
    cookie = res.headers.get("set-cookie").split(";")[0];
    assert.equal(res.status, code);
    return res.json();
  };
}
test("catalog, word comparisons and examples", () => {
  assert.equal(new Set(catalog.map((e) => e.level + slug(e.kind))).size, 18);
  for (const e of catalog) for (const v of e.vocab) assert.ok(v.example);
  const d = diff("Dear friend Elena", "Dear Elena,");
  assert.equal(d.find((x) => x.type === "remove").value, "friend");
  assert.equal(d.find((x) => x.type === "add").value, ",");
});
test("search, saved words, all states, credits, retry, completion and restart", async (t) => {
  const call = await api(t);
  assert.equal(
    (await call("exercises?kind=email&level=beginner&page=2")).items.length,
    1,
  );
  assert.equal(
    (await call("exercises?q=night&level=beginner&kind=email")).total,
    2,
  );
  assert.equal((await call("exercises?status=New")).total, 24);
  await call("vocab/saved", { term: "scarf" });
  assert.deepEqual(await call("vocab/saved"), ["scarf"]);
  let p = await call("exercises/1/start", {});
  assert.equal(status(p.attempts[1], 6), "Not Started");
  const url = "exercises/1/submissions";
  await call(url, { text: "Hello", index: 1, version: 1 }, 409);
  p = await call(url, { text: "wrong", index: 0, version: 1 });
  assert.equal(p.attempts[1].index, 0);
  assert.equal(p.credits, 59);
  assert.equal(status(p.attempts[1], 6), "In Progress");
  for (const [i, line] of catalog[0].lines.entries()) {
    p = await call(url, { text: line[1], index: i, version: i + 2 });
    assert.equal(p.attempts[1].index, i + 1);
  }
  assert.equal(p.points, 40);
  assert.equal(status(p.attempts[1], 6), "Completed");
  assert.equal(p.days.length, 1);
  assert.equal(
    (await call("exercises/1/start", { restart: true })).attempts[1].count,
    2,
  );
});
test("AI outage, valid paraphrase, concurrent submission, no duplicate charge", async (t) => {
  let fail = true;
  const url = await serve(t, (_, res) => {
    if (fail) {
      res.statusCode = 503;
      res.end();
      return;
    }
    setTimeout(
      () =>
        res.end(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    accuracy: 95,
                    suggestion: "Hi Elena,",
                    passed: true,
                    improvements: [],
                    comment: "Tốt",
                  }),
                },
              },
            ],
          }),
        ),
      10,
    );
  });
  const call = await api(t, { WRITING_AI_URL: url, WRITING_AI_MODEL: "test" });
  await call("exercises/1/start", {});
  const submit = (code) =>
    call(
      "exercises/1/submissions",
      { text: "Hi Elena,", index: 0, version: 1 },
      code,
    );
  await submit(502);
  assert.equal((await call("me")).credits, 60);
  fail = false;
  await Promise.all([submit(200), submit(409)]);
  const p = await call("me");
  assert.equal(p.credits, 59);
  assert.equal(p.attempts[1].index, 1);
});
test("stop at zero credits", async (t) => {
  const call = await api(t);
  await call("exercises/1/start", {});
  for (let i = 1; i <= 61; i++)
    await call(
      "exercises/1/submissions",
      { text: "wrong", index: 0, version: i },
      i === 61 ? 402 : 200,
    );
  assert.equal((await call("me")).credits, 0);
});
test("rendered translation, correction, progress and vocabulary", async (t) => {
  const { JSDOM } = await import("jsdom");
  const { window } = new JSDOM("<main></main>", {
    url: "http://localhost/writing/1",
  });
  const base = await serve(t, createApi({}, ":memory:"));
  const native = globalThis.fetch;
  let cookie = "";
  Object.assign(globalThis, {
    window,
    document: window.document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  window.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  globalThis.fetch = async (url, init) => {
    const res = await native(base + url, {
      ...init,
      headers: { ...init?.headers, cookie },
    });
    cookie = res.headers.get("set-cookie").split(";")[0];
    return res;
  };
  t.after(() => {
    globalThis.fetch = native;
    window.close();
  });
  const { act, createElement } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { Paragraph } = await import("./src/Paragraph.tsx");
  const root = createRoot(document.querySelector("main"));
  const el = (s) => document.querySelector(s);
  async function until(s) {
    for (let i = 0; i < 50 && !el(s); i++)
      await act(async () => new Promise((r) => setTimeout(r, 10)));
    assert.ok(el(s), s);
  }
  await act(async () => root.render(createElement(Paragraph)));
  await until("textarea");
  assert.equal(el("[aria-current]").textContent.trim(), "Thân gửi Elena,");
  async function typeText(text) {
    await act(async () => {
      Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype,
        "value",
      ).set.call(el("textarea"), text);
      el("textarea").dispatchEvent(
        new window.Event("input", { bubbles: true }),
      );
    });
  }
  async function submit(text) {
    await typeText(text);
    await act(async () => {
      el(".gold").click();
      el(".gold").click();
    });
    await until("textarea:not([readonly]),.continueSentence");
  }
  await submit("Dear friend Elena");
  assert.equal(el("progress").value, 0);
  assert.equal(el("del").textContent, "friend");
  assert.equal(el("textarea").value, "Dear friend Elena");
  assert.equal(el(".gold").disabled, true);
  await act(async () => root.render(null));
  await act(async () => root.render(createElement(Paragraph)));
  await until("textarea");
  assert.equal(el("textarea").value, "Dear friend Elena");
  await typeText("Dear Ele");
  await act(async () => root.render(null));
  await act(async () => root.render(createElement(Paragraph)));
  await until("textarea");
  assert.equal(el("textarea").value, "Dear Ele");
  await submit("Dear Elena,");
  assert.equal(el(".translated p").textContent, "Dear Elena,");
  assert.equal(el("progress").value, 1);
  assert.equal(el("textarea").value, "Dear Elena,");
  assert.equal(el("textarea").readOnly, true);
  assert.equal(el("[aria-current]").textContent.trim(), "Thân gửi Elena,");
  await act(async () => el(".continueSentence").click());
  assert.equal(el("textarea").value, "");
  assert.equal(el("textarea").readOnly, false);
  assert.match(el("[aria-current]").textContent, /Cảm ơn bạn/);
  assert.equal(el(".taskTop span").textContent.includes("58 credits"), true);
  await act(async () => el("aside button").click());
  await act(async () => el(".saveTerm").click());
  await until(".saveTerm:disabled");
  assert.equal(document.querySelectorAll("dialog[open]").length, 1);
  await act(async () => root.unmount());
});

test("draft sync on async start, stale draft pruning, and error recovery in library", async (t) => {
  const { JSDOM } = await import("jsdom");
  const { window } = new JSDOM("<main></main>", {
    url: "http://localhost/writing/1",
  });
  const base = await serve(t, createApi({}, ":memory:"));
  const native = globalThis.fetch;
  let cookie = "";
  let failMeOnce = false;
  Object.assign(globalThis, {
    window,
    document: window.document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  window.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  globalThis.fetch = async (url, init) => {
    if (failMeOnce && url === "/api/me") {
      failMeOnce = false;
      return new Response("Bad Gateway", { status: 502 });
    }
    const res = await native(base + url, {
      ...init,
      headers: { ...init?.headers, cookie },
    });
    const setCookie = res.headers.get("set-cookie");
    if (setCookie) cookie = setCookie.split(";")[0];
    return res;
  };
  t.after(() => {
    globalThis.fetch = native;
    window.close();
  });

  // Pre-seed a draft for initial attempt & an orphaned draft key for the same exercise
  window.localStorage.setItem("hocmay.sentence.1.1.0.1", "Dear Elena,");
  window.localStorage.setItem("hocmay.sentence.1.0.0.0", "stale draft");
  window.localStorage.setItem("hocmay.sentence.1.2.0.1", "newer draft");

  const { act, createElement } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { Paragraph } = await import("./src/Paragraph.tsx");
  const root = createRoot(document.querySelector("main"));
  const el = (s) => document.querySelector(s);
  async function until(s) {
    for (let i = 0; i < 50 && !el(s); i++)
      await act(async () => new Promise((r) => setTimeout(r, 10)));
    assert.ok(el(s), s);
  }

  await act(async () => root.render(createElement(Paragraph)));
  await until("textarea");
  // Synced draft once attempt became available asynchronously
  assert.equal(el("textarea").value, "Dear Elena,");

  // Submit and confirm stale draft keys are pruned
  await act(async () => el(".gold").click());
  await until(".continueSentence");
  assert.equal(window.localStorage.getItem("hocmay.sentence.1.0.0.0"), null);
  assert.equal(window.localStorage.getItem("hocmay.sentence.1.1.0.1"), null);
  assert.equal(
    window.localStorage.getItem("hocmay.sentence.1.2.0.1"),
    "newer draft",
  );
  await act(async () => root.unmount());

  // Navigate to Library with a transient non-JSON 502 on /api/me
  window.history.replaceState(null, "", "/writing/beginner/email");
  failMeOnce = true;
  const libRoot = createRoot(document.querySelector("main"));
  await act(async () => libRoot.render(createElement(Paragraph)));
  await until('dialog[aria-label="Đã xảy ra lỗi"]');
  assert.match(el('dialog [role="alert"]').textContent, /sự cố/);
  await act(async () => el('dialog button[aria-label="Đóng"]').click());
  // Retry button appears instead of blank page
  await until(".pwEmpty button");
  await act(async () => el(".pwEmpty button").click());
  await until(".exercise");
  // Chip class is on the <small> badge, matching In Progress state
  assert.ok(el(".exercise small.chipProgress"));
  // Pager accessibility labels & aria-current
  assert.ok(el('.pager button[aria-label="Trang trước"]'));
  assert.ok(el('.pager button[aria-current="page"]'));
  // Live search filters immediately and empty state offers filter reset
  await act(async () => {
    Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value",
    ).set.call(el('input[type="search"]'), "zzzz-no-match");
    el('input[type="search"]').dispatchEvent(
      new window.Event("input", { bubbles: true }),
    );
  });
  await until(".pwEmpty button");
  await act(async () => el(".pwEmpty button").click());
  await until(".exercise");
  await act(async () => libRoot.unmount());
});

test("free Writing handles malformed journal, aria-pressed filters, and Ctrl+Enter submit", async (t) => {
  const { JSDOM } = await import("jsdom");
  const { window } = new JSDOM("<main></main>", {
    url: "http://localhost/writing/free",
  });
  Object.assign(globalThis, {
    window,
    document: window.document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  window.scrollTo = () => {};
  const nativeRaf = globalThis.requestAnimationFrame;
  window.requestAnimationFrame = globalThis.requestAnimationFrame = (fn) =>
    fn();
  t.after(() => {
    globalThis.requestAnimationFrame = nativeRaf;
    window.close();
  });

  const { act, createElement, useState } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { Writing } = await import("./src/Writing.tsx");

  function Harness() {
    const [journal, setJournal] = useState({
      cat: { draft: null, attempts: "invalid" },
    });
    return createElement(Writing, { journal, save: setJournal });
  }

  const root = createRoot(document.querySelector("main"));
  await act(async () => root.render(createElement(Harness)));
  assert.equal(
    document.querySelector('.filters button[aria-pressed="true"]').textContent,
    "Tất cả",
  );
  await act(async () => document.querySelector(".shelf button").click());
  const ta = document.querySelector("textarea");
  assert.equal(ta.value, "");
  await act(async () => {
    Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype,
      "value",
    ).set.call(ta, "i is happy.");
    ta.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
  await act(async () => {
    ta.dispatchEvent(
      new window.KeyboardEvent("keydown", {
        key: "Enter",
        ctrlKey: true,
        bubbles: true,
      }),
    );
  });
  assert.match(document.querySelector(".report").textContent, /Chủ ngữ I/);
  // History keeps submitted text accessible while deferring nested Feedback render
  assert.equal(document.querySelectorAll(".history .report").length, 0);
  assert.match(document.querySelector(".history").textContent, /i is happy/);
  await act(async () => root.unmount());
});
