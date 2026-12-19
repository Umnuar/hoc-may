import { site, appPath, apiFetch } from "./site";
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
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
  "Câu đơn giản, từ cơ bản",
  "Câu phức, từ vựng đa dạng",
  "Văn bản sâu, từ học thuật",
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
const allTerms: Term[] = [
  ...new Map(catalog.flatMap((x) => x.vocab).map((v) => [v.term, v])).values(),
];

const DRAFT_PREFIX = "hocmay.sentence.";

function todayVN(date = new Date()) {
  return date.toLocaleDateString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" });
}

function chain(days: string[]) {
  if (!days.length) return 0;
  const set = new Set(days);
  const d = new Date();
  if (!set.has(todayVN(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(todayVN(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

function readDraft(key: string): string | undefined {
  if (!key) return undefined;
  try {
    return window.localStorage.getItem(key) ?? undefined;
  } catch {
    return undefined;
  }
}

function pruneDrafts(exerciseId: number, current: Profile["attempts"][number]) {
  try {
    const prefix = DRAFT_PREFIX + exerciseId + ".";
    const stale: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (!k?.startsWith(prefix)) continue;
      const parts = /^(\d+)\.\d+\.(\d+)$/.exec(k.slice(prefix.length));
      if (!parts) continue;
      const count = Number(parts[1]),
        version = Number(parts[2]);
      // Another tab may already be working on a newer attempt.
      if (
        count < current.count ||
        (count === current.count && version < current.version)
      )
        stale.push(k);
    }
    for (const k of stale) window.localStorage.removeItem(k);
  } catch {}
}

function saveDraft(
  exerciseId: number,
  key: string,
  value: string,
  current: Profile["attempts"][number],
): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    pruneDrafts(exerciseId, current);
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }
}

function statusChip(st: string) {
  if (st === "Completed") return "chipDone";
  if (st === "In Progress") return "chipProgress";
  if (st === "Not Started") return "chipDraft";
  return "";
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
    const prev = document.activeElement as HTMLElement | null;
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => {
      if (dialog?.open) dialog.close();
      if (prev && document.contains(prev)) prev.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="pwModal"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close?.();
      }}
      onClick={(e) => {
        if (close && e.target === ref.current) close();
      }}
    >
      <div className="pwRow pwModalHead">
        <h2>{title}</h2>
        {close && (
          <button
            type="button"
            className="iconBtn"
            aria-label="Đóng"
            onClick={close}
          >
            <X aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="pwModalBody">{children}</div>
      {close && (
        <div className="pwModalFoot">
          <button type="button" className="primary" onClick={close}>
            Đóng
          </button>
        </div>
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
          <small>WRITING · VIỆT → ANH</small>
          <h1>Luyện viết câu</h1>
          <p>Dịch từng câu và nhận góp ý ngay khi viết.</p>
        </div>
        <img src={site("/study.svg")} alt="" aria-hidden="true" />
      </div>
      <h2>Chọn trình độ</h2>
      <div className="pwGrid">
        {[Sprout, Star, Crown].map((Icon, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={level === i}
            className={"paper tile " + ["level-a", "level-b", "level-c"][i]}
            onClick={() => set(i)}
          >
            <i aria-hidden="true">
              <Icon />
            </i>
            <strong>{levels[i]}</strong>
            <span>{info[i]}</span>
            <b>{["15–20", "20–30", "30–40"][i]} phút/bài</b>
            {level === i && <Check className="tick" aria-hidden="true" />}
          </button>
        ))}
      </div>
      <h2>Chọn thể loại</h2>
      <div className="pwGrid">
        {types.map((Icon, k) => (
          <a className="paper pwKind" key={k} href={site(path(level, k))}>
            <Icon aria-hidden="true" />
            <div>
              <strong>{kinds[k]}</strong>
              <span>{descriptions[k]}</span>
            </div>
            <ChevronRight aria-hidden="true" />
          </a>
        ))}
      </div>
    </>
  );
}

function Library({ l, k, user }: { l: number; k: number; user: Profile }) {
  const [query, setQuery] = useState("");
  const [topic, filter] = useState("");
  const [state, choose] = useState("");
  const [page, go] = useState(0);
  const term = query.trim().toLowerCase();

  const items = useMemo(
    () =>
      catalog.filter(
        (e) =>
          e.level === l &&
          e.kind === k &&
          e.title.toLowerCase().includes(term) &&
          (!topic || topic === e.topic) &&
          (!state || state === status(user.attempts[e.id], e.lines.length)),
      ),
    [l, k, term, topic, state, user.attempts],
  );
  const n = Math.ceil(items.length / 6);
  const currentPage = n ? Math.min(page, n - 1) : 0;
  const pageItems = items.slice(currentPage * 6, currentPage * 6 + 6);
  const hasFilter = Boolean(term || topic || state);

  return (
    <>
      <div className="pwRow">
        <h2>
          {levels[l]} · {kinds[k]}
        </h2>
        <form
          className="pwTools"
          onSubmit={(ev) => {
            ev.preventDefault();
            go(0);
          }}
        >
          <label>
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              aria-label="Tìm bài theo tiêu đề"
              placeholder="Tìm tiêu đề…"
              value={query}
              onChange={(ev) => {
                setQuery(ev.target.value);
                go(0);
              }}
            />
          </label>
          <select
            aria-label="Lọc theo chủ đề"
            value={topic}
            onChange={(ev) => {
              filter(ev.target.value);
              go(0);
            }}
          >
            <option value="">Tất cả chủ đề</option>
            {topics.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <select
            aria-label="Lọc theo trạng thái"
            value={state}
            onChange={(ev) => {
              choose(ev.target.value);
              go(0);
            }}
          >
            <option value="">Tất cả trạng thái</option>
            {states.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </form>
      </div>
      <div className="pwGrid two">
        {pageItems.map((e) => {
          const a = user.attempts[e.id];
          const st = status(a, e.lines.length);
          const text = e.lines.map((x) => x[0]).join(" ");
          return (
            <div className="paper exercise" key={e.id}>
              <div className="pwRow">
                <strong title={e.title}>{e.title}</strong>
                <small className={statusChip(st)}>{st}</small>
              </div>
              <p>{text}</p>
              <span>
                {e.topic}
                {a
                  ? ` · Lần ${a.count} · ${new Date(a.last).toLocaleDateString("vi-VN")}`
                  : ` · ${e.lines.length} câu`}
              </span>
              <a className="gold" href={site(home + "/" + e.id)}>
                {a ? "Tiếp tục" : "Bắt đầu"}{" "}
                <ChevronRight size={17} aria-hidden="true" />
              </a>
            </div>
          );
        })}
      </div>
      {!items.length ? (
        <div className="pwEmpty">
          <p>Không tìm thấy bài phù hợp.</p>
          {hasFilter && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                filter("");
                choose("");
                go(0);
              }}
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      ) : (
        <div className="pwRow pager" role="navigation" aria-label="Phân trang">
          <span>
            {1 + currentPage * 6}–
            {Math.min(items.length, 6 * (currentPage + 1))} / {items.length} bài
          </span>
          <div>
            <button
              type="button"
              aria-label="Trang trước"
              disabled={!currentPage}
              onClick={() => go(currentPage - 1)}
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            {Array.from({ length: n }, (_, i) => (
              <button
                type="button"
                key={i}
                aria-current={currentPage === i ? "page" : undefined}
                className={currentPage === i ? "active" : ""}
                onClick={() => go(i)}
              >
                {i + 1}
              </button>
            ))}
            <button
              type="button"
              aria-label="Trang sau"
              disabled={currentPage + 1 >= n}
              onClick={() => go(currentPage + 1)}
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

type Action = (
  url: string,
  body?: object,
  options?: { blocking?: boolean },
) => Promise<Profile | undefined>;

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
  const [savingTerm, setSavingTerm] = useState<string | null>(null);
  const savedSet = useMemo(() => new Set(user.saved), [user.saved]);

  useEffect(() => {
    return () => {
      try {
        window.speechSynthesis?.cancel();
      } catch {}
    };
  }, []);

  return (
    <>
      {error && <p role="alert">{error}</p>}
      <div className="pwGrid two">
        {terms.map((v) => {
          const pos = v.example.toLowerCase().indexOf(v.term.toLowerCase());
          const saved = savedSet.has(v.term);
          const saving = savingTerm === v.term;
          return (
            <div className="paper" key={v.term}>
              <div className="pwRow termHead">
                <button
                  type="button"
                  aria-label={`Phát âm ${v.term}`}
                  onClick={() => {
                    if (
                      !window.speechSynthesis ||
                      typeof SpeechSynthesisUtterance === "undefined"
                    )
                      return set("Trình duyệt không hỗ trợ đọc từ.");
                    set("");
                    window.speechSynthesis.cancel();
                    const u = new SpeechSynthesisUtterance(v.term);
                    u.lang = "en-US";
                    u.onerror = () =>
                      set(
                        "Không thể phát âm. Hãy kiểm tra giọng đọc tiếng Anh trên máy.",
                      );
                    window.speechSynthesis.speak(u);
                  }}
                >
                  {v.term} <Volume2 size={17} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="saveTerm"
                  disabled={saved || saving}
                  onClick={async () => {
                    setSavingTerm(v.term);
                    await act(
                      "/vocab/saved",
                      { term: v.term },
                      { blocking: false },
                    );
                    setSavingTerm(null);
                  }}
                >
                  {saved ? "✓ Đã lưu" : saving ? "Đang lưu…" : "+ Lưu từ"}
                </button>
              </div>
              <small>{v.type}</small>
              <p>{v.meaning}</p>
              <div lang="en">
                {pos >= 0 ? (
                  <>
                    {v.example.slice(0, pos)}
                    <em>{v.example.slice(pos, pos + v.term.length)}</em>
                    {v.example.slice(pos + v.term.length)}
                  </>
                ) : (
                  v.example
                )}
              </div>
            </div>
          );
        })}
      </div>
      {!terms.length && <p>Mở Từ điển trong bài để lưu từ vào đây.</p>}
    </>
  );
}

const Feedback = memo(function Feedback({
  r,
  source,
}: {
  r: Result;
  source: string;
}) {
  const parts = useMemo(
    () => diff(r.text, r.suggestion),
    [r.text, r.suggestion],
  );
  return (
    <div className="response">
      <b>
        {r.passed ? "✓ Đã đạt" : "Thử lại"} · Câu {r.index + 1} · {r.mode}
      </b>
      <p className="mutedSource">{source}</p>
      <b>Bạn đã viết</b>
      <p lang="en" className="submittedText">
        {r.text}
      </p>
      <em>{r.mode === "AI" ? "Gợi ý sửa" : "Câu mẫu"}</em>
      <p lang="en">
        {parts.map((part, i) => (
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
      {r.improvements.length > 0 && (
        <>
          <b>Gợi ý cải thiện</b>
          <ul>
            {r.improvements.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </>
      )}
      {r.comment && (
        <>
          <b className="good">Nhận xét</b>
          <p>{r.comment}</p>
        </>
      )}
    </div>
  );
});

function Task({
  e,
  user,
  act,
  busy,
}: {
  e: Exercise;
  user: Profile;
  act: Action;
  busy: boolean;
}) {
  const a = user.attempts[e.id];
  const draftKey = a
    ? `${DRAFT_PREFIX}${e.id}.${a.count}.${a.index}.${a.version}`
    : "";
  const [draft, input] = useState<string | undefined>(() =>
    readDraft(draftKey),
  );
  const [failedSave, warn] = useState(false);
  const [sending, pending] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [startError, setStartError] = useState(false);
  const locked = useRef(false);
  const mounted = useRef(true);
  const lastDraftKey = useRef(draftKey);
  const [reviewVersion, review] = useState<number>();
  const editor = useRef<HTMLTextAreaElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const [dictionary, show] = useState(false),
    [hint, toggle] = useState(false);
  const [sound, audio] = useState(false);
  const ctx = useRef<AudioContext | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      void ctx.current?.close();
    };
  }, []);

  const startExercise = useCallback(
    async (restart = false) => {
      setStartError(false);
      const next = await act(
        "/exercises/" + e.id + "/start",
        restart ? { restart: true } : {},
      );
      if (!mounted.current) return;
      if (!next) {
        if (!restart) setStartError(true);
        return;
      }
      if (restart) {
        pruneDrafts(e.id, next.attempts[e.id]);
        review(undefined);
        input(undefined);
        warn(false);
        queueMicrotask(() => editor.current?.focus());
      }
    },
    [act, e.id],
  );

  useEffect(() => {
    if (!a) void startExercise(false);
  }, [e.id]);

  useEffect(() => {
    if (lastDraftKey.current !== draftKey) {
      lastDraftKey.current = draftKey;
      input(readDraft(draftKey));
      warn(false);
    }
  }, [draftKey]);

  const streak = useMemo(() => chain(user.days), [user.days]);
  const doneToday = useMemo(() => user.days.includes(todayVN()), [user.days]);
  const translatedText = useMemo(
    () =>
      a
        ? a.results
            .filter((v) => v.passed)
            .map((v) => v.text)
            .join(" ")
        : "",
    [a?.results],
  );
  const hintReady = useMemo(
    () =>
      a
        ? a.results.filter((x) => x.index === a.index && !x.passed).length >= 2
        : false,
    [a?.results, a?.index],
  );

  function edit(value: string) {
    input(value);
    if (!draftKey || !a) return;
    warn(!saveDraft(e.id, draftKey, value, a));
  }

  if (!a) {
    return startError && !busy ? (
      <div className="paper pwEmpty">
        <p>Không thể mở bài lúc này.</p>
        <button
          type="button"
          className="primary"
          onClick={() => void startExercise(false)}
        >
          Thử lại
        </button>
      </div>
    ) : (
      <p>Đang mở bài…</p>
    );
  }

  const index = a.index,
    finished = index === e.lines.length;
  const r = a.results.at(-1);
  const reviewing = !!r?.passed && a.version === reviewVersion;
  const activeIndex = reviewing ? r.index : index;
  const previous = r?.index === activeIndex ? r.text : "";
  const text = draft ?? previous;
  const unchanged = !!previous && text.trim() === previous.trim();

  async function submit() {
    if (
      !a ||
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
    const next = await act(
      "/exercises/" + e.id + "/submissions",
      {
        index,
        version: a.version,
        text,
      },
      { blocking: false },
    );
    locked.current = false;
    if (!mounted.current) return;
    pending(false);
    if (!next) return;
    const nextAttempt = next.attempts[e.id];
    if (nextAttempt) pruneDrafts(e.id, nextAttempt);
    input(undefined);
    warn(false);
    if (nextAttempt && nextAttempt.index === index)
      queueMicrotask(() => editor.current?.focus());
    if (nextAttempt && nextAttempt.index > index) review(nextAttempt.version);
    if (sound && ctx.current && nextAttempt && nextAttempt.index > index) {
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
          <Coins size={18} aria-hidden="true" />
          {user.credits} credits · {user.points} điểm
        </span>
        <span>
          {index}/{e.lines.length} câu
        </span>
        <label>
          <input
            type="checkbox"
            role="switch"
            aria-label="Âm báo khi trả lời đúng"
            checked={sound}
            onChange={(ev) => audio(ev.target.checked)}
          />
          Âm báo
        </label>
      </div>
      <progress
        value={index}
        max={e.lines.length}
        aria-label={`Tiến độ: ${index}/${e.lines.length} câu`}
      />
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
            <div className="pwDone">
              <h2>Hoàn thành bài! +10 điểm thưởng</h2>
              <div className="pwRow">
                <a href={site(path(e.level, e.kind))}>Về kho bài</a>
                <button
                  type="button"
                  className="gold"
                  onClick={() => void startExercise(true)}
                >
                  Làm lại
                </button>
              </div>
            </div>
          ) : (
            <>
              <textarea
                lang="en"
                ref={editor}
                readOnly={reviewing || sending}
                aria-label="Dịch câu đang chọn sang tiếng Anh"
                placeholder="Dịch câu đang chọn sang tiếng Anh… (Ctrl+Enter để nộp)"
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
              {text.length >= 450 && !reviewing && (
                <p className="charCount">{text.length}/600 ký tự</p>
              )}
              <div className="pwRow taskActions">
                <a href={site(path(e.level, e.kind))}>Quay lại</a>
                {reviewing ? (
                  <button
                    type="button"
                    className="gold continueSentence"
                    onClick={() => {
                      review(undefined);
                      input(undefined);
                      if (!finished)
                        queueMicrotask(() => editor.current?.focus());
                    }}
                  >
                    {finished ? "Xem kết quả" : "Câu tiếp theo"}{" "}
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      title="Mở sau hai lần chưa đạt"
                      disabled={!hintReady}
                      onClick={() => toggle(true)}
                    >
                      <Lightbulb size={18} aria-hidden="true" />
                      Gợi ý
                    </button>
                    <button
                      type="button"
                      className="gold"
                      disabled={
                        sending || !user.credits || !text.trim() || unchanged
                      }
                      onClick={() => void submit()}
                    >
                      {sending
                        ? "Đang chấm…"
                        : previous
                          ? "Nộp lại"
                          : "Nộp bài"}{" "}
                      · 1 <Coins size={18} aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
              {failedSave && (
                <p role="alert">Không thể lưu nháp trên trình duyệt này.</p>
              )}
              {!user.credits && !reviewing && (
                <p role="status" className="retryNote">
                  Đã hết credit hôm nay. Tự động cấp lại vào ngày mai.
                </p>
              )}
              {unchanged && !reviewing && user.credits > 0 && (
                <p className="retryNote">Sửa câu trên rồi nộp lại.</p>
              )}
            </>
          )}
          {r && (
            <button
              type="button"
              className="feedbackLink"
              onClick={() =>
                feedbackRef.current?.scrollIntoView?.({ block: "start" })
              }
            >
              Xem nhận xét câu {r.index + 1} ↓
            </button>
          )}
          <p className="explain">
            {user.mode === "AI"
              ? "Chấm bằng AI"
              : "Đối chiếu mẫu (chưa kết nối AI)"}{" "}
            · 60 credit/ngày · +5 điểm/câu đạt.
          </p>
          {index > 0 && (
            <div className="translated">
              <b>Đoạn đã dịch</b>
              <p lang="en">{translatedText}</p>
            </div>
          )}
          {a.results.length > 0 && (
            <details
              open={historyOpen}
              onToggle={(ev) => setHistoryOpen(ev.currentTarget.open)}
            >
              <summary>Lịch sử nộp ({a.results.length})</summary>
              {historyOpen &&
                a.results
                  .slice()
                  .reverse()
                  .map((v, i) => (
                    <Feedback
                      key={`${v.index}-${a.results.length - i}`}
                      r={v}
                      source={e.lines[v.index][0]}
                    />
                  ))}
            </details>
          )}
        </section>
        <aside>
          <div className="pwGrid two">
            <button
              type="button"
              className="paper"
              disabled={sending}
              onClick={() => show(true)}
            >
              <BookOpen aria-hidden="true" /> Từ điển
            </button>
            <div className="paper accuracy">
              <Target aria-hidden="true" />
              {r ? r.accuracy.toFixed(0) + "% " : ""}
              {r?.mode === "Mẫu" ? "Khớp mẫu" : "Độ chính xác"}
            </div>
          </div>
          <div
            className="paper feedbackPanel"
            id="feedback"
            ref={feedbackRef}
            aria-live="polite"
          >
            <h3>
              {r?.passed && !reviewing && !finished
                ? "Nhận xét câu trước"
                : "Nhận xét"}
            </h3>
            {r ? (
              <Feedback r={r} source={e.lines[r.index][0]} />
            ) : (
              <p className="emptyNote">
                Dịch câu đang chọn rồi nhấn Nộp bài để nhận góp ý.
              </p>
            )}
          </div>
          <div className="paper streakBar">
            <div className="pwRow">
              <span>
                <Flame color="#ef823d" aria-hidden="true" />
                {streak} ngày liên tiếp
              </span>
              <span>
                <Lightbulb color="#c4911e" aria-hidden="true" />
                {doneToday ? "✓ Đạt hôm nay" : "○ Chưa xong hôm nay"}
              </span>
            </div>
          </div>
        </aside>
      </div>
      {dictionary && (
        <Modal title="Từ điển" close={() => show(false)}>
          <Dictionary terms={e.vocab} user={user} act={act} />
        </Modal>
      )}
      {hint && !finished && (
        <Modal title="Gợi ý" close={() => toggle(false)}>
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
  legacy?: ReactNode;
  onDays?: (days: string[]) => void;
}) {
  const [user, set] = useState<Profile>();
  const [busy, wait] = useState(false),
    [error, fail] = useState("");
  const pendingBlocking = useRef(0);
  const onDaysRef = useRef(onDays);
  onDaysRef.current = onDays;

  const [, , part, kind] = appPath().split("/");
  const [vocab, showSaved] = useState(false);
  const old = part === "free";
  const e =
    part && /^\d+$/.test(part)
      ? catalog.find((x) => x.id === Number(part))
      : undefined;
  const l = e?.level ?? levels.findIndex((x) => x.toLowerCase() === part);
  const k = e?.kind ?? kinds.findIndex((_, i) => slug(i) === kind);

  const act: Action = useCallback(async (url, body, options) => {
    const blocking = options?.blocking ?? !url.endsWith("/submissions");
    fail("");
    if (blocking) {
      pendingBlocking.current += 1;
      wait(true);
    }
    try {
      const signal =
        typeof AbortSignal?.timeout === "function"
          ? AbortSignal.timeout(40000)
          : undefined;
      const res = await apiFetch(
        "/api" + url,
        body
          ? {
              signal,
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body),
            }
          : { signal },
      );
      let data: (Profile & { error?: string }) | null = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }
      if (!res.ok) {
        fail(
          data?.error ||
            (res.status >= 500
              ? "Máy chủ Writing đang gặp sự cố. Hãy thử lại sau."
              : "Không thể xử lý yêu cầu. Hãy thử lại."),
        );
        return;
      }
      if (!data) {
        fail("Phản hồi từ máy chủ không hợp lệ. Hãy thử lại.");
        return;
      }
      set(data);
      onDaysRef.current?.(data.days);
      return data;
    } catch (err) {
      const isTimeout =
        err instanceof Error &&
        (err.name === "TimeoutError" || err.name === "AbortError");
      fail(
        isTimeout
          ? "Yêu cầu quá thời gian chờ. Hãy thử lại."
          : "Không kết nối được máy chủ Writing. Hãy thử lại.",
      );
    } finally {
      if (blocking) {
        pendingBlocking.current = Math.max(0, pendingBlocking.current - 1);
        if (pendingBlocking.current === 0) wait(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!old && l >= 0) void act("/me");
  }, [old, l, act]);

  const savedTerms = useMemo(() => {
    if (!user) return [];
    const saved = new Set(user.saved);
    return allTerms.filter((v) => saved.has(v.term));
  }, [user?.saved]);

  return (
    <div className="pw">
      <div className="pwRow crumbs" role="navigation" aria-label="Đường dẫn">
        <div className="crumbTrail">
          <a href={site(home)}>Writing</a>
          {l >= 0 && k >= 0 && (
            <>
              <span aria-hidden="true">/</span>
              <span>{levels[l]}</span>
              <span aria-hidden="true">/</span>
              <a href={site(path(l, k))}>{kinds[k]}</a>
            </>
          )}
        </div>
        <div className="crumbActions">
          <a href={site("/writing/free")}>Viết cả đoạn</a>
          {!old && (
            <button
              type="button"
              onClick={() => {
                showSaved(true);
                if (!user) void act("/me");
              }}
            >
              <Bookmark size={15} aria-hidden="true" /> Từ đã lưu
            </button>
          )}
        </div>
      </div>
      {vocab && user && !busy && !error && (
        <Modal title="Từ đã lưu" close={() => showSaved(false)}>
          {savedTerms.length ? (
            <Dictionary terms={savedTerms} user={user} act={act} />
          ) : (
            <p>Chưa có từ nào được lưu.</p>
          )}
        </Modal>
      )}
      {old ? (
        legacy
      ) : l >= 0 && k >= 0 ? (
        user ? (
          e ? (
            <Task e={e} user={user} act={act} busy={busy} />
          ) : (
            <Library l={l} k={k} user={user} />
          )
        ) : !busy ? (
          <div className="paper pwEmpty">
            <p>Chưa tải được dữ liệu luyện viết.</p>
            <button
              type="button"
              className="primary"
              onClick={() => void act("/me")}
            >
              Thử lại
            </button>
          </div>
        ) : null
      ) : (
        <Picker />
      )}
      {busy && (
        <Modal title="Đang tải…">
          <p role="status">Đang xử lý…</p>
        </Modal>
      )}
      {error && (
        <Modal title="Đã xảy ra lỗi" close={() => fail("")}>
          <p role="alert">{error}</p>
          <button type="button" onClick={() => window.location.reload()}>
            Tải lại trang
          </button>
        </Modal>
      )}
    </div>
  );
}
