import { lazy, Suspense, useEffect, useState } from "react";
import { ArrowUpRight, Moon, Sun } from "lucide-react";
import { Logo } from "./art";
import type { Journal } from "./Writing";
import { FullscreenButton } from "./FullscreenButton";
import { appPath, site } from "./site";

const Dictation = lazy(async () => {
  const [module] = await Promise.all([
    import("./Dictation"),
    import.meta.env?.MODE && import("./dictation.css"),
    import.meta.env?.MODE && import("./listening.css"),
  ]);
  return { default: module.Dictation };
});
const Paragraph = lazy(async () => {
  const [module] = await Promise.all([
    import("./Paragraph"),
    import.meta.env?.MODE && import("./writing.css"),
    import.meta.env?.MODE && import("./paragraph.css"),
  ]);
  return { default: module.Paragraph };
});
const Writing = lazy(async () => ({
  default: (await import("./Writing")).Writing,
}));

const storageKey = "hocmay.v1";
type Progress = { night?: boolean; journal?: Journal; days: string[] };
function read(): Progress {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) || "{}");
    return { ...value, days: Array.isArray(value?.days) ? value.days : [] };
  } catch {
    return { days: [] };
  }
}

const skills = [
  {
    name: "Dictation",
    path: "/exercises",
    text: "Nghe và chép lại",
    image: "lab-dictation.svg",
  },
  {
    name: "Writing",
    path: "/writing",
    text: "Viết câu và đoạn văn",
    image: "lab-writing.svg",
  },
];

export function App() {
  const [data, set] = useState(read);
  const [error, warn] = useState(false);
  const night =
    data.night ??
    window.matchMedia?.("(prefers-color-scheme: dark)").matches ??
    false;
  useEffect(() => {
    document.documentElement.dataset.theme = night ? "night" : "day";
  }, [night]);
  const path = appPath();
  const active = skills.find(
    (s) => path === s.path || path.startsWith(s.path + "/"),
  );
  useEffect(() => {
    document.title = active
      ? active.name + " · Học Mây"
      : "Học Mây · Dictation & Writing";
  }, [active]);
  function update(next: Progress) {
    set(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      warn(false);
    } catch {
      warn(true);
    }
  }
  function record(days: string[]) {
    if (days.some((d) => !data.days.includes(d)))
      update({ ...data, days: [...new Set([...data.days, ...days])] });
  }
  return (
    <>
      <a className="skip" href="#lesson">
        Đến nội dung chính
      </a>
      <header className="appBar">
        <div className="wrap bar">
          <a className="logo" href={site("/")} aria-label="Học Mây">
            <Logo />
            <span>Học Mây</span>
          </a>
          {active && (
            <nav aria-label="Luyện tiếng Anh">
              {skills.map((s) => (
                <a
                  key={s.path}
                  href={site(s.path)}
                  aria-current={s === active ? "page" : undefined}
                >
                  {s.name}
                </a>
              ))}
            </nav>
          )}
          <div className="user">
            <FullscreenButton />
            <button
              className="theme"
              aria-label={night ? "Bật giao diện sáng" : "Bật giao diện tối"}
              onClick={() => update({ ...data, night: !night })}
            >
              {night ? <Sun size={19} /> : <Moon size={19} />}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap" id="lesson" tabIndex={-1}>
        {error && <p role="alert">Trình duyệt không thể lưu tiến độ.</p>}
        <Suspense fallback={<p role="status">Đang mở {active?.name}…</p>}>
          {active === skills[0] ? (
            <Dictation
              onCorrect={() => record([new Date().toLocaleDateString("sv-SE")])}
            />
          ) : active === skills[1] ? (
            <Paragraph
              onDays={record}
              legacy={
                <Writing
                  journal={data.journal ?? {}}
                  save={(journal) => update({ ...data, journal })}
                />
              }
            />
          ) : (
            <section className="start">
              <h1>Hôm nay bạn muốn luyện gì?</h1>
              <div className="skills">
                {skills.map((s) => (
                  <a key={s.path} href={site(s.path)}>
                    <img
                      src={site("/" + s.image)}
                      width="112"
                      height="96"
                      alt=""
                    />
                    <div>
                      <h2>{s.name}</h2>
                      <span>{s.text}</span>
                    </div>
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                ))}
              </div>
            </section>
          )}
        </Suspense>
      </main>
    </>
  );
}
