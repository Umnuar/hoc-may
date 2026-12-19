import { site } from "./site";
import type { Data } from "./App";
import { subjects, type Lesson, type Subject } from "./content";
import {
  ArrowRight,
  Atom,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Languages,
  Layers,
  PenLine,
  RotateCcw,
  Store,
} from "lucide-react";
import { Shift } from "./Shift";

const keys = Object.keys(subjects) as Subject[];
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
  today: string;
  todayOrders: number;
  next: Lesson | undefined;
  course: Lesson[];
  doneCount: number;
  overallPercent: number;
};

type TodayItem =
  | {
      kind: "action";
      key: string;
      tone: "wrong" | "due" | "practice";
      subject: Subject;
      title: string;
      detail: string;
      onClick: () => void;
    }
  | {
      kind: "lesson";
      key: string;
      lesson: Lesson;
      badge?: string;
    };

function buildTodayItems({
  course,
  list,
  data,
  today,
  next,
  done,
  go,
}: Pick<Props, "course" | "list" | "data" | "today" | "next" | "done" | "go">): TodayItem[] {
  const items: TodayItem[] = [];
  const usedLessonIds = new Set<string>();
  const reviewedSubjects = new Set<Subject>();

  const lessonForQuestion = (qId: string) =>
    course.find((l) => qId === l.id || qId.startsWith(l.id + "-"));

  const wrongIds = [...new Set(data.review?.wrong ?? [])];
  for (const k of keys) {
    if (items.length >= 3) break;
    const subjectWrong = wrongIds.filter(
      (id) => lessonForQuestion(id)?.subject === k,
    );
    if (!subjectWrong.length) continue;
    const wrongLessons = [
      ...new Set(
        subjectWrong
          .map(lessonForQuestion)
          .filter((l): l is Lesson => Boolean(l)),
      ),
    ];
    reviewedSubjects.add(k);
    items.push({
      kind: "action",
      key: `wrong-${k}`,
      tone: "wrong",
      subject: k,
      title: `Sửa ${subjectWrong.length} câu sai · ${subjects[k]}`,
      detail:
        wrongLessons.length === 1
          ? `${wrongLessons[0].title} · Sổ câu sai`
          : "Ôn lại trong sổ câu sai trước khi học tiếp",
      onClick: () => go(2, k),
    });
  }

  const cardEntries = Object.entries(data.review?.cards ?? {});
  for (const k of keys) {
    if (items.length >= 3) break;
    const dueForSubject = cardEntries.filter(
      ([qId, card]) => card.due <= today && lessonForQuestion(qId)?.subject === k,
    );
    if (!dueForSubject.length) continue;
    reviewedSubjects.add(k);
    items.push({
      kind: "action",
      key: `due-${k}`,
      tone: "due",
      subject: k,
      title: `Ôn ${dueForSubject.length} thẻ đến hạn · ${subjects[k]}`,
      detail: "Thẻ ghi nhớ đến lịch ôn hôm nay",
      onClick: () => go(2, k),
    });
  }

  const savedLessons = course.filter((l) => data.saved.includes(l.id));
  if (savedLessons.length > 0 && items.length < 3) {
    const featuredSaved =
      savedLessons.find((l) => !done(l) && l.id !== next?.id) ??
      savedLessons.find((l) => l.id !== next?.id) ??
      savedLessons[0];
    usedLessonIds.add(featuredSaved.id);
    items.push({
      kind: "lesson",
      key: `saved-${featuredSaved.id}`,
      lesson: featuredSaved,
      badge: "Đã lưu",
    });
  }

  if (items.length < 3) {
    for (const k of keys) {
      if (items.length >= 3) break;
      if (reviewedSubjects.has(k)) continue;
      const studiedCount = course.filter(
        (l) => l.subject === k && done(l),
      ).length;
      if (!studiedCount) continue;
      reviewedSubjects.add(k);
      items.push({
        kind: "action",
        key: `practice-${k}`,
        tone: "practice",
        subject: k,
        title: `Ôn nhanh ${subjects[k]}`,
        detail: `Luyện thẻ và câu hỏi từ ${studiedCount} bài đã học`,
        onClick: () => go(2, k),
      });
      break;
    }
  }

  const candidates = [
    ...course.filter((l) => !done(l) && l.id !== next?.id),
    ...list,
    ...course,
  ];
  for (const lesson of candidates) {
    if (items.length >= 3) break;
    if (usedLessonIds.has(lesson.id)) continue;
    if (next && lesson.id === next.id && candidates.some((c) => !done(c) && c.id !== next.id && !usedLessonIds.has(c.id))) {
      continue;
    }
    usedLessonIds.add(lesson.id);
    items.push({
      kind: "lesson",
      key: `lesson-${lesson.id}`,
      lesson,
    });
  }

  return items;
}

