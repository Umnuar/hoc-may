import { site, appPath, apiFetch } from "./site";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Sprout,
  Star,
  Crown,
  Mail,
  NotebookPen,
  GraduationCap,
  Newspaper,
  BookOpen,
  ChartColumn,
  Coins,
  Volume2,
  Target,
  Lightbulb,
  X,
  ChevronLeft,
  ChevronRight,
  Search,
  Flame,
  Bookmark,
  Check,
} from "lucide-react";
import {
  catalog,
  levels,
  kinds,
  topics,
  slug,
  type Exercise,
  type Term,
} from "./catalog";
import { diff, status, type Profile, type Result } from "./writingModel";
const home = "/writing";
const path = (l: number, k: number) =>
  home + "/" + levels[l].toLowerCase() + "/" + slug(k);
const info = [
  "Câu đơn giản, từ vựng cơ bản",
  "Câu phức hơn, từ vựng đa dạng",
  "Văn bản chuyên sâu, từ vựng học thuật",
];
const descriptions = [
  "Thư cá nhân và công việc",
  "Trải nghiệm và suy ngẫm",
  "Nghị luận và học thuật",
  "Tin tức và tạp chí",
  "Truyện ngắn và tự sự",
  "Báo cáo và nghiên cứu",
];
const types = [
  Mail,
  NotebookPen,
  GraduationCap,
  Newspaper,
  BookOpen,
  ChartColumn,
];
const states = ["New", "Not Started", "In Progress", "Completed"];
function chain(days: string[]) {
  const d = new Date();
  const exists = () =>
    days.includes(
      d.toLocaleDateString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }),
    );
  if (!exists()) d.setDate(d.getDate() - 1);
  let n = 0;
  while (exists()) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close?: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    return () => ref.current?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="pwModal"
      onCancel={(e) => {
        e.preventDefault();
        close?.();
      }}
      aria-label={title}
    >
      <div className="pwRow">
        <h2>{title}</h2>
        {close && (
          <button aria-label="Đóng" onClick={close}>
            <X />
          </button>
        )}
      </div>
      {children}
      {close && (
        <button className="primary" onClick={close}>
          Close
        </button>
      )}
    </dialog>
  );
}
function Picker() {
  const [level, set] = useState(0);
  return (
    <>
      <div className="pwBanner">
        <div>
          <small>WRITING　/　VIỆT → ANH</small>
          <h1>Paragraph Writing</h1>Dịch từng câu cùng Mây và nhận góp ý ngay
          khi viết.
        </div>
        <img src={site("/study.svg")} alt="Mây đang học" />
      </div>
      <h2>Choose Your Level</h2>
      <div className="pwGrid">
        {[Sprout, Star, Crown].map((Icon, i) => (
          <button
            key={i}
            aria-pressed={level === i}
            className={"paper tile " + ["level-a", "level-b", "level-c"][i]}
            onClick={() => set(i)}
          >
            <i>
              <Icon />
            </i>
            <strong>{levels[i]}</strong>
            <span>{info[i]}</span>
            <b>{["15–20", "20–30", "30–40"][i]} phút/bài</b>
            {level === i && <Check className="tick" />}
          </button>
        ))}
      </div>
      <h2>Select Content Type</h2>
      <div className="pwGrid">
        {types.map((Icon, k) => (
          <a className="paper pwKind" key={k} href={site(path(level, k))}>
            <Icon />
            <div>
              <strong>{kinds[k]}</strong>
              <span>{descriptions[k]}</span>
            </div>
            <ChevronRight />
          </a>
        ))}
      </div>
    </>
  );
}
function Library({ l, k, user }: { l: number; k: number; user: Profile }) {
  const [query, search] = useState(""),
    [term, apply] = useState(""),
    [topic, filter] = useState(""),
    [state, choose] = useState("");
  const [page, go] = useState(0);
  const items = catalog.filter(
    (e) =>
      e.level === l &&
      e.kind === k &&
      e.title.toLowerCase().includes(term) &&
      (!topic || topic === e.topic) &&
      (!state || state === status(user.attempts[e.id], e.lines.length)),
  );
  const n = Math.ceil(items.length / 6);
  return (
    <>
      <div className="pwRow">
        <h2>Available Exercises</h2>
        <form
          className="pwTools"
          onSubmit={(ev) => {
            ev.preventDefault();
            apply(query.trim().toLowerCase());
            go(0);
          }}
        >
          <label>
            <Search size={17} />
            <input
              type="search"
              placeholder="Search by title"
              value={query}
              onChange={(ev) => {
                search(ev.target.value);
                if (!ev.target.value) {
                  apply("");
                  go(0);
                }
              }}
            />
          </label>
          <select
            aria-label="Filter Topic"
            value={topic}
            onChange={(ev) => {
              filter(ev.target.value);
              go(0);
            }}
          >
            <option value="">All topics</option>
            {topics.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <select
            aria-label="Filter Status"
            value={state}
            onChange={(ev) => {
              choose(ev.target.value);
              go(0);
            }}
          >
            <option value="">All statuses</option>
            {states.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </form>
      </div>
      <div className="pwGrid two">
        {items.slice(page * 6, page * 6 + 6).map((e) => {
          const a = user.attempts[e.id];
          const text = e.lines.map((x) => x[0]).join(" ");
          return (
            <div
              className={
                "paper exercise" +
                (a
                  ? a.count > a.results.length
                    ? " chipDraft"
                    : status(a, e.lines.length) === "Completed"
                      ? " chipDone"
                      : " chipProgress"
                  : "")
              }
              key={e.id}
            >
              <div className="pwRow">
                <strong title={e.title}>{e.title}</strong>
                <small>{status(a, e.lines.length)}</small>
              </div>
              <b>Attempt: {a?.count ?? 0}</b>
              <p>
                {text.slice(0, 120)}
                {text.length > 120 ? "…" : ""}
              </p>
              <span>
                {e.topic} ·{" "}
                {a ? new Date(a.last).toLocaleString("vi-VN") : "Never"}
              </span>
              <a className="gold" href={site(home + "/" + e.id)}>
                Start Exercise <ChevronRight size={17} />
              </a>
            </div>
          );
        })}
      </div>
      {!items.length ? (
        <p>Không tìm thấy bài phù hợp.</p>
      ) : (
        <div className="pwRow pager">
          <span>
            Displaying items {1 + page * 6}–
            {Math.min(items.length, 6 * (page + 1))} of {items.length} in total
          </span>
          <div>
            <button disabled={!page} onClick={() => go(page - 1)}>
              <ChevronLeft />
            </button>
            {Array.from({ length: n }, (_, i) => (
              <button
                key={i}
                className={page === i ? "active" : ""}
                onClick={() => go(i)}
              >
                {i + 1}
              </button>
            ))}
            <button disabled={page + 1 >= n} onClick={() => go(page + 1)}>
              <ChevronRight />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
type Action = (url: string, body?: object) => Promise<Profile | undefined>;
function Dictionary({
  terms,
  user,
  act,
}: {
  terms: Term[];
  user: Profile;
  act: Action;
}) {
  const [error, set] = useState("");
  return (
    <>
      {error && <p role="alert">{error}</p>}
      <div className="pwGrid two">
        {terms.map((v) => {
          const pos = v.example.toLowerCase().indexOf(v.term.toLowerCase());
          const saved = user.saved.includes(v.term);
          return (
            <div className="paper" key={v.term}>
              <div className="pwRow">
                <button
                  onClick={() => {
                    if (!window.speechSynthesis)
                      return set("Trình duyệt không hỗ trợ đọc từ.");
                    const u = new SpeechSynthesisUtterance(v.term);
                    u.lang = "en-US";
                    u.onerror = () =>
                      set(
                        "Không thể phát âm. Hãy kiểm tra giọng đọc tiếng Anh trên máy.",
                      );
                    window.speechSynthesis.speak(u);
                  }}
                >
                  {v.term} <Volume2 size={17} />
                </button>
                <button
                  className="saveTerm"
                  disabled={saved}
                  onClick={() => act("/vocab/saved", { term: v.term })}
                >
                  {saved ? "✓ Saved" : "+ Add to List"}
                </button>
              </div>
              <small>{v.type}</small>
              <p>{v.meaning}</p>
              <div lang="en">
                {v.example.slice(0, pos)}
                <em>{v.example.slice(pos, pos + v.term.length)}</em>
                {v.example.slice(pos + v.term.length)}
              </div>
            </div>
          );
        })}
      </div>
      {!terms.length && <p>Mở Dictionary trong bài để lưu từ vào đây.</p>}
    </>
  );
}
function Feedback({ r, source }: { r: Result; source: string }) {
  return (
    <div className="response">
      <b>
        {r.passed ? "✓ Đã đạt" : "Thử lại nhé"} · Câu {r.index + 1} · {r.mode}
      </b>
      <p>{source}</p>
      <b>Bạn đã viết</b>
      <p lang="en" className="submittedText">
        {r.text}
      </p>
      <em>{r.mode === "AI" ? "Gợi ý sửa" : "Đối chiếu câu mẫu"}</em>
      <p lang="en">
        {diff(r.text, r.suggestion).map((part, i) => (
          <span key={i}>
            {i && !/^[,.!?;:]/.test(part.value) ? " " : ""}
            {part.type === "add" ? (
              <ins>{part.value}</ins>
            ) : part.type === "remove" ? (
              <del>{part.value}</del>
            ) : (
              part.value
            )}
          </span>
        ))}
      </p>
      <b>Gợi ý cải thiện</b>
      {r.improvements.length ? (
        <ul>
          {r.improvements.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      ) : (
        <p>Không có góp ý thêm.</p>
      )}
      <b className="good">Nhận xét</b>
      <p>{r.comment}</p>
    </div>
  );
}
function Task({ e, user, act }: { e: Exercise; user: Profile; act: Action }) {
  const a = user.attempts[e.id];
  const draftKey =
    "hocmay.sentence." +
    e.id +
    "." +
    a?.count +
    "." +
    a?.index +
    "." +
    a?.version;
  const [draft, input] = useState<string | undefined>(() => {
    try {
      return window.localStorage.getItem(draftKey) ?? undefined;
    } catch {
      return undefined;
    }
  });
  const [failedSave, warn] = useState(false);
  const [sending, pending] = useState(false);
  const locked = useRef(false);
  function edit(value: string) {
    input(value);
    try {
      window.localStorage.setItem(draftKey, value);
      warn(false);
    } catch {
      warn(true);
    }
  }
  const [reviewVersion, review] = useState<number>();
  const editor = useRef<HTMLTextAreaElement>(null);
  const [dictionary, show] = useState(false),
    [hint, toggle] = useState(false);
  const [sound, audio] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  useEffect(() => {
    if (!a) void act("/exercises/" + e.id + "/start", {});
    return () => {
      void ctx.current?.close();
    };
  }, []);
  if (!a) return <p>Đang mở bài…</p>;
  const index = a.index,
    finished = index === e.lines.length;
  const r = a.results.at(-1);
  const reviewing = !!r?.passed && a.version === reviewVersion;
  const activeIndex = reviewing ? r.index : index;
  const previous = r?.index === activeIndex ? r.text : "";
  const text = draft ?? previous;
  const unchanged = !!previous && text.trim() === previous.trim();
  const hintReady =
    a.results.filter((x) => x.index === index && !x.passed).length >= 2;
  async function submit() {
    if (
      !text.trim() ||
      unchanged ||
      reviewing ||
      locked.current ||
      !user.credits
    )
      return;
    if (sound && window.AudioContext) {
      ctx.current ??= new AudioContext();
      void ctx.current.resume();
    }
    locked.current = true;
    pending(true);
    const next = await act("/exercises/" + e.id + "/submissions", {
      index,
      version: a.version,
      text,
    });
    locked.current = false;
    pending(false);
    if (!next) return;
    try {
      window.localStorage.removeItem(draftKey);
    } catch {}
    input(undefined);
    warn(false);
    if (next.attempts[e.id].index === index)
      queueMicrotask(() => editor.current?.focus());
    if (next.attempts[e.id].index > index) review(next.attempts[e.id].version);
    if (sound && ctx.current && next.attempts[e.id].index > index) {
      const c = ctx.current,
        o = c.createOscillator(),
        g = c.createGain();
      o.frequency.value = 660;
      o.frequency.setValueAtTime(880, c.currentTime + 0.1);
      g.gain.value = 0.07;
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.35);
      o.connect(g).connect(c.destination);
      o.start();
      o.stop(c.currentTime + 0.36);
    }
  }
  return (
    <>
      <div className="pwRow taskTop">
        <h2>{e.title}</h2>
        <span>
          <Coins size={18} />
          {user.credits} credits · {user.points} points
        </span>
        <span>
          Progress: {index}/{e.lines.length} sentences
        </span>
        <label>
          <input
            type="checkbox"
            role="switch"
            checked={sound}
            onChange={(ev) => audio(ev.target.checked)}
          />
          Âm báo khi trả lời đúng
        </label>
      </div>
      <progress value={index} max={e.lines.length} />
      <div className="workbench">
        <section className="paper">
          <div className="source">
            {e.lines.map(([vi], i) => (
              <span
                key={i}
                aria-current={activeIndex === i ? "step" : undefined}
              >
                {vi}
                {e.kind === 0 && (i === 0 || i >= e.lines.length - 3) ? (
                  <br />
                ) : (
                  " "
                )}
              </span>
            ))}
          </div>
          {finished && !reviewing ? (
            <>
              <h2>Hoàn thành bài! +10 điểm thưởng</h2>
              <div className="pwRow">
                <a href={site(path(e.level, e.kind))}>Về kho bài</a>
                <button
                  className="gold"
                  onClick={() =>
                    act("/exercises/" + e.id + "/start", { restart: true })
                  }
                >
                  Làm lại
                </button>
              </div>
            </>
          ) : (
            <>
              <textarea
                lang="en"
                ref={editor}
                readOnly={reviewing || sending}
                aria-label="Dịch câu màu hồng"
                placeholder="Enter your English translation here... (Only highlighted sentence)"
                value={text}
                maxLength={600}
                onChange={(ev) => edit(ev.target.value)}
                onKeyDown={(ev) => {
                  if (
                    (ev.ctrlKey || ev.metaKey) &&
                    ev.key === "Enter" &&
                    !ev.nativeEvent.isComposing
                  ) {
                    ev.preventDefault();
                    void submit();
                  }
                }}
              />
              <div className="pwRow">
                <a href={site(path(e.level, e.kind))}>Quay lại</a>
                {reviewing ? (
                  <button
                    className="gold continueSentence"
                    onClick={() => {
                      review(undefined);
                      input(undefined);
                      if (!finished)
                        queueMicrotask(() => editor.current?.focus());
                    }}
                  >
                    {finished ? "Xem kết quả" : "Câu tiếp theo"}{" "}
                    <ChevronRight size={18} />
                  </button>
                ) : (
                  <>
                    <button
                      title="Mở sau hai lần chưa đạt"
                      disabled={!hintReady}
                      onClick={() => toggle(true)}
                    >
                      <Lightbulb size={18} />
                      Hint
                    </button>
                    <button
                      className="gold"
                      disabled={
                        sending || !user.credits || !text.trim() || unchanged
                      }
                      onClick={submit}
                    >
                      {sending
                        ? "Đang chấm…"
                        : previous
                          ? "Nộp lại"
                          : "Nộp bài"}{" "}
                      · 1 <Coins size={18} />
                    </button>
                  </>
                )}
              </div>
              {failedSave && (
                <p role="alert">Không thể lưu nháp trên trình duyệt này.</p>
              )}
              {unchanged && !reviewing && (
                <p className="retryNote">Sửa trực tiếp câu trên để nộp lại.</p>
              )}
            </>
          )}
          {r && (
            <button
              className="feedbackLink"
              onClick={() =>
                document
                  .getElementById("feedback")
                  ?.scrollIntoView({ block: "start" })
              }
            >
              Xem nhận xét câu {r.index + 1} ↓
            </button>
          )}
          <p className="explain">
            {user.mode === "AI"
              ? "Chấm bằng AI. Khi nộp, câu gốc, câu mẫu và bản dịch được gửi tới dịch vụ chấm bài."
              : "Chế độ đối chiếu mẫu, chưa kết nối AI. Tỉ lệ khớp không đánh giá được cách dịch tương đương."}{" "}
            60 credit/ngày. Mỗi câu đạt +5 điểm.
          </p>
          {index > 0 && (
            <div className="translated">
              <b>Đoạn bạn đã dịch</b>
              <p lang="en">
                {a.results
                  .filter((v) => v.passed)
                  .map((v) => v.text)
                  .join(" ")}
              </p>
            </div>
          )}
          {a.results.length > 0 && (
            <details>
              <summary>Lịch sử nộp ({a.results.length})</summary>
              {a.results
                .slice()
                .reverse()
                .map((v, i) => (
                  <Feedback key={i} r={v} source={e.lines[v.index][0]} />
                ))}
            </details>
          )}
        </section>
        <aside>
          <div className="pwGrid two">
            <button
              className="paper"
              disabled={sending}
              onClick={() => show(true)}
            >
              <BookOpen /> Dictionary
            </button>
            <div className="paper accuracy">
              <Target />
              {r ? r.accuracy.toFixed(2) + "% " : ""}
              {r?.mode === "Mẫu" ? "Khớp mẫu" : "Accuracy"}
            </div>
          </div>
          <div className="paper feedbackPanel" id="feedback" aria-live="polite">
            <h3>
              {r?.passed && !reviewing && !finished
                ? "Nhận xét câu trước"
                : "Nhận xét bản dịch"}
            </h3>
            {r ? (
              <Feedback r={r} source={e.lines[r.index][0]} />
            ) : (
              <p>Nhập bản dịch câu màu hồng rồi nhấn Nộp bài để nhận góp ý.</p>
            )}
          </div>
          <div className="paper">
            <h3>Today’s Achievements</h3>
            <div className="pwRow">
              <span>
                <Flame color="#ef823d" />
                {chain(user.days)} Day Streak
              </span>
              <span>
                <Lightbulb color="#c4911e" />
                {user.days.includes(
                  new Date().toLocaleDateString("sv-SE", {
                    timeZone: "Asia/Ho_Chi_Minh",
                  }),
                )
                  ? "✓"
                  : "○"}{" "}
                Bright Mind
              </span>
            </div>
          </div>
        </aside>
      </div>
      {dictionary && (
        <Modal title="Dictionary" close={() => show(false)}>
          <Dictionary terms={e.vocab} user={user} act={act} />
        </Modal>
      )}
      {hint && !finished && (
        <Modal title="Hint" close={() => toggle(false)}>
          <p>
            Thử bắt đầu bằng “
            {e.lines[index][1].split(" ").slice(0, 2).join(" ")}…”
          </p>
        </Modal>
      )}
    </>
  );
}
export function Paragraph({
  legacy,
  onDays,
}: {
  legacy: ReactNode;
  onDays?: (days: string[]) => void;
}) {
  const [user, set] = useState<Profile>();
  const [busy, wait] = useState(false),
    [error, fail] = useState("");
  const [, , part, kind] = appPath().split("/");
  const [vocab, showSaved] = useState(false);
  const old = part === "free";
  const e = catalog.find((x) => x.id === Number(part));
  const l = e?.level ?? levels.findIndex((x) => x.toLowerCase() === part);
  const k = e?.kind ?? kinds.findIndex((_, i) => slug(i) === kind);
  const act: Action = async (url, body) => {
    wait(!url.endsWith("/submissions"));
    try {
      const res = await apiFetch(
        "/api" + url,
        body
          ? {
              signal: AbortSignal.timeout(40000),
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body),
            }
          : { signal: AbortSignal.timeout(40000) },
      );
      const data = await res.json();
      if (!res.ok) {
        fail(data.error);
        return;
      }
      set(data);
      onDays?.(data.days);
      return data;
    } catch {
      fail("Không kết nối được máy chủ Writing. Hãy tải lại trang.");
    } finally {
      wait(false);
    }
  };
  useEffect(() => {
    if (!old && l >= 0) void act("/me");
  }, []);
  const terms = [
    ...new Map(
      catalog.flatMap((x) => x.vocab).map((v) => [v.term, v]),
    ).values(),
  ];
  return (
    <div className="pw">
      <div className="pwRow crumbs">
        <a href={site(home)}>Writing</a>
        {l >= 0 && k >= 0 && (
          <>
            {" "}
            / {levels[l]} / <a href={site(path(l, k))}>{kinds[k]}</a>
          </>
        )}
        <div />
        <a href={site("/writing/free")}>Viết cả đoạn</a>
        {!old && (
          <button
            type="button"
            onClick={() => {
              showSaved(true);
              if (!user) void act("/me");
            }}
          >
            <Bookmark size={15} /> Từ đã lưu
          </button>
        )}
      </div>
      {vocab && user && !busy && !error && (
        <Modal title="Từ đã lưu" close={() => showSaved(false)}>
          {user.saved.length ? (
            <Dictionary
              terms={terms.filter((v) => user.saved.includes(v.term))}
              user={user}
              act={act}
            />
          ) : (
            <p>Chưa có từ nào được lưu.</p>
          )}
        </Modal>
      )}
      {old ? (
        legacy
      ) : l >= 0 && k >= 0 ? (
        user &&
        (e ? (
          <Task e={e} user={user} act={act} />
        ) : (
          <Library l={l} k={k} user={user} />
        ))
      ) : (
        <Picker />
      )}
      {busy && (
        <Modal title="Please wait!">
          <p>Đang xử lý…</p>
        </Modal>
      )}
      {error && (
        <Modal title="An error occurred!" close={() => fail("")}>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Tải lại</button>
        </Modal>
      )}
    </div>
  );
}
