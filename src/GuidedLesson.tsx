import { useRef, useState } from "react";
import type { Data } from "./App";
import type { BookLesson, Curriculum } from "./curriculum";
import { orderedLessons, promptFor, type LessonProgress } from "./bookPath";
import { ArrowRight, BookOpen, RotateCcw } from "lucide-react";
import { Opening } from "./Opening";
import { dialogue } from "./dialogue";

const steps = ["Khởi động", "Bài giảng", "Ví dụ", "Luyện tập", "Tổng kết"];
const begin = (id: string): LessonProgress => ({
  id,
  step: 0,
  index: 0,
  missed: [],
});

export function GuidedLesson({
  course,
  bookId,
  data,
  update,
  chosen,
  onChoose,
}: {
  course: Curriculum;
  bookId: string;
  data: Data;
  update: (data: Data) => void;
  chosen?: string;
  onChoose: (id: string) => void;
}) {
  const top = useRef<HTMLElement>(null);
  const units = course.units.filter((u) => u.bookId === bookId);
  const path = units.flatMap((u) => orderedLessons(course, u.id));
  const done = Array.isArray(data.bookDone) ? data.bookDone : [];
  const key = (l: BookLesson) => "10/" + course.subject + "/" + l.id;
  const lesson =
    path.find((l) => l.id === (chosen ?? data.lastLesson?.[bookId])) ??
    path.find((l) => !done.includes(key(l))) ??
    path[0];
  if (!lesson) return null;
  const saved = data.bookPath?.[key(lesson)];
  const unit = units.find((u) => u.id === lesson.unitId)!;
  const position = path.indexOf(lesson);
  const questions = lesson.questions;
  const p =
    saved?.id === lesson.id &&
    questions[saved.index] &&
    steps[saved.step] &&
    Array.isArray(saved.missed)
      ? saved
      : begin(lesson.id);
  const { step, index, picked, missed } = p;
  const q = questions[index];
  const correct = picked === q.answer;
  const next =
    path.slice(position + 1).find((l) => !done.includes(key(l))) ??
    path.slice(0, position).find((l) => !done.includes(key(l)));
  const lines =
    step === 1
      ? splitText(lesson.summary, dialogue(lesson.id)?.[1])
      : step === 2
        ? splitText(lesson.example)
        : [];
  const part = Math.min(p.part ?? 0, Math.max(0, lines.length - 1));
  const more = part < lines.length - 1;
  const hint = promptFor(lesson, unit.title, course.subject);
  const intro = dialogue(lesson.id);
  function save(progress: LessonProgress, complete = false, focus = true) {
    update({
      ...data,
      lastBook: { ...data.lastBook, [course.subject]: bookId },
      lastLesson: { ...data.lastLesson, [bookId]: progress.id },
      bookPath: {
        ...data.bookPath,
        ["10/" + course.subject + "/" + progress.id]: progress,
      },
      ...(complete && !done.includes(key(lesson))
        ? { bookDone: [...done, key(lesson)] }
        : {}),
    });
    if (focus) {
      top.current?.focus();
      top.current?.scrollIntoView?.({ block: "start" });
    }
  }
  function advance() {
    save(more ? { ...p, part: part + 1 } : { ...p, part: 0, step: step + 1 });
  }
  function answer(choice: number) {
    if (correct) return;
    const right = choice === q.answer;
    save(
      {
        ...p,
        picked: choice,
        missed: right || missed.includes(index) ? missed : [...missed, index],
      },
      right && index === questions.length - 1,
      false,
    );
  }
  return (
    <section
      className="teacher"
      tabIndex={-1}
      ref={top}
      aria-label="Lộ trình học từng bài"
    >
      <div className="teacherMeta">
        <BookOpen size={17} /> {steps[step]} · {step + 1}/{steps.length}
        {lesson.status === "draft" && (
          <span className="bookCurrent">Học thử</span>
        )}
      </div>
      {step !== 3 && <h3>{lesson.title}</h3>}
      <div className="stepTrack" aria-hidden="true">
        {steps.map((s, i) => (
          <i key={s} className={i <= step ? "filled" : ""} />
        ))}
      </div>
      <div key={lesson.id + step + "-" + index} className="teacherBody">
        {step === 0 && <Opening id={lesson.id} question={intro?.[0] ?? hint} />}
        {lines.length > 0 && (
          <div aria-live="polite">
            {lines.length > 1 && (
              <small>
                Ý {part + 1}/{lines.length}
              </small>
            )}
            <p>{lines[part]}</p>
          </div>
        )}
        {step === 3 && (
          <>
            <small>
              Câu {index + 1}/{questions.length}
            </small>
            <fieldset>
              <legend>{q.prompt}</legend>
              {q.choices.map((choice, j) => (
                <button
                  key={j}
                  disabled={correct}
                  aria-pressed={picked === j}
                  onClick={() => answer(j)}
                >
                  <span className="choiceLetter">
                    {String.fromCharCode(65 + j)}
                  </span>
                  <span>{choice}</span>
                </button>
              ))}
            </fieldset>
            <div role="status">
              {picked !== undefined && (
                <strong>
                  {correct ? "Chính xác!" : "Chưa đúng. Thử lại nhé."}
                </strong>
              )}
            </div>
            {!correct && (
              <details>
                <summary>Gợi ý</summary>
                <Passage text={lesson.summary} />
                <details>
                  <summary>Ví dụ</summary>
                  <Passage text={lesson.example} />
                </details>
              </details>
            )}
            {picked !== undefined && (
              <details>
                <summary>Lời giải</summary>
                <p>{q.explanation}</p>
              </details>
            )}
            {correct && (
              <button
                className="teacherNext"
                onClick={() =>
                  index + 1 === questions.length
                    ? advance()
                    : save({ ...p, index: index + 1, picked: undefined })
                }
              >
                {index + 1 === questions.length
                  ? "Tổng kết bài"
                  : "Câu tiếp theo"}{" "}
                <ArrowRight size={17} />
              </button>
            )}
          </>
        )}
        {step === 4 && (
          <>
            <strong>
              Đã giải đúng {questions.length}/{questions.length} câu
            </strong>
            <p>{questions.length - missed.length} câu đúng ngay lần đầu.</p>
            {missed.length > 0 && <strong>Ôn lại các câu từng nhầm</strong>}
            {missed.map(
              (i) =>
                questions[i] && (
                  <details key={i}>
                    <summary>Câu {i + 1}</summary>
                    <p>{questions[i].prompt}</p>
                    <p>{questions[i].choices[questions[i].answer]}</p>
                    <p>{questions[i].explanation}</p>
                  </details>
                ),
            )}
            <details>
              <summary>Ghi nhớ cuối bài</summary>
              <p>{lesson.summary}</p>
            </details>
            {next ? (
              <button
                className="teacherNext"
                onClick={() => {
                  onChoose(next.id);
                  save(data.bookPath?.[key(next)] ?? begin(next.id));
                }}
              >
                Học tiếp · {next.title} <ArrowRight size={17} />
              </button>
            ) : (
              <p>
                Em đã hoàn thành quyển này. Chọn sách khác ở phía trên để học
                tiếp.
              </p>
            )}
            <button onClick={() => save(begin(lesson.id))}>
              <RotateCcw size={16} /> Học lại
            </button>
          </>
        )}
        <div className="teacherActions">
          {step > 0 && step < 4 && (
            <button
              onClick={() =>
                save(
                  part > 0
                    ? { ...p, part: part - 1 }
                    : { ...p, part: 0, step: step - 1 },
                )
              }
            >
              Quay lại
            </button>
          )}
          {step < 3 && (
            <button className="teacherNext" onClick={advance}>
              {more
                ? "Ý tiếp theo"
                : ["Xem giải thích", "Xem ví dụ", "Tự luyện"][step]}{" "}
              <ArrowRight size={17} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function splitText(text: string, lead?: string) {
  return [lead, ...text.split(/\n+|(?<=[.!?])\s+(?=\p{Lu})/u)].filter(Boolean);
}
function Passage({ text }: { text: string }) {
  const parts = splitText(text);
  const [count, setCount] = useState(1);
  return (
    <>
      <p aria-live="polite">{parts[count - 1]}</p>
      {parts.length > 1 && (
        <div className="passageNav">
          <button disabled={count === 1} onClick={() => setCount(count - 1)}>
            Ý trước
          </button>
          <small>
            {count}/{parts.length}
          </small>
          <button
            disabled={count === parts.length}
            onClick={() => setCount(count + 1)}
          >
            Ý tiếp
          </button>
        </div>
      )}
    </>
  );
}
