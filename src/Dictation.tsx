import { site, appPath, apiFetch } from "./site";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import {
  BookHeart,
  MessagesSquare,
  Rabbit,
  BriefcaseBusiness,
  GraduationCap,
  Clapperboard,
  Newspaper,
  Lightbulb,
  University,
  Stethoscope,
  AudioLines,
  Hash,
  SpellCheck,
  ChevronLeft,
  ChevronRight,
  Search,
  Headphones,
  Play,
  ArrowRight,
  X,
} from "lucide-react";
import { Listening } from "./Listening";
import { lessonUrl, topics, type ListenLesson } from "./listenTypes";

const icons = [
  BookHeart,
  MessagesSquare,
  Rabbit,
  BriefcaseBusiness,
  GraduationCap,
  Clapperboard,
  Newspaper,
  Lightbulb,
  University,
  Stethoscope,
  AudioLines,
  Hash,
  SpellCheck,
];

type LessonProgress = { done: number; resume: boolean; updated: number };

function readLessonProgress(l: ListenLesson): LessonProgress {
  try {
    const raw = window.localStorage.getItem("hocmay.listen." + l.id);
    if (!raw) return { done: 0, resume: false, updated: 0 };
    const data = JSON.parse(raw);
    const items = data?.items;
    if (!items || typeof items !== "object")
      return { done: 0, resume: false, updated: Number(data?.updated) || 0 };
    const entries = Object.values<{ status?: string }>(items);
    const done = entries.filter((item) => item?.status === "correct").length;
    return {
      done,
      resume: done < l.count && entries.length > 0,
      updated: Number(data?.updated) || 0,
    };
  } catch {
    return { done: 0, resume: false, updated: 0 };
  }
}

function readProgressMap(lessons: ListenLesson[]) {
  const map = new Map<number, LessonProgress>();
  for (const l of lessons) map.set(l.id, readLessonProgress(l));
  return map;
}

function Cover({
  lessons,
  progressMap,
}: {
  lessons: ListenLesson[];
  progressMap: Map<number, LessonProgress>;
}) {
  const { active, next } = useMemo(() => {
    let bestActive: ListenLesson | undefined;
    let bestUpdated = -1;
    let firstIncomplete: ListenLesson | undefined;
    for (const l of lessons) {
      const p = progressMap.get(l.id);
      if (p?.resume && p.updated >= bestUpdated) {
        bestActive = l;
        bestUpdated = p.updated;
      }
      if (!firstIncomplete && (p?.done ?? 0) < l.count) firstIncomplete = l;
    }
    return {
      active: bestActive,
      next: bestActive ?? firstIncomplete ?? lessons[0],
    };
  }, [lessons, progressMap]);

  return (
    <div className="earHero">
      <div>
        <small>
          <Headphones size={16} aria-hidden="true" /> DICTATION · NGHE CHÉP
          CHÍNH TẢ
        </small>
        <h1>Nghe cùng Mây</h1>
        <p>Nghe từng câu, gõ lại và cùng Mây sửa những từ chưa đúng.</p>
        <a href={site(lessonUrl(next))}>
          {active ? "Tiếp tục" : "Nghe thử"} · {next.title}
          <ArrowRight size={18} aria-hidden="true" />
        </a>
      </div>
      <div aria-hidden="true" className="earArt">
        {[1, 2].map((n) => (
          <div key={n}>
            {[14, 28, 48, 26, 66, 38, 85, 48, 31, 50, 20, 12].map((h, i) => (
              <span key={i} style={{ height: h }} />
            ))}
          </div>
        ))}
        <svg
          viewBox="0 0 190 175"
          stroke="#30233e"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        >
          <path d="M20 107 C4 -15 185 -15 170 107" strokeWidth="18" />
          <path
            d="M20 107 C4 -15 185 -15 170 107"
            stroke="#b79dff"
            strokeWidth="10"
          />
          <image
            href={site("/may.svg")}
            x="13"
            y="35"
            width="164"
            height="142"
          />
          <rect
            x="9"
            y="83"
            width="26"
            height="56"
            rx="13"
            fill="#f7b24d"
            transform="rotate(-9 22 111)"
          />
          <rect
            x="155"
            y="83"
            width="26"
            height="56"
            rx="13"
            fill="#f7b24d"
            transform="rotate(9 168 111)"
          />
        </svg>
      </div>
    </div>
  );
}

