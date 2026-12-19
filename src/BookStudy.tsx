import { useState } from "react";
import type { Data } from "./App";
import { validate, type BookLesson, type Curriculum } from "./curriculum";
import { getMotif } from "./motifs";
import { GuidedLesson } from "./GuidedLesson";
import { orderedLessons } from "./bookPath";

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
  const [index, setIndex] = useState(0);
  const [picked, pick] = useState<number>();
  const q = lesson.questions[index];
  const correct = picked === q.answer;
  const last = index === lesson.questions.length - 1;
  return (
    <fieldset key={index}>
      <legend>
        {index + 1}. {q.prompt}
      </legend>
      {q.choices.map((choice, j) => (
        <button
          key={j}
          disabled={correct}
          aria-pressed={picked === j}
          onClick={() => {
            pick(j);
            if (last && j === q.answer) complete();
          }}
        >
          {String.fromCharCode(65 + j)}. {choice}
        </button>
      ))}
      <div role="status">
        {picked !== undefined &&
          (correct ? "Chính xác!" : "Chưa đúng. Thử lại nhé.")}
      </div>
      {picked !== undefined && (
        <details>
          <summary>Lời giải</summary>
          <p>{q.explanation}</p>
        </details>
      )}
      {correct && (
        <button
          onClick={() => {
            setIndex(last ? 0 : index + 1);
            pick(undefined);
          }}
        >
          {last ? "Làm lại" : "Câu tiếp theo"}
        </button>
      )}
    </fieldset>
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
  const target =
    typeof window !== "undefined"
      ? window.location.hash.split("/")[3]
      : undefined;
  const targetUnit = c?.lessons.find((l) => l.id === target)?.unitId;
  const targetBook = c?.units.find((u) => u.id === targetUnit)?.bookId;
  const [selected, setSelected] = useState(() =>
    Math.max(
      0,
      c?.books.findIndex(
        (b) => b.id === (targetBook ?? data.lastBook?.[subject]),
      ) ?? 0,
    ),
  );
  const [chosen, setChosen] = useState<string | undefined>(
    targetBook ? target : undefined,
  );
  function choose(id?: string) {
    setChosen(id);
    if (targetBook)
      window.history.replaceState(
        null,
        "",
        "#subjects/" + subject + "/books" + (id ? "/" + id : ""),
      );
  }
  if (!c?.books.length) return null;
  const book = c.books[selected];
  const done = Array.isArray(data.bookDone) ? data.bookDone : [];
  const key = (l: BookLesson) => "10/" + subject + "/" + l.id;
  const finished = (l: BookLesson) => done.includes(key(l));
  const Motif = getMotif(subject);
  const bookUnits = c.units.filter((u) => u.bookId === book.id);
  const remaining = bookUnits
    .flatMap((u) => orderedLessons(c, u.id))
    .filter((l) => !finished(l));
  const currentLessonId =
    remaining.find((l) => l.id === (chosen ?? data.lastLesson?.[book.id]))
      ?.id ?? remaining[0]?.id;
  return (
    <section className="bookStudy">
      <details className="bookMenu">
        <summary>
          {Motif && (
            <span className="book-motif">
              <Motif size={20} />
            </span>
          )}
          Chọn sách và bài
          <small>
            {c.lessons.filter(finished).length}/{c.lessons.length} bài hoàn
            thành
          </small>
        </summary>
        <small>Học thử · Nội dung đang được rà soát.</small>
        <div className="bookTabs">
          {c.books.map((b, i) => (
            <button
              key={b.id}
              aria-pressed={selected === i}
              onClick={() => {
                setSelected(i);
                choose(undefined);
                update({
                  ...data,
                  lastBook: { ...data.lastBook, [subject]: b.id },
                });
              }}
            >
              {b.title}
            </button>
          ))}
        </div>
        <a href={book.url} target="_blank" rel="noreferrer">
          Nguồn · {book.title} ↗
        </a>
        {bookUnits.map((u) => {
          const lessons = orderedLessons(c, u.id);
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
                    <button
                      className="teacherNext"
                      onClick={(e) => {
                        choose(l.id);
                        e.currentTarget
                          .closest("details.bookMenu")
                          ?.removeAttribute("open");
                        update({
                          ...data,
                          lastBook: { ...data.lastBook, [subject]: book.id },
                          lastLesson: { ...data.lastLesson, [book.id]: l.id },
                        });
                        const panel = e.currentTarget
                          .closest(".bookStudy")
                          ?.querySelector<HTMLElement>(".teacher");
                        panel?.focus();
                        panel?.scrollIntoView?.({ block: "start" });
                      }}
                    >
                      Học từng bước
                    </button>
                    <details>
                      <summary>Đọc nhanh và làm bài</summary>
                      <p>{l.summary}</p>
                      <p>
                        <strong>Ví dụ</strong> · {l.example}
                      </p>
                      {l.sources.map((s, i) => {
                        const b = c.books.find((b) => b.id === s.bookId)!;
                        return (
                          <a
                            key={i}
                            href={b.url}
                            target="_blank"
                            rel="noreferrer"
                          >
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
      <GuidedLesson
        key={book.id}
        course={c}
        bookId={book.id}
        data={data}
        update={update}
        chosen={chosen}
        onChoose={choose}
      />
    </section>
  );
}
