import { memo, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  PenLine,
  Feather,
  Send,
  History,
  Lightbulb,
} from "lucide-react";
import { passages, type Passage } from "./passages";
import { analyze } from "./feedback";

type Entry = { draft: string; attempts: string[] };
export type Journal = Record<string, Entry>;
type Props = { journal: Journal; save: (j: Journal) => void };

function normalizeEntry(raw: Entry | undefined): Entry {
  return {
    draft: typeof raw?.draft === "string" ? raw.draft : "",
    attempts: Array.isArray(raw?.attempts)
      ? raw.attempts.filter((x): x is string => typeof x === "string")
      : [],
  };
}

const Feedback = memo(function Feedback({
  p,
  text,
}: {
  p: Passage;
  text: string;
}) {
  const { notes, ideas } = useMemo(() => analyze(p, text), [p, text]);
  const missing = useMemo(() => ideas.filter((x) => x.missing.length), [ideas]);
  const fullRef = useMemo(() => p.lines.map((l) => l[1]).join(" "), [p.lines]);
  return (
    <section className="report paper" aria-live="polite">
      <h2>Nhận xét bài viết</h2>
      <p>
        {notes.length
          ? `${notes.length} câu nên xem lại`
          : "Chưa thấy lỗi ngữ pháp cơ bản"}{" "}
        ·{" "}
        {missing.length
          ? `${missing.length} ý cần đối chiếu thêm.`
          : "Đủ các từ khóa chính."}
      </p>
      <p className="muted">
        Kiểm tra nhanh trên máy — cách dịch khác vẫn có thể đúng.
      </p>
      {notes.map(({ sentence, i, messages }) => (
        <div key={i} className="note">
          <b>Câu {i + 1}</b>
          <p lang="en">{sentence}</p>
          {messages.map(({ phrase, msg }, n) => (
            <p key={n}>
              {phrase && <mark>{phrase}</mark>} {msg}
            </p>
          ))}
        </div>
      ))}
      <h3>Đối chiếu từng ý</h3>
      {ideas.map(({ vi, en, missing: missed }, i) => (
        <div className="idea" key={vi}>
          <b>
            {i + 1}. {vi}
          </b>
          <p className={missed.length ? "ideaMiss" : "ideaOk"}>
            {missed.length
              ? `Gợi ý từ khóa: “${missed.join("”, “")}”`
              : "✓ Đủ từ khóa chính"}
          </p>
          <details>
            <summary>Xem câu tham khảo</summary>
            <p lang="en">{en}</p>
          </details>
        </div>
      ))}
      <details>
        <summary>Bản dịch tham khảo đầy đủ</summary>
        <p lang="en">{fullRef}</p>
      </details>
    </section>
  );
});

function HistoryAttempt({
  p,
  text,
  index,
}: {
  p: Passage;
  text: string;
  index: number;
}) {
  const [opened, setOpened] = useState(false);
  return (
    <details open={opened} onToggle={(ev) => setOpened(ev.currentTarget.open)}>
      <summary>{index === 0 ? "Bản mới nhất" : `Bản trước · ${index}`}</summary>
      <p lang="en">{text}</p>
      {opened && <Feedback p={p} text={text} />}
    </details>
  );
}

