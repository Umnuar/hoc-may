import { site,appPath,apiFetch } from "./site";
import { useEffect, useState } from "react";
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
  ChevronRight,
  Search,
  Headphones,
  Play,
  ArrowRight,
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
function progress(l: ListenLesson) {
  try {
    const data = JSON.parse(
      window.localStorage.getItem("hocmay.listen." + l.id) ?? "null",
    );
    const done = Object.values<{ status?: string }>(data?.items ?? {}).filter(
      (item) => item.status === "correct",
    ).length;
    return {
      done,
      resume: data && done < l.count && Object.keys(data.items).length > 0,
      updated: Number(data?.updated) || 0,
    };
  } catch {
    return { done: 0, resume: false, updated: 0 };
  }
}
function cover(lessons: ListenLesson[]) {
  const active = lessons
    .filter((l) => progress(l).resume)
    .sort((a, b) => progress(b).updated - progress(a).updated)[0];
  const next =
    active ?? lessons.find((l) => progress(l).done < l.count) ?? lessons[0];
  return (
    <div className="earHero">
      <div>
        <small>
          <Headphones size={17} /> DICTATION · NGHE CHÉP CHÍNH TẢ
        </small>
        <h1>Nghe cùng Mây</h1>
        <p>Nghe từng câu, gõ lại và cùng Mây sửa những từ chưa đúng.</p>
        <a href={site(lessonUrl(next))}>
          {active ? "Tiếp tục" : "Nghe thử"} · {next.title}
          <ArrowRight size={18} />
        </a>
      </div>
      <div aria-hidden className="earArt">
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
          <image href={site("/may.svg")} x="13" y="35" width="164" height="142" />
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
  return (
    <>
      {cover(lessons)}
      <div className="earHeading">
        <h2>Tất cả chủ đề</h2>
        <span>
          {lessons.length} bài · {lessons.reduce((n, l) => n + l.count, 0)} câu
        </span>
      </div>
      <div className="earGrid">
        {topics.map(([slug, title, desc], i) => {
          const group = lessons.filter((l) => l.category === slug);
          const levels = [...new Set(group.map((l) => l.level))].sort();
          const Icon = icons[i];
          const completed = group.filter(
            (l) => progress(l).done === l.count,
          ).length;
          return (
            <a className="earTopic" key={slug} href={site("/exercises/" + slug)}>
              <i>
                <Icon size={32} strokeWidth={1.9} />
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
              <ChevronRight size={17} />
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
  const [q, type] = useState(""),
    [level, choose] = useState("");
  const [filter, apply] = useState({ q: "", level: "" });
  const shown = lessons.filter(
    (l) =>
      (!filter.level || l.level === filter.level) &&
      l.title.toLowerCase().includes(filter.q),
  );
  const sections = Array.from(new Set(shown.map((l) => l.section)));
  return (
    <>
      <a className="earBack" href={site("/exercises")}>
        Tất cả chủ đề <ChevronRight size={16} />
      </a>
      <div className="earHeading">
        <h1>{lessons[0].categoryTitle}</h1>
        <form
          onSubmit={(ev) => {
            ev.preventDefault();
            apply({ q: q.toLowerCase().trim(), level });
          }}
        >
          <label>
            <Search size={16} />
            <input
              type="search"
              value={q}
              onChange={(ev) => type(ev.target.value)}
              placeholder="Tìm bài nghe…"
              aria-label="Tìm bài nghe"
            />
          </label>
          <select
            aria-label="Trình độ"
            value={level}
            onChange={(ev) => choose(ev.target.value)}
          >
            <option value="">Tất cả trình độ</option>
            {[...new Set(lessons.map((l) => l.level))].sort().map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
          <button className="primary">Lọc bài</button>
        </form>
      </div>
      {lessons[0].category === "numbers" && (
        <p>
          Với số điện thoại, gõ dãy chữ số liền nhau. Với câu đầy đủ, viết số
          bằng chữ tiếng Anh.
        </p>
      )}
      {lessons[0].category === "spelling-names" && (
        <p>
          Ghép các chữ cái bạn nghe được thành một tên, không thêm khoảng trắng.
        </p>
      )}
      {sections.map((section) => {
        const items = shown.filter((l) => l.section === section);
        const completed = items.filter(
          (l) => progress(l).done === l.count,
        ).length;
        return (
          <details
            className="earGroup"
            key={section + filter.q + filter.level}
            open={!!(filter.q || filter.level)}
          >
            <summary>
              {section} · {items.length} bài{" "}
              {completed > 0 && (
                <span className="earDone">
                  {" "}
                  · Đã xong {completed}/{items.length}
                </span>
              )}
            </summary>
            <div className="earGrid">
              {items.map((l) => {
                const { done } = progress(l);
                return (
                  <a className="earTopic" key={l.id} href={site(lessonUrl(l))}>
                    <i>
                      <Play size={22} fill="currentColor" />
                    </i>
                    <div>
                      <strong>
                        {l.number}. {l.title}
                      </strong>
                      <small>
                        {l.count} câu · {l.level}
                      </small>
                      {done > 0 && (
                        <span>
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
        <p>
          Không có bài phù hợp.{" "}
          <button
            onClick={() => {
              apply({ q: "", level: "" });
              type("");
              choose("");
            }}
          >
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
  useEffect(() => {
    const controller = new AbortController();
    apiFetch("/api/dictation/catalog", { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        if (!Array.isArray(data) || !data.length) throw Error();
        set(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) error(true);
      });
    return () => controller.abort();
  }, []);
  if (failed)
    return (
      <p>
        Không tải được kho bài nghe.{" "}
        <button onClick={() => window.location.reload()}>Thử lại</button>
      </p>
    );
  if (!lessons) return <p role="status">Đang mở kho bài nghe…</p>;
  const path = appPath().replace(/\/$/, "");
  const group = lessons.filter((l) => "/exercises/" + l.category === path);
  const lesson = lessons.find((l) => lessonUrl(l) === path);
  if (lesson)
    return (
      <Listening
        lesson={lesson}
        next={lessons[lessons.indexOf(lesson) + 1]}
        onCorrect={onCorrect}
      />
    );
  return (
    <section className="ear">
      {path === "/exercises" ? (
        <Catalog lessons={lessons} />
      ) : group.length ? (
        <Category lessons={group} />
      ) : (
        <>
          <h2>Không tìm thấy bài nghe</h2>
          <a href={site("/exercises")}>Về kho bài nghe</a>
        </>
      )}
    </section>
  );
}
