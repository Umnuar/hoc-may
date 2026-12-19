import { BookStudy } from "./BookStudy";
import { site } from "./site";
import type { Data } from "./App";
import { LessonTimeline } from "./LessonTimeline";
import { lessons, subjects, type Lesson, type Subject } from "./content";
import {
  Calculator,
  Atom,
  Languages,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import { Practice } from "./Practice";
import type { Review } from "./review";
import {
  PenLine,
  NotebookPen,
  Headphones,
  BookOpen,
  Bookmark,
  Search,
} from "lucide-react";
import { getMotif } from "./motifs";
const keys = Object.keys(subjects) as Subject[];
function dateKey(d: Date) {
  return d.toLocaleDateString("sv-SE");
}
const symbols = { math: Calculator, physics: Atom, english: Languages };
type Props = {
  grade: number;
  subjectCards: React.ReactNode;
  list: Lesson[];
  done: (l: Lesson) => boolean;
  bookmark: (l: Lesson) => React.ReactNode;
  start: (l: Lesson) => void;
  go: (p: number, f?: string) => void;
  data: Data;
  update: (d: Data) => void;
  page: number;
  filter: string;
  query: string;
  search: (q: string) => void;
  select: (r: { page: number; filter: string }) => void;
  matches: Lesson[];
  review: Review;
};
export function SubjectPath({
  grade,
  subjectCards,
  list,
  done,
  bookmark,
  start,
  go,
  data,
  update,
  page,
  filter,
  query,
  search,
  select,
  matches,
  review,
}: Props) {
  return page === 1 && !filter ? (
    <div className="hm-home">
      <div className="heading">
        <h2>Môn học lớp {grade}</h2>
      </div>
      {subjectCards}
    </div>
  ) : (
    <>
      <div className="heading">
        <h2>
          {page === 5
            ? "Đã lưu"
            : Object.hasOwn(subjects, filter)
              ? subjects[filter as Subject]
              : ""}
          {(() => {
            const Motif = page === 5 ? null : getMotif(filter);
            return Motif ? (
              <span className="subject-motif">
                <Motif size={28} />
              </span>
            ) : null;
          })()}
        </h2>
      </div>
      {page !== 5 && (
        <div className="subjectTools">
          <button aria-pressed={page === 1} onClick={() => go(1, filter)}>
            <BookOpen /> Bài học
          </button>
          <button aria-pressed={page === 2} onClick={() => go(2, filter)}>
            <PenLine /> Luyện tập
          </button>
          {filter === "english" && page === 1 && (
            <>
              <button onClick={() => go(3)}>
                <NotebookPen /> Writing
              </button>
              <button onClick={() => go(4)}>
                <Headphones /> Dictation
              </button>
              <a href={site("/vocabulary")}>
                <Bookmark /> Từ vựng
              </a>
            </>
          )}
        </div>
      )}
      {grade === 10 && page === 1 && (
        <BookStudy
          key={filter + window.location.hash}
          subject={filter}
          data={data}
          update={update}
        />
      )}
      {page === 2 && matches.length > 0 && (
        <Practice
          key={filter + "|" + query}
          items={matches}
          review={review}
          save={(review, success) =>
            update({
              ...data,
              review,
              days: success
                ? [...new Set([...data.days, dateKey(new Date())])]
                : data.days,
            })
          }
        />
      )}
      <details className="moreLessons" key={page + filter} open={page === 5}>
        <summary>
          {page === 1
            ? "Bài học ngắn"
            : page === 2
              ? "Luyện theo bài"
              : "Bài đã lưu"}
        </summary>
        <div className="filters">
          {page === 5 && (
            <div>
              {["", ...keys].map((k) => (
                <button
                  key={k}
                  className={filter === k ? "active" : ""}
                  onClick={() => select({ page, filter: k })}
                >
                  {subjects[k as Subject] || "Tất cả"}
                </button>
              ))}
            </div>
          )}
          <label>
            <Search size={18} />
            <input
              type="search"
              aria-label="Tìm bài học"
              placeholder="Tìm bài học..."
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
        </div>

        {page === 1 && list.length > 0 ? (
          <LessonTimeline
            course={lessons.filter(
              (l) => l.grade === grade && l.subject === filter,
            )}
            {...{ list, done, start, bookmark }}
          />
        ) : (
          <section className="list">
            {list.map((l) => {
              const Icon = symbols[l.subject];
              return (
                <div className="entry" key={l.id}>
                  <article>
                    <button className="row" onClick={() => start(l)}>
                      <i className={l.subject}>
                        <Icon />
                      </i>
                      <div>
                        <strong>{l.title}</strong>
                        <span>
                          {subjects[l.subject]}　·　{l.topic}
                        </span>
                      </div>
                      {done(l) && <CheckCircle2 color="#299b76" size={20} />}
                      <ChevronRight size={19} />
                    </button>
                    {bookmark(l)}
                  </article>
                </div>
              );
            })}
            {!list.length && (
              <p>
                {page === 5 && !data.saved.length
                  ? "Nhấn biểu tượng đánh dấu bên cạnh bài học để lưu vào đây."
                  : "Không có bài học phù hợp."}
              </p>
            )}
          </section>
        )}
      </details>
    </>
  );
}