function Catalog({ lessons }: { lessons: ListenLesson[] }) {
  const progressMap = useMemo(() => readProgressMap(lessons), [lessons]);
  const { byCategory, totalSentences } = useMemo(() => {
    const grouped = new Map<string, ListenLesson[]>();
    let count = 0;
    for (const l of lessons) {
      count += l.count;
      const list = grouped.get(l.category);
      if (list) list.push(l);
      else grouped.set(l.category, [l]);
    }
    return { byCategory: grouped, totalSentences: count };
  }, [lessons]);

  return (
    <>
      <Cover lessons={lessons} progressMap={progressMap} />
      <div className="earHeading">
        <h2>Tất cả chủ đề</h2>
        <span>
          {lessons.length} bài · {totalSentences} câu
        </span>
      </div>
      <div className="earGrid">
        {topics.map(([slug, title, desc], i) => {
          const group = byCategory.get(slug) ?? [];
          const levels = [...new Set(group.map((l) => l.level))].sort();
          const Icon = icons[i];
          const completed = group.filter(
            (l) => (progressMap.get(l.id)?.done ?? 0) === l.count,
          ).length;
          return (
            <a className="earTopic" key={slug} href={site("/exercises/" + slug)}>
              <i aria-hidden="true">
                <Icon size={30} strokeWidth={1.9} />
              </i>
              <div>
                <strong>{title}</strong>
                <span>{desc}</span>
                <small>
                  {levels.join(" – ")} · {group.length} bài nghe
                </small>
                {completed > 0 && (
                  <span className="earDone">
                    Đã hoàn thành {completed}/{group.length} bài
                  </span>
                )}
              </div>
              <ChevronRight size={17} aria-hidden="true" />
            </a>
          );
        })}
      </div>
      <p className="earInfo">
        Tất cả bài đều là bản nghe tự biên soạn, dùng giọng đọc tổng hợp. Các
        nhóm luyện thi và bài nói chỉ dùng để luyện tập.
      </p>
    </>
  );
}

