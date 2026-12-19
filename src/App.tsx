import { site,appPath } from "./site";
import { HomeDashboard } from "./HomeDashboard";
import { SubjectPath } from "./SubjectPath";
import { FullscreenButton } from "./FullscreenButton";
import { Dictation } from "./Dictation";
import { Paragraph } from "./Paragraph";
import { Writing, type Journal } from "./Writing";

import { type ShiftData } from "./Shift";
import { Moon, Sun } from "lucide-react";

import { empty, mark, type Review } from "./review";
import { useState, useRef, useEffect } from "react";

import {
  House,
  BookOpen,
  Bookmark,
  Flame,
  ArrowRight,
  X,
  Atom,
  Calculator,
  Languages,
  GraduationCap,
} from "lucide-react";
import { subjects, lessons, type Lesson, type Subject } from "./content";

import { Art, Logo } from "./art";

const primary = [
  { id: 0, name: "Trang chủ", Icon: House },
  { id: 1, name: "Môn học", Icon: BookOpen },
  { id: 5, name: "Đã lưu", Icon: Bookmark },
];
const symbols = { math: Calculator, physics: Atom, english: Languages };
const keys = Object.keys(subjects) as Subject[];
const grade = 10;
const course = lessons.filter((l) => l.grade === grade);
export type Data = {
  bookDone?: string[];
  bookPath?: Record<string, import("./bookPath").LessonProgress>;
  lastBook?: Record<string, string>;
  lastLesson?: Record<string, string>;
  journal?: Journal;
  shift?: ShiftData;
  review?: Review;
  night?: boolean;
  done: string[];
  saved: string[];
  days: string[];
};
const key = "hocmay.v1";
function read(): Data {
  try {
    const d = JSON.parse(localStorage.getItem(key) || "null");
    if ([d?.done, d?.saved, d?.days].every(Array.isArray)) return d;
  } catch {}
  return { done: [], saved: [], days: [] };
}
function dateKey(d: Date) {
  return d.toLocaleDateString("sv-SE");
}
function streak(days: string[]) {
  const d = new Date();
  if (!days.includes(dateKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.includes(dateKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
export function App() {
  const [data, set] = useState(read);
  const [today, day] = useState(() => dateKey(new Date()));
  useEffect(() => {
    const id = setInterval(() => day(dateKey(new Date())), 30000);
    return () => clearInterval(id);
  }, []);
  const night =
    data.night ??
    window.matchMedia?.("(prefers-color-scheme: dark)").matches ??
    false;
  useEffect(() => {
    document.documentElement.dataset.theme = night ? "night" : "day";
  }, [night]);
  const review = data.review ?? empty;
  const [error, warn] = useState(false);
  const [{ page, filter }, select] = useState(route);
  useEffect(() => {
    function navigate() {
      select(route());
      search("");
      if (dialog.current?.open) dialog.current.close();
    }
    window.addEventListener("hashchange", navigate);
    window.addEventListener("popstate", navigate);
    return () => {
      window.removeEventListener("hashchange", navigate);
      window.removeEventListener("popstate", navigate);
    };
  }, []);
  const [query, search] = useState("");
  const [current, open] = useState<Lesson>();
  const [answer, pick] = useState<number>();
  const dialog = useRef<HTMLDialogElement>(null);
  const done = (l: Lesson) => data.done.includes(l.id);
  const saved = (l: Lesson) => data.saved.includes(l.id);
  function update(d: Data) {
    set(d);
    try {
      localStorage.setItem(key, JSON.stringify(d));
      warn(false);
    } catch {
      warn(true);
    }
  }
  function bookmark(l: Lesson) {
    return (
      <button
        className="mark"
        aria-label={saved(l) ? "Bỏ lưu" : "Lưu bài"}
        aria-pressed={saved(l)}
        onClick={() =>
          update({
            ...data,
            saved: saved(l)
              ? data.saved.filter((id) => id !== l.id)
              : [...data.saved, l.id],
          })
        }
      >
        <Bookmark size={21} fill={saved(l) ? "currentColor" : "none"} />
      </button>
    );
  }
  function go(p: number, f = "") {
    const target =
      p === 3
        ? "/writing"
        : p === 4
          ? "/exercises"
          : p === 5
            ? "/#saved"
            : p === 0
              ? "/"
              : "/#subjects" +
                (f ? "/" + f : "") +
                (p === 2 ? "/practice" : "");
    if (
      target !==
      appPath() + window.location.search + window.location.hash
    )
      window.history.pushState(null, "", site(target));
    select(route());
    search("");
    window.scrollTo(0, 0);
  }
  function start(l: Lesson) {
    open(l);
    pick(undefined);
  }
  useEffect(() => {
    if (current) {
      dialog.current?.showModal();
      dialog.current?.scrollTo(0, 0);
    }
  }, [current]);
  const matches = course.filter(
    (l) =>
      (page !== 5 || saved(l)) &&
      (!filter || l.subject === filter) &&
      [l.title, l.topic, subjects[l.subject]]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const list = page
    ? page === 1
      ? keys.flatMap((k) => matches.filter((l) => l.subject === k))
      : matches
    : [...course].sort((a, b) => Number(done(a)) - Number(done(b))).slice(0, 3);
  const next = course.find((l) => !done(l));
  const doneCount = course.filter(done).length;
  const overallPercent = Math.round((doneCount / course.length) * 100);
  const todayOrders = data.shift?.date === today ? data.shift.count : 0;
  const correct = current && answer === current.answer;
  const subjectCards = (
    <div className="cards">
      {keys.map((k) => {
        const items = course.filter((l) => l.subject === k);
        const n = items.filter(done).length;
        const percent = Math.round((n / items.length) * 100);
        return (
          <button key={k} className={"card " + k} onClick={() => go(1, k)}>
            <Art kind={k} />
            <strong>{subjects[k]}</strong>
            <span>{items.length} bài học</span>
            <div className="progress">
              <span>
                {n}/{items.length} bài hoàn thành
              </span>
              <b>{percent}%</b>
            </div>
            <div className="track">
              <div style={{ width: percent + "%" }} />
            </div>
          </button>
        );
      })}
    </div>
  );
  return (
    <>
      <header className="hm-shell">
        <div className="wrap bar">
          <button className="logo" onClick={() => go(0)}>
            <Logo />
            Học Mây
          </button>
          <nav aria-label="Điều hướng chính">
            {primary.map(({ id: i, name, Icon }) => {
              const active = i === (page >= 1 && page <= 4 ? 1 : page);
              return (
                <button
                  key={name}
                  aria-current={active ? "page" : undefined}
                  className={active ? "active" : ""}
                  onClick={() => go(i)}
                >
                  <Icon size={19} />
                  {name}
                </button>
              );
            })}
          </nav>
          <div
            className="hm-shortcuts"
            role="group"
            aria-label="Đi nhanh đến môn học"
          >
            <strong>Lớp {grade}</strong>
            {keys.map((k) => {
              const Icon = symbols[k];
              return (
                <button
                  key={k}
                  aria-current={
                    page !== 5 && filter === k ? "location" : undefined
                  }
                  onClick={() => go(1, k)}
                >
                  <Icon size={17} />
                  {subjects[k]}
                </button>
              );
            })}
          </div>
          <div className="user">
            <FullscreenButton />
            <button
              className="theme"
              title={night ? "Chế độ sáng" : "Chế độ tối"}
              aria-label={night ? "Chế độ sáng" : "Chế độ tối"}
              onClick={() => update({ ...data, night: !night })}
            >
              {night ? <Sun size={21} /> : <Moon size={20} />}
            </button>
            <span title="Số ngày liên tiếp trả lời đúng">
              <Flame size={22} fill="#ffac43" color="#ed7726" />
              {streak(data.days)} ngày
            </span>
            <b>
              <GraduationCap size={20} />
              Lớp {grade}
            </b>
          </div>
        </div>
      </header>
      <main className="wrap">
        {error && (
          <p>
            Trình duyệt không thể lưu tiến độ. Dữ liệu có thể mất khi tải lại.
          </p>
        )}
        {!page && (
          <HomeDashboard
            {...{
              grade,
              subjectCards,
              list,
              done,
              bookmark,
              start,
              go,
              data,
              update,
              today,
              todayOrders,
              next,
              course,
              doneCount,
              overallPercent,
            }}
          />
        )}
        {(page === 3 || page === 4) && (
          <button className="subjectBack" onClick={() => go(1, "english")}>
            ← Tiếng Anh
          </button>
        )}
        {page === 4 ? (
          <Dictation
            key={appPath()}
            onCorrect={() => {
              if (!data.days.includes(today))
                update({ ...data, days: [...data.days, today] });
            }}
          />
        ) : page === 3 ? (
          <Paragraph
            key={appPath()}
            onDays={(days) => {
              if (days.some((d) => !data.days.includes(d)))
                update({
                  ...data,
                  days: [...new Set([...data.days, ...days])],
                });
            }}
            legacy={
              <Writing
                journal={data.journal ?? {}}
                save={(journal) => update({ ...data, journal })}
              />
            }
          />
        ) : !page ? null : (
          <SubjectPath
            {...{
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
            }}
          />
        )}
        <footer>
          {page === 3
            ? "Tiến độ từng câu và từ vựng lưu trên máy chủ theo trình duyệt. Bản nháp viết cả đoạn lưu trên thiết bị."
            : "Tiến độ và bài đã lưu được giữ trên trình duyệt này."}
        </footer>
      </main>
      <dialog
        ref={dialog}
        onClose={() => open(undefined)}
        aria-labelledby="title"
      >
        {current && (
          <>
            <div className="top">
              <img src={site("/may.svg")} width="40" alt="Mây" />
              <b>
                {subjects[current.subject]} · Lớp {grade}
              </b>
              {bookmark(current)}
              <button aria-label="Đóng" onClick={() => dialog.current?.close()}>
                <X />
              </button>
            </div>
            <h2 id="title">{current.title}</h2>
            {page !== 2 && (
              <>
                <p>{current.theory}</p>
                <div className={"example " + current.subject}>
                  <b>Ví dụ</b>
                  <br />
                  {current.example}
                </div>
              </>
            )}
            <h3>{current.question}</h3>
            {current.choices.map((c, i) => (
              <button
                key={c}
                className={
                  "choice " + (answer === i ? (correct ? "yes" : "no") : "")
                }
                disabled={correct}
                onClick={() => {
                  pick(i);
                  if (i !== current.answer)
                    update({
                      ...data,
                      review: mark(review, current.id, false),
                    });
                  else
                    update({
                      ...data,
                      review:
                        page === 2 ? mark(review, current.id, true) : review,
                      done: [...new Set([...data.done, current.id])],
                      days: [...new Set([...data.days, dateKey(new Date())])],
                    });
                }}
              >
                {"ABC"[i]}.　{c}
              </button>
            ))}
            <div aria-live="polite">
              {answer !== undefined && (
                <p>
                  {correct
                    ? "Chính xác! " + current.reason
                    : "Chưa đúng, thử lại nhé!"}
                </p>
              )}
            </div>
            {correct && (
              <button
                className="primary"
                onClick={() => {
                  const following = matches.find((l) => !done(l));
                  if (following) start(following);
                  else dialog.current?.close();
                }}
              >
                {matches.some((l) => !done(l)) ? "Bài tiếp theo" : "Hoàn tất"}
                <ArrowRight size={18} />
              </button>
            )}
          </>
        )}
      </dialog>
    </>
  );
}

function route() {
  const pathname = appPath(), hash = window.location.hash;
  if (/^\/exercises(\/|$)/.test(pathname))
    return { page: 4, filter: "english" };
  if (/^\/(writing|vocabulary)(\/|$)/.test(pathname) || hash === "#writing")
    return { page: 3, filter: "english" };
  const [section, subject, mode] = hash.split("/");
  if (section === "#subjects") {
    const filter = keys.find((k) => k === subject) ?? "";
    return { page: filter && mode === "practice" ? 2 : 1, filter };
  }
  return { page: hash === "#saved" ? 5 : 0, filter: "" };
}
