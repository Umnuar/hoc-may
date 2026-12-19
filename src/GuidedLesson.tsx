import { useRef, useState } from "react";
import type { Data } from "./App";
import type { BookLesson, Curriculum } from "./curriculum";
import { orderedLessons, promptFor, type LessonProgress } from "./bookPath";
import { ArrowRight, BookOpen, RotateCcw } from "lucide-react";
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
  const hint = promptFor(lesson, unit.title, course.subject);
  const intro = dialogue(lesson.id);
  function save(progress: LessonProgress, complete = false, focus = true) {
    update({
      ...data,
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
    save({ ...p, step: step + 1 });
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
        <BookOpen size={17} /> Bài {position + 1}/{path.length} · {unit.title}
        {lesson.status === "draft" && (
          <span className="bookCurrent">Học thử</span>
        )}
      </div>
      <h3>{lesson.title}</h3>
      <ol className="teacherSteps" aria-label="Các bước học">
        {steps.map((s, i) => (
          <li
            key={s}
            aria-current={step === i ? "step" : undefined}
            className={i < step ? "passed" : ""}
          >
            {s}
          </li>
        ))}
      </ol>
      <div key={lesson.id + step + "-" + index} className="teacherBody">
        {step === 0 && (
          <>
            <strong>Thử nghĩ trước khi học</strong>
            <p>{intro?.[0] ?? hint}</p>
            <small>
              Cuối bài, em sẽ tự giải {questions.length} câu. Đây là câu đầu
              tiên, em thử dự đoán cách làm nhé.
            </small>
            <blockquote>{questions[0].prompt}</blockquote>
          </>
        )}
        {step === 1 && (
          <>
            {intro && (
              <>
                <strong>Giải thích câu mở đầu</strong>
                <blockquote>{intro[0]}</blockquote>
                <p>{intro[1]}</p>
              </>
            )}
            <strong>Điều cần hiểu</strong>
            {lesson.summary
              .split(/\n+|(?<=[.!?])\s+(?=\p{Lu})/u)
              .filter(Boolean)
              .map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            <small>
              Thử nói lại ý chính bằng một câu. Chi tiết nào giúp em trả lời câu
              hỏi đầu bài?
            </small>
          </>
        )}
        {step === 2 && (
          <>
            <strong>Cùng làm một ví dụ</strong>
            <Example text={lesson.example} />
            <details>
              <summary>Xem lại kiến thức</summary>
              <p>{lesson.summary}</p>
            </details>
          </>
        )}
        {step === 3 && (
          <>
            <small>
              Câu {index + 1}/{questions.length} · {index + Number(correct)} câu
              đã giải đúng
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
                  {String.fromCharCode(65 + j)}. {choice}
                </button>
              ))}
            </fieldset>
            <div role="status">
              {picked !== undefined &&
                (correct ? (
                  <>
                    <strong>Chính xác!</strong>
                    <p>{q.explanation}</p>
                  </>
                ) : (
                  <>
                    <strong>Chưa đúng. Em thử lại nhé.</strong>
                    <p>
                      Đọc lại yêu cầu rồi đối chiếu lựa chọn của em với ví dụ
                      bên dưới.
                    </p>
                  </>
                ))}
            </div>
            {!correct && (
              <details>
                <summary>Gợi ý từ bài giảng</summary>
                <p>{lesson.summary}</p>
                <p>{lesson.example}</p>
              </details>
            )}
            {picked !== undefined && !correct && (
              <details>
                <summary>Xem lời giải</summary>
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
            <p>
              {questions.length - missed.length} câu đúng ngay lần đầu. Hãy giải
              thích lại cách làm mà không nhìn đáp án.
            </p>
            {missed.length > 0 && <strong>Ôn lại các câu từng nhầm</strong>}
            {missed.map(
              (i) =>
                questions[i] && (
                  <details key={i}>
                    <summary>
                      Câu {i + 1} · {questions[i].prompt}
                    </summary>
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
            <button onClick={() => save({ ...p, step: step - 1 })}>
              Quay lại
            </button>
          )}
          {step < 3 && (
            <button className="teacherNext" onClick={advance}>
              {["Vào bài giảng", "Xem ví dụ", "Tự luyện"][step]}{" "}
              <ArrowRight size={17} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function Example({ text }: { text: string }) {
  const parts = text.split(/\n+|(?<=[.!?])\s+(?=\p{Lu})/u).filter(Boolean);
  const [count, setCount] = useState(1);
  return (
    <>
      {parts.slice(0, count).map((part, i) => (
        <p key={i}>{part}</p>
      ))}
      {count < parts.length && (
        <button onClick={() => setCount(count + 1)}>
          Đọc tiếp ví dụ · {count}/{parts.length}
        </button>
      )}
    </>
  );
}
