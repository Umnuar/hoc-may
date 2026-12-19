import { useState } from "react";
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
function Feedback({ p, text }: { p: Passage; text: string }) {
  const { notes, ideas } = analyze(p, text);
  const missing = ideas.filter((x) => x.missing.length);
  return (
    <section className="report paper" aria-live="polite">
      <h2>Mây đọc bài của bạn</h2>
      <p>
        {notes.length
          ? "Có " + notes.length + " câu bạn nên xem lại."
          : "Mây chưa phát hiện lỗi theo các quy tắc hiện có."}{" "}
        {missing.length
          ? "Có " + missing.length + " ý cần đối chiếu thêm."
          : "Đã tìm thấy các từ khóa chính của cả đoạn."}
      </p>
      <p className="muted">
        Mây kiểm tra một số mẫu ngữ pháp và từ khóa ngay trên máy. Cách dịch
        khác có thể đúng. Mây chưa đánh giá được đầy đủ nghĩa và độ tự nhiên.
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
      {ideas.map(({ vi, en, missing }, i) => (
        <div className="idea" key={vi}>
          <b>
            {i + 1}. {vi}
          </b>
          <p>
            {missing.length
              ? "Bạn đã diễn đạt ý này bằng từ nào? Thử đối chiếu với “" +
                missing.join("”, “") +
                "”."
              : "Đã thấy các từ khóa chính trong bài."}
          </p>
          <details>
            <summary>Xem một cách dịch</summary>
            <p lang="en">{en}</p>
          </details>
        </div>
      ))}
      <details>
        <summary>Bản dịch tham khảo đầy đủ</summary>
        <p lang="en">{p.lines.map((l) => l[1]).join(" ")}</p>
      </details>
    </section>
  );
}
export function Writing({ journal, save }: Props) {
  const [level, filter] = useState("Tất cả");
  const [active, select] = useState<Passage>();
  const [view, setView] = useState<string>();
  const list = passages.filter((p) => level === "Tất cả" || p.level === level);
  function open(p?: Passage) {
    select(p);
    setView(undefined);
    window.scrollTo(0, 0);
  }
  if (!active)
    return (
      <section className="writing">
        <div className="heading">
          <h2>Writing · Việt → Anh</h2>
          <span>
            {passages.filter((p) => journal[p.id]?.attempts.length).length}/
            {passages.length} bài đã nộp
          </span>
        </div>
        <div className="filters">
          <div>
            {["Tất cả", "A2", "B1", "B2"].map((l) => (
              <button
                key={l}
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
            const e = journal[p.id];
            return (
              <button
                key={p.id}
                className={
                  "paper " +
                  { A2: "level-a", B1: "level-b", B2: "level-c" }[p.level]
                }
                onClick={() => open(p)}
              >
                <span>
                  <i>
                    <Feather size={19} />
                  </i>
                  {p.level} · {p.genre}
                </span>
                <strong>{p.title}</strong>
                <span>{p.focus}</span>
                <span>
                  {e?.draft && e.draft !== e.attempts[0]
                    ? "Đang viết"
                    : e?.attempts.length
                      ? "Đã nộp · Viết lại"
                      : p.lines.length + " câu"}{" "}
                  <ArrowRight size={18} />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    );
  const p = active;
  const entry = journal[p.id] ?? { draft: "", attempts: [] };
  const { draft, attempts } = entry;
  const words = draft.trim().split(/\s+/).filter(Boolean).length;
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
      document.querySelector(".report")?.scrollIntoView?.({ block: "start" }),
    );
  }
  return (
    <section className="writing">
      <div className="heading">
        <button onClick={() => open()}>
          <ArrowLeft size={18} />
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
            <BookOpen size={21} />
            Đoạn gốc tiếng Việt
          </h3>
          <p>{p.lines.map((l) => l[0]).join(" ")}</p>
          <details>
            <summary>
              <Lightbulb size={16} /> {p.focus}
            </summary>
            <p>{p.tip}</p>
          </details>
        </div>
        <div className="paper">
          <h3>
            <PenLine size={21} />
            Bản dịch của bạn
          </h3>
          <textarea
            value={draft}
            lang="en"
            spellCheck
            maxLength={5000}
            aria-label="Bản dịch tiếng Anh"
            placeholder="Viết cả đoạn bằng tiếng Anh ở đây…"
            onChange={(e) => {
              store({ ...entry, draft: e.target.value });
              setView(undefined);
            }}
          />
          <div className="send">
            <span>{words} từ</span>
            <button className="primary" disabled={!words} onClick={send}>
              <Send size={16} />
              Nhận xét bài
            </button>
          </div>
        </div>
      </div>
      {view && <Feedback p={p} text={view} />}
      {view && (
        <div className="heading">
          <button
            onClick={() => {
              setView(undefined);
              document.querySelector("textarea")?.focus();
            }}
          >
            <PenLine size={17} />
            Sửa bản dịch
          </button>
          <button
            onClick={() => open(list[(list.indexOf(p) + 1) % list.length])}
          >
            Đề tiếp theo <ArrowRight size={17} />
          </button>
        </div>
      )}
      {!!attempts.length && (
        <details className="paper history">
          <summary>
            <History size={16} /> Các bản đã nộp gần đây ({attempts.length})
          </summary>
          {attempts.map((t, i) => (
            <details key={i}>
              <summary>{i === 0 ? "Bản mới nhất" : "Bản trước · " + i}</summary>
              <p lang="en">{t}</p>
              <Feedback p={p} text={t} />
            </details>
          ))}
        </details>
      )}
    </section>
  );
}
