import { useState } from "react";
import type { Data } from "./App";
import { validate, type BookLesson, type Curriculum } from "./curriculum";
import { getMotif } from "./motifs";

const courses = new Map<string, Curriculum>();
for (const [path, value] of Object.entries(
  import.meta.env?.MODE
    ? import.meta.glob("./curriculum/*.json", {
        eager: true,
        import: "default",
      })
    : {},
)) {
  const subject = path.split("/").pop()!.slice(0, -5);
  try {
    courses.set(subject, validate(value, subject, true));
  } catch (error) {
    console.error(error);
  }
}

function Quiz({
  lesson,
  complete,
}: {
  lesson: BookLesson;
  complete: () => void;
}) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  return (
    <>
      {lesson.questions.map((q, i) => {
        const picked = answers[i],
          correct = picked === q.answer;
        return (
          <fieldset key={i}>
            <legend>
              {i + 1}. {q.prompt}
            </legend>
            {q.choices.map((choice, j) => (
              <button
                key={j}
                disabled={correct}
                aria-pressed={picked === j}
                onClick={() => {
                  const next = { ...answers, [i]: j };
                  setAnswers(next);
                  if (
                    lesson.questions.every(
                      (question, index) => next[index] === question.answer,
                    )
                  )
                    complete();
                }}
              >
                {String.fromCharCode(65 + j)}. {choice}
              </button>
            ))}
            <div role="status">
              {picked !== undefined &&
                (correct ? "Chính xác! " : "Chưa đúng. Thử lại nhé. ") +
                  q.explanation}
            </div>
          </fieldset>
        );
      })}
      <button onClick={() => setAnswers({})}>Làm lại</button>
    </>
  );
}

export function BookStudy({
  subject,
  course: c = courses.get(subject),
  data,
  update,
}: {
  subject: string;
  course?: Curriculum;
  data: Data;
  update: (data: Data) => void;
}) {
  const [selected, setSelected] = useState(0);
  if (!c?.books.length) return null;
  const book = c.books[selected];
  const done = Array.isArray(data.bookDone) ? data.bookDone : [];
  const key = (l: BookLesson) => "10/" + subject + "/" + l.id;
  const finished = (l: BookLesson) => done.includes(key(l));
  const Motif = getMotif(subject);
  const bookUnits = c.units.filter((u) => u.bookId === book.id);
  const currentLessonId = bookUnits
    .flatMap((u) => c.lessons.filter((l) => l.unitId === u.id))
    .find((l) => !finished(l))?.id;
  return (
    <details className="bookStudy" open={typeof window !== "undefined" && window.location.hash === "#subjects/" + subject + "/books"}>
      <summary>
        {Motif && (
          <span className="book-motif">
            <Motif size={22} />
          </span>
        )}
        Học theo sách · {subject === "english" ? "Global Success" : "Kết nối tri thức"}{" "}
        <small>
          {c.lessons.filter(finished).length}/{c.lessons.length} bài hoàn thành
        </small>
      </summary>
      {c.lessons.some((l) => l.status === "draft") && (
        <p>Các bài có nhãn “Học thử” đang được rà soát. Nếu gặp đáp án chưa hợp lý, bạn hãy đối chiếu với sách.</p>
      )}
      <div className="bookTabs">
        {c.books.map((b, i) => (
          <button
            key={b.id}
            aria-pressed={selected === i}
            onClick={() => setSelected(i)}
          >
            {b.title}
          </button>
        ))}
      </div>
      <a href={book.url} target="_blank" rel="noreferrer">
        Nguồn · {book.title} ↗
      </a>
      {bookUnits.map((u) => {
        const lessons = c.lessons.filter((l) => l.unitId === u.id);
        return (
          <details key={book.id + "/" + u.id} className="bookChapter">
            <summary>
              <span className="bookChapterTitle">{u.title}</span>
              <small>
                {u.locator} ·{" "}
                {lessons.length
                  ? lessons.filter(finished).length +
                    "/" +
                    lessons.length +
                    " bài hoàn thành"
                  : "Chỉ có mục lục"}
              </small>
            </summary>
            {u.skills.length > 0 && <p>{u.skills.join(" · ")}</p>}
            {lessons.map((l) => {
              const isDone = finished(l);
              const isCurrent = !isDone && currentLessonId === l.id;
              return (
                <details
                  key={l.id}
                  className={
                    "bookLesson" +
                    (isDone ? " is-done" : isCurrent ? " is-current" : "")
                  }
                >
                  <summary aria-current={isCurrent ? "step" : undefined}>
                    <span>
                      {isDone ? "✓ Đã hoàn thành · " : ""}
                      {l.title}
                      {l.status === "draft" && <small> · Học thử</small>}
                    </span>
                    {isCurrent && (
                      <small className="bookCurrent">Bài hiện tại</small>
                    )}
                  </summary>
                  <p>{l.summary}</p>
                  <p>
                    <strong>Ví dụ</strong> · {l.example}
                  </p>
                  {l.sources.map((s, i) => {
                    const b = c.books.find((b) => b.id === s.bookId)!;
                    return (
                      <a key={i} href={b.url} target="_blank" rel="noreferrer">
                        {b.title} · {s.locator} ↗
                      </a>
                    );
                  })}
                  <Quiz
                    lesson={l}
                    complete={() => {
                      if (!finished(l))
                        update({ ...data, bookDone: [...done, key(l)] });
                    }}
                  />
                </details>
              );
            })}
          </details>
        );
      })}
      {c.gaps.length > 0 && (
        <details>
          <summary>Phạm vi cần bổ sung</summary>
          <ul>
            {c.gaps.map((gap, i) => (
              <li key={i}>{gap}</li>
            ))}
          </ul>
        </details>
      )}
    </details>
  );
}