export function HomeDashboard({
  grade,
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
}: Props) {
  const todayItems = buildTodayItems({
    course,
    list,
    data,
    today,
    next,
    done,
    go,
  });
  const savedCount = course.filter((l) => data.saved.includes(l.id)).length;
  const ctaLabel = doneCount > 0 ? "Học tiếp" : "Bắt đầu";

  return (
    <div className="hm-home">
      <section className="hm-focus" aria-labelledby="hm-focus-heading">
        <div className="hm-focus-main">
          <div className="hm-cat-badge" aria-hidden="true">
            <img src={site("/may.svg")} width="38" height="33" alt="" />
          </div>
          <div className="hm-focus-body">
            <p className="hm-focus-meta">
              <span>Lớp {grade}</span>
              <span aria-hidden="true">·</span>
              <span>
                {doneCount}/{course.length} bài ({overallPercent}%)
              </span>
            </p>
            <h1 id="hm-focus-heading">
              {next ? next.title : `Hoàn thành đủ ${course.length} bài lớp ${grade}`}
            </h1>
            <p className="hm-focus-sub">
              {next
                ? `${subjects[next.subject]} · ${next.topic}`
                : "Chọn một môn học bên dưới để ôn lại lý thuyết hoặc luyện tập."}
            </p>
          </div>
          <button
            className="primary hm-cta"
            onClick={() => (next ? start(next) : go(1))}
          >
            {ctaLabel}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
        <div className="hm-focus-meter" aria-hidden="true">
          <span style={{ width: `${overallPercent}%` }} />
        </div>
      </section>

      <section className="hm-section" aria-labelledby="hm-subjects-heading">
        <div className="hm-section-head">
          <h2 id="hm-subjects-heading">Môn học</h2>
          <button className="hm-link-btn" onClick={() => go(1)}>
            Tất cả
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
        <div className="hm-subjects">
          {keys.map((k) => {
            const Icon = symbols[k];
            const items = course.filter((l) => l.subject === k);
            const n = items.filter(done).length;
            const percent = items.length
              ? Math.round((n / items.length) * 100)
              : 0;
            return (
              <button
                key={k}
                className={`hm-subject ${k}`}
                onClick={() => go(1, k)}
              >
                <div className="hm-subject-top">
                  <span className="hm-subject-icon" aria-hidden="true">
                    <Icon size={18} />
                  </span>
                  <strong>{subjects[k]}</strong>
                  <ChevronRight
                    size={16}
                    className="hm-subject-arrow"
                    aria-hidden="true"
                  />
                </div>
                <div className="progress">
                  <span>
                    {n}/{items.length} bài
                  </span>
                  <b>{percent}%</b>
                </div>
                <div className="track" aria-hidden="true">
                  <div style={{ width: `${percent}%` }} />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="hm-section" aria-labelledby="hm-today-heading">
        <div className="hm-section-head">
          <h2 id="hm-today-heading">Hôm nay</h2>
          {savedCount > 0 ? (
            <button className="hm-link-btn" onClick={() => go(5)}>
              Đã lưu ({savedCount})
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          ) : (
            <button className="hm-link-btn" onClick={() => go(1)}>
              Tất cả bài học
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          )}
        </div>
        <section className="list hm-today-list">
          {todayItems.map((item) => {
            if (item.kind === "action") {
              const ActionIcon =
                item.tone === "wrong"
                  ? RotateCcw
                  : item.tone === "due"
                    ? Layers
                    : PenLine;
              return (
                <div className="entry" key={item.key}>
                  <article>
                    <button className="row" onClick={item.onClick}>
                      <i className={`hm-action-icon hm-tone-${item.tone}`}>
                        <ActionIcon size={18} />
                      </i>
                      <div>
                        <strong>{item.title}</strong>
                        <span>{item.detail}</span>
                      </div>
                      <ChevronRight size={18} aria-hidden="true" />
                    </button>
                  </article>
                </div>
              );
            }
            const l = item.lesson;
            const Icon = symbols[l.subject];
            return (
              <div className="entry" key={item.key}>
                <article>
                  <button className="row" onClick={() => start(l)}>
                    <i className={l.subject}>
                      <Icon size={18} />
                    </i>
                    <div>
                      <strong>{l.title}</strong>
                      <span>
                        {item.badge ? `${item.badge} · ` : ""}
                        {subjects[l.subject]} · {l.topic}
                      </span>
                    </div>
                    {done(l) && (
                      <CheckCircle2
                        className="hm-done-icon"
                        size={19}
                        aria-label="Đã hoàn thành"
                      />
                    )}
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                  {bookmark(l)}
                </article>
              </div>
            );
          })}
        </section>
      </section>

      <details className="hm-play">
        <summary>
          <span className="hm-play-label">
            <Store size={17} aria-hidden="true" />
            <span>Giải trí · Tiệm bánh Mây</span>
          </span>
          <span className="hm-play-meta">
            <span>{todayOrders}/3 đơn hôm nay</span>
            <ChevronRight
              size={16}
              className="hm-play-chevron"
              aria-hidden="true"
            />
          </span>
        </summary>
        <div className="hm-play-body">
          <Shift
            key={today}
            state={data.shift}
            today={today}
            save={(shift) =>
              update({
                ...data,
                shift,
                days: [...new Set([...data.days, today])],
              })
            }
            learn={() => (next ? start(next) : go(1))}
          />
        </div>
      </details>
    </div>
  );
}