function Category({ lessons }: { lessons: ListenLesson[] }) {
  const [q, type] = useState("");
  const [level, choose] = useState("");
  const deferredQ = useDeferredValue(q);
  const query = deferredQ.toLowerCase().trim();
  const isFiltered = Boolean(query || level);

  const progressMap = useMemo(() => readProgressMap(lessons), [lessons]);
  const levels = useMemo(
    () => [...new Set(lessons.map((l) => l.level))].sort(),
    [lessons],
  );
  const { shown, groupedSections } = useMemo(() => {
    const filtered = lessons.filter(
      (l) =>
        (!level || l.level === level) &&
        (!query || l.title.toLowerCase().includes(query)),
    );
    const bySection = new Map<string, ListenLesson[]>();
    for (const l of filtered) {
      const list = bySection.get(l.section);
      if (list) list.push(l);
      else bySection.set(l.section, [l]);
    }
    return {
      shown: filtered,
      groupedSections: Array.from(bySection.entries()),
    };
  }, [lessons, level, query]);

  const clearFilters = () => {
    type("");
    choose("");
  };

  return (
    <>
      <a className="earBack" href={site("/exercises")}>
        <ChevronLeft size={16} aria-hidden="true" /> Tất cả chủ đề
      </a>
      <div className="earHeading">
        <h1>{lessons[0].categoryTitle}</h1>
        <form onSubmit={(ev) => ev.preventDefault()} role="search">
          <label>
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              value={q}
              onChange={(ev) => type(ev.target.value)}
              placeholder="Tìm bài nghe…"
              aria-label="Tìm bài nghe"
              enterKeyHint="search"
            />
          </label>
          {levels.length > 1 && (
            <select
              aria-label="Trình độ"
              value={level}
              onChange={(ev) => choose(ev.target.value)}
            >
              <option value="">Tất cả trình độ</option>
              {levels.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          )}
          {isFiltered && (
            <button
              type="button"
              className="earClear"
              onClick={clearFilters}
              aria-label="Xóa bộ lọc"
            >
              <X size={15} aria-hidden="true" /> Xóa lọc
            </button>
          )}
        </form>
      </div>
      {isFiltered && (
        <p className="earFilterMeta" role="status" aria-live="polite">
          Hiện {shown.length} / {lessons.length} bài
        </p>
      )}
      {lessons[0].category === "numbers" && (
        <p className="earNote">
          Với số điện thoại, gõ dãy chữ số liền nhau. Với câu đầy đủ, viết số
          bằng chữ tiếng Anh.
        </p>
      )}
      {lessons[0].category === "spelling-names" && (
        <p className="earNote">
          Ghép các chữ cái bạn nghe được thành một tên, không thêm khoảng trắng.
        </p>
      )}
      {groupedSections.map(([section, items]) => {
        const completed = items.filter(
          (l) => (progressMap.get(l.id)?.done ?? 0) === l.count,
        ).length;
        return (
          <details
            className="earGroup"
            key={section + (isFiltered ? ":f" : "")}
            open={isFiltered || groupedSections.length <= 2}
          >
            <summary>
              {section} · {items.length} bài
              {completed > 0 && (
                <span className="earDone">
                  {" "}
                  · Đã xong {completed}/{items.length}
                </span>
              )}
            </summary>
            <div className="earGrid">
              {items.map((l) => {
                const done = progressMap.get(l.id)?.done ?? 0;
                return (
                  <a className="earTopic" key={l.id} href={site(lessonUrl(l))}>
                    <i aria-hidden="true">
                      <Play size={20} fill="currentColor" />
                    </i>
                    <div>
                      <strong>
                        {l.number}. {l.title}
                      </strong>
                      <small>
                        {l.count} câu · {l.level}
                      </small>
                      {done > 0 && (
                        <span className={done === l.count ? "earDone" : undefined}>
                          {done === l.count ? "Hoàn thành" : done + " câu đúng"}
                        </span>
                      )}
                    </div>
                  </a>
                );
              })}
            </div>
          </details>
        );
      })}
      {!shown.length && (
        <p className="earEmpty" role="status">
          Không có bài phù hợp.{" "}
          <button type="button" className="earClear" onClick={clearFilters}>
            Xóa bộ lọc
          </button>
        </p>
      )}
    </>
  );
}

export function Dictation({ onCorrect }: { onCorrect: () => void }) {
  const [lessons, set] = useState<ListenLesson[]>();
  const [failed, error] = useState(false);
  const [attempt, retry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    error(false);
    apiFetch("/api/dictation/catalog", { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        if (!Array.isArray(data) || !data.length) throw Error();
        if (!controller.signal.aborted) set(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) error(true);
      });
    return () => controller.abort();
  }, [attempt]);

  if (failed)
    return (
      <section className="ear">
        <p className="earAlert" role="alert">
          Không tải được kho bài nghe.{" "}
          <button
            type="button"
            className="primary"
            onClick={() => retry((n) => n + 1)}
          >
            Thử lại
          </button>
        </p>
      </section>
    );
  if (!lessons)
    return (
      <section className="ear">
        <p role="status">Đang mở kho bài nghe…</p>
      </section>
    );

  const path = appPath().replace(/\/$/, "");
  const lessonIndex = lessons.findIndex((l) => lessonUrl(l) === path);
  if (lessonIndex >= 0) {
    const lesson = lessons[lessonIndex];
    return (
      <Listening
        key={lesson.id}
        lesson={lesson}
        next={lessons[lessonIndex + 1]}
        onCorrect={onCorrect}
      />
    );
  }
  const group = lessons.filter((l) => "/exercises/" + l.category === path);
  return (
    <section className="ear">
      {path === "/exercises" ? (
        <Catalog lessons={lessons} />
      ) : group.length ? (
        <Category lessons={group} />
      ) : (
        <div className="earNotFound">
          <h1>Không tìm thấy bài nghe</h1>
          <a className="earBack" href={site("/exercises")}>
            <ChevronLeft size={16} aria-hidden="true" /> Về kho bài nghe
          </a>
        </div>
      )}
    </section>
  );
}
