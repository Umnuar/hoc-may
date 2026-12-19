import { site } from "./site";
import { useState } from "react";
import {
  Layers,
  NotebookPen,
  ClipboardCheck,
  RotateCcw,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { subjects, type Lesson } from "./content";
import {
  questions,
  shuffle,
  check,
  mark,
  schedule,
  type Review,
  type Question,
} from "./review";
type Props = {
  items: Lesson[];
  review: Review;
  save: (r: Review, success: boolean) => void;
};
const modes = ["Thẻ ghi nhớ", "Tự điền đáp án", "Kiểm tra nhanh", "Sổ câu sai"];
export function Practice({ items, review, save }: Props) {
  const [mode, setMode] = useState(-1);
  const [deck, setDeck] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [value, type] = useState("");
  const [front, flip] = useState(true);
  const [feedback, show] = useState(false);
  const all = items.flatMap(questions);
  const today = new Date().toLocaleDateString("sv-SE");
  const due = all.filter(
    (q) => !review.cards[q.id] || review.cards[q.id].due <= today,
  );
  const wrong = all.filter((q) => review.wrong.includes(q.id));
  const written = all.filter((q) => !q.choices.length);
  const index = answers.length;
  const q = deck[index];
  const cards = mode === 0;
  const exam = mode === 2;
  function begin(i: number, list: Question[]) {
    setMode(i);
    setDeck(shuffle(list));
    setAnswers([]);
    reset();
  }
  function reset() {
    type("");
    flip(true);
    show(false);
  }
  function next(a: string) {
    setAnswers([...answers, a]);
    reset();
  }
  function submit(a: string) {
    if (!a.trim() || feedback) return;
    const right = check(q, a);
    if (exam) {
      if (index === deck.length - 1) {
        const results = [...answers, a];
        save(
          deck.reduce(
            (r, item, i) => mark(r, item.id, check(item, results[i])),
            review,
          ),
          deck.some((item, i) => check(item, results[i])),
        );
      }
      next(a);
    } else {
      save(mark(review, q.id, right), right);
      type(a);
      show(true);
    }
  }
  function rate(known: boolean) {
    save(schedule(review, q.id, known), false);
    next(known ? "yes" : "no");
  }
  const score = answers.filter((a, i) =>
    cards ? a === "yes" : check(deck[i], a),
  ).length;
  const missed = deck
    .slice(0, index)
    .filter((item, i) =>
      cards ? answers[i] === "no" : !check(item, answers[i]),
    );
  if (mode < 0)
    return (
      <>
        <div className="coach">
          <img src={site("/may.svg")} alt="Mèo Mây" />
          <div>
            <strong>Mây gợi ý</strong>
            <p>
              {wrong.length
                ? "Cùng sửa " +
                  wrong.length +
                  " câu sai trước khi học tiếp nhé!"
                : due.length
                  ? "Có " +
                    due.length +
                    " thẻ mới hoặc đến hạn. Thử nhớ đáp án trước khi lật thẻ nhé!"
                  : "Bạn đã ôn hết thẻ hôm nay. Thử một bài kiểm tra nhé!"}
            </p>
          </div>
        </div>
        <div className="modes">
          {[Layers, NotebookPen, ClipboardCheck, RotateCcw].map((Icon, i) => {
            const list = [
              due.length ? due : all,
              written,
              shuffle(all).slice(0, 6),
              wrong,
            ][i];
            return (
              <button
                key={i}
                disabled={!list.length}
                onClick={() => begin(i, list)}
              >
                <Icon size={28} />
                <strong>{modes[i]}</strong>
                <span>
                  {
                    [
                      due.length
                        ? due.length + " thẻ mới hoặc đến hạn"
                        : "Ôn lại toàn bộ thẻ",
                      written.length + " câu tự nhập · Giải thích ngay",
                      list.length + " câu ngẫu nhiên · Chấm cuối bài",
                      wrong.length
                        ? wrong.length + " câu cần sửa"
                        : "Chưa có câu sai",
                    ][i]
                  }
                </span>
              </button>
            );
          })}
        </div>
        <h2>Luyện theo bài</h2>
      </>
    );
  return (
    <section className="session">
      <div className="top">
        <b>{modes[mode]}</b>
        <button onClick={() => setMode(-1)}>Về luyện tập</button>
      </div>
      {!q ? (
        <>
          <img src={site("/may.svg")} className="cat" alt="Mây" />
          <h2>
            {cards ? "Đã nhớ" : "Trả lời đúng"} {score}/{deck.length}
          </h2>
          <p>
            {missed.length
              ? cards
                ? "Thẻ chưa nhớ vẫn nằm trong danh sách cần ôn."
                : "Mây đã lưu các câu cần ôn vào sổ câu sai."
              : "Giỏi lắm! Bạn đã hoàn thành lượt này."}
          </p>
          {!!missed.length && (
            <button
              className="primary"
              onClick={() => begin(cards ? 0 : 3, missed)}
            >
              Ôn lại {missed.length} {cards ? "thẻ" : "câu"}{" "}
              <RotateCcw size={17} />
            </button>
          )}
          {!cards &&
            deck.map((item, i) => (
              <div className="result" key={item.id}>
                <b>
                  {check(item, answers[i]) ? "✓" : "✗"} {item.question}
                </b>
                <p>
                  Bạn chọn “{answers[i]}” · Đáp án đúng “{item.solution}”
                </p>
                {item.reason}
              </div>
            ))}
        </>
      ) : (
        <>
          <progress value={index + 1} max={deck.length} />
          <small>
            {index + 1}/{deck.length} · {subjects[q.lesson.subject]} ·{" "}
            {q.lesson.title}
          </small>
          {cards ? (
            <>
              <button className="flash" onClick={() => flip(!front)}>
                <strong>{front ? q.question : q.solution}</strong>
                {!front && <span>{q.reason}</span>}
                <small>
                  <RefreshCw size={16} /> Chạm để lật thẻ
                </small>
              </button>
              {!front && (
                <div className="ratings">
                  <button onClick={() => rate(false)}>Chưa nhớ</button>
                  <button className="primary" onClick={() => rate(true)}>
                    Đã nhớ · Ôn sau{" "}
                    {[1, 3, 7, 14, 14][review.cards[q.id]?.level ?? 0]} ngày
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <h3>{q.question}</h3>
              {q.choices.length ? (
                q.choices.map((c) => (
                  <button
                    key={c}
                    disabled={feedback}
                    className={
                      "choice " +
                      (value === c ? (check(q, c) ? "yes" : "no") : "")
                    }
                    onClick={() => submit(c)}
                  >
                    {c}
                  </button>
                ))
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submit(value);
                  }}
                >
                  <input
                    disabled={feedback}
                    value={value}
                    onChange={(e) => type(e.target.value)}
                    aria-label="Đáp án"
                    placeholder={
                      q.lesson.subject === "english"
                        ? "Nhập từ hoặc cụm từ"
                        : "Nhập số, không kèm đơn vị"
                    }
                  />
                  {!feedback && (
                    <button disabled={!value.trim()} className="primary">
                      {exam ? "Gửi đáp án" : "Kiểm tra"}
                    </button>
                  )}
                </form>
              )}
              {feedback && (
                <div aria-live="polite">
                  <p>
                    <b>
                      {check(q, value)
                        ? "Chính xác!"
                        : "Đáp án đúng là " + q.solution + "."}
                    </b>{" "}
                    {q.reason}
                  </p>
                  <button className="primary" onClick={() => next(value)}>
                    {index + 1 === deck.length
                      ? "Xem kết quả"
                      : "Câu tiếp theo"}{" "}
                    <ArrowRight size={18} />
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