export function Writing({ journal, save }: Props) {
  const [level, filter] = useState("Tất cả");
  const [active, select] = useState<Passage>();
  const [view, setView] = useState<string>();
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const reportAnchorRef = useRef<HTMLDivElement>(null);

  const list = useMemo(
    () => passages.filter((p) => level === "Tất cả" || p.level === level),
    [level],
  );
  const submittedCount = useMemo(
    () =>
      passages.filter((p) => normalizeEntry(journal[p.id]).attempts.length)
        .length,
    [journal],
  );

  function open(p?: Passage) {
    select(p);
    setView(undefined);
    window.scrollTo?.(0, 0);
  }

  if (!active)
    return (
      <section className="writing">
        <div className="heading">
          <h2>Viết cả đoạn · Việt → Anh</h2>
          <span>
            {submittedCount}/{passages.length} bài đã nộp
          </span>
        </div>
        <div className="filters" role="group" aria-label="Lọc theo trình độ">
          <div>
            {["Tất cả", "A2", "B1", "B2"].map((l) => (
              <button
                type="button"
                key={l}
                aria-pressed={l === level}
                className={l === level ? "active" : ""}
                onClick={() => filter(l)}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <div className="shelf">
          {list.map((p) => {
            const e = normalizeEntry(journal[p.id]);
            return (
              <button
                type="button"
                key={p.id}
                className={
                  "paper " +
                  { A2: "level-a", B1: "level-b", B2: "level-c" }[p.level]
                }
                onClick={() => open(p)}
              >
                <span>
                  <i aria-hidden="true">
                    <Feather size={19} />
                  </i>
                  {p.level} · {p.genre}
                </span>
                <strong>{p.title}</strong>
                <span>{p.focus}</span>
                <span>
                  {e.draft && e.draft !== e.attempts[0]
                    ? "Đang viết"
                    : e.attempts.length
                      ? "Đã nộp · Viết lại"
                      : p.lines.length + " câu"}{" "}
                  <ArrowRight size={18} aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    );

  const p = active;
  const entry = normalizeEntry(journal[p.id]);
  const { draft, attempts } = entry;
  const words = draft.trim().split(/\s+/).filter(Boolean).length;
  const sourceText = p.lines.map((l) => l[0]).join(" ");

  function store(e: Entry) {
    save({ ...journal, [p.id]: e });
  }

  function send() {
    if (!draft.trim()) return;
    store({
      draft,
      attempts: [draft, ...attempts.filter((t) => t !== draft)].slice(0, 5),
    });
    setView(draft);
    requestAnimationFrame(() =>
      reportAnchorRef.current?.scrollIntoView?.({ block: "start" }),
    );
  }

  const nextPassage =
    list.length > 0
      ? list[(Math.max(0, list.indexOf(p)) + 1) % list.length]
      : p;

  return (
    <section className="writing">
      <div className="heading">
        <button type="button" onClick={() => open()}>
          <ArrowLeft size={18} aria-hidden="true" />
          Kho đề
        </button>
        <span>
          {p.level} · {p.genre}
        </span>
      </div>
      <h1>{p.title}</h1>
      <div className="desk">
        <div className="paper">
          <h3>
            <BookOpen size={21} aria-hidden="true" />
            Đoạn gốc tiếng Việt
          </h3>
          <p>{sourceText}</p>
          <details>
            <summary>
              <Lightbulb size={16} aria-hidden="true" /> {p.focus}
            </summary>
            <p>{p.tip}</p>
          </details>
        </div>
        <div className="paper">
          <h3>
            <PenLine size={21} aria-hidden="true" />
            Bản dịch của bạn
          </h3>
          <textarea
            ref={editorRef}
            value={draft}
            lang="en"
            spellCheck
            maxLength={5000}
            aria-label="Bản dịch tiếng Anh"
            placeholder="Viết cả đoạn bằng tiếng Anh ở đây… (Ctrl+Enter để nhận xét)"
            onChange={(e) => {
              store({ ...entry, draft: e.target.value });
              setView(undefined);
            }}
            onKeyDown={(e) => {
              if (
                (e.ctrlKey || e.metaKey) &&
                e.key === "Enter" &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                send();
              }
            }}
          />
          <div className="send">
            <span>{words} từ</span>
            <button
              type="button"
              className="primary"
              disabled={!words}
              onClick={send}
            >
              <Send size={16} aria-hidden="true" />
              Nhận xét bài
            </button>
          </div>
        </div>
      </div>
      {view && (
        <div ref={reportAnchorRef}>
          <Feedback p={p} text={view} />
        </div>
      )}
      {view && (
        <div className="heading">
          <button
            type="button"
            onClick={() => {
              setView(undefined);
              editorRef.current?.focus();
            }}
          >
            <PenLine size={17} aria-hidden="true" />
            Sửa bản dịch
          </button>
          <button type="button" onClick={() => open(nextPassage)}>
            Đề tiếp theo <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
      )}
      {!!attempts.length && (
        <details className="paper history">
          <summary>
            <History size={16} aria-hidden="true" /> Bản đã nộp gần đây (
            {attempts.length})
          </summary>
          {attempts.map((t, i) => (
            <HistoryAttempt
              key={`${p.id}-${i}-${t.length}`}
              p={p}
              text={t}
              index={i}
            />
          ))}
        </details>
      )}
    </section>
  );
}
