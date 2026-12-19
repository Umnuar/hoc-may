import { site,apiFetch } from "./site";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Settings2,
  RotateCcw,
  Headphones,
  BookOpen,
  CheckCircle2,
  Mic,
  Volume2,
  NotebookPen,
  X,
  Play,
  Pause,
  TriangleAlert,
} from "lucide-react";
import { lessonUrl, type ListenLesson } from "./listenTypes";

type Sentence = { text: string; translation: string };
type Result = {
  correct: boolean;
  canonical: string;
  firstWrong: string | null;
  masked: string[];
  answer?: string;
  translation?: string;
};
type Item = {
  draft?: string;
  note?: string;
  answer?: string;
  translation?: string;
  status?: "correct" | "skipped";
};
type Progress = { index: number; items: Record<number, Item> };
const speeds = [
  0.25, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.75, 2,
];
const base = {
  replay: "Control",
  toggle: "`",
  auto: false,
  gap: 0.5,
  suggest: false,
  tips: true,
  immediate: true,
  full: false,
  vi: false,
  rate: 1,
  scroll: true,
};
const shortcutKeys = ["Control", "`", "F2", "F4", "Alt", "Escape"];
function read<T>(key: string, defaults: T): T {
  try {
    return {
      ...defaults,
      ...JSON.parse(window.localStorage.getItem(key) || "{}"),
    };
  } catch {
    return defaults;
  }
}
function save(key: string, data: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
const configKey = "hocmay.listen.settings";
const keyTitle = (key: string) => (key === "Control" ? "Ctrl" : key);
type Recognition = {
  lang: string;
  start(): void;
  abort(): void;
  onresult: (event: { results: { transcript: string }[][] }) => void;
  onerror: () => void;
  onend: () => void;
};
type SpeechAPI = new () => Recognition;
function Pronunciation({ sentence }: { sentence: string }) {
  const [word, pick] = useState("");
  const [ipa, set] = useState<{ us: string; uk: string }>();
  const [error, warn] = useState("");
  useEffect(() => {
    if (!word) return;
    const controller = new AbortController();
    apiFetch("/api/dictation/ipa?word=" + encodeURIComponent(word), {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (!controller.signal.aborted) set(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) set({ us: "", uk: "" });
      });
    return () => controller.abort();
  }, [word]);
  function speak(lang: string) {
    const synth = window.speechSynthesis;
    if (!synth) return warn("Trình duyệt này chưa hỗ trợ đọc từ.");
    synth.cancel();
    const voice = synth
      .getVoices()
      .find((v) => v.lang.toLowerCase() === lang.toLowerCase());
    const u = new SpeechSynthesisUtterance(word);
    u.lang = lang;
    if (voice) u.voice = voice;
    warn(voice ? "" : "Giọng đọc phụ thuộc vào giọng đã cài trên máy.");
    u.onerror = () => warn("Không phát được giọng đọc này.");
    synth.speak(u);
  }
  return (
    <>
      <h3>Phát âm</h3>
      <p>Chọn một từ để nghe và tra phiên âm.</p>
      <div className="ls-words">
        {sentence.split(/\s+/).map((part, i) => {
          const value = part.replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, "");
          return (
            <button
              key={i}
              disabled={!value}
              aria-pressed={value === word}
              onClick={() => {
                if (word !== value) {
                  set(undefined);
                  pick(value);
                  warn("");
                }
              }}
            >
              {part}
            </button>
          );
        })}
      </div>
      {word && (
        <div className="ls-sound">
          <b>{word}</b>
          {(["us", "uk"] as const).map((code) => (
            <button
              key={code}
              onClick={() => speak(code === "us" ? "en-US" : "en-GB")}
            >
              <Volume2 size={16} />
              {code.toUpperCase()} {ipa ? ipa[code] || "Chưa có IPA" : "…"}
            </button>
          ))}
          {error && <p>{error}</p>}
        </div>
      )}
    </>
  );
}

export function Listening({
  lesson,
  next,
  onCorrect,
}: {
  lesson: ListenLesson;
  next?: ListenLesson;
  onCorrect?: () => void;
}) {
  const key = "hocmay.listen." + lesson.id;
  const [progress, store] = useState(() =>
    read<Progress>(key, { index: 0, items: {} }),
  );
  const [config, setConfig] = useState(() => read(configKey, base));
  const [tab, setTab] = useState(false);
  const [fullIndex, track] = useState(0);
  const [transcript, load] = useState<Sentence[]>([]);
  const [playing, setPlaying] = useState(false);
  const [repeat, loop] = useState(false);
  const [result, mark] = useState<Result>();
  const [revealed, reveal] = useState(false);
  const [summary, finish] = useState(false);
  const [busy, wait] = useState(false);
  const [notice, notify] = useState("");
  const [storageError, caution] = useState(false);
  const [recording, listen] = useState(false);
  const [notes, edit] = useState(false);
  const player = useRef<HTMLAudioElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const settings = useRef<HTMLDialogElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const playNext = useRef(false);
  const speech = useRef<Recognition | null>(null);
  const selected = useRef<HTMLButtonElement>(null);
  const request = useRef<AbortController | null>(null);
  const index = tab ? fullIndex : progress.index;
  const item = progress.items[index] ?? {};
  const done = !!item.status;
  const total = lesson.count;
  const items = Object.values(progress.items);
  const correct = items.filter((i) => i.status === "correct").length;
  const skipped = items.filter((i) => i.status === "skipped").length;
  const missing = Array.from({ length: total }, (_, i) => i).filter(
    (i) => !progress.items[i]?.status,
  );
  const web = window as Window & {
    SpeechRecognition?: SpeechAPI;
    webkitSpeechRecognition?: SpeechAPI;
  };
  const MicAPI = web.SpeechRecognition || web.webkitSpeechRecognition;
  function patch(data: Partial<Item>) {
    store((p) => ({
      ...p,
      items: { ...p.items, [index]: { ...p.items[index], ...data } },
    }));
  }
  function update(data: Partial<typeof base>) {
    setConfig((old) => ({ ...old, ...data }));
  }
  useEffect(() => {
    if (!save(key, { ...progress, updated: Date.now() })) caution(true);
  }, [progress, key]);
  useEffect(() => {
    if (!save(configKey, config)) caution(true);
  }, [config]);
  useEffect(() => {
    if (player.current) player.current.playbackRate = config.rate;
  }, [index, config.rate, tab, summary]);
  useEffect(() => {
    clearTimeout(timer.current);
  }, [config.auto, config.gap, done]);
  useEffect(() => {
    if (!tab || transcript.length) return;
    const c = new AbortController();
    apiFetch("/api/dictation/" + lesson.id + "/transcript", { signal: c.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        if (!c.signal.aborted) load(data);
      })
      .catch(() => {
        if (!c.signal.aborted)
          notify("Không tải được lời bài nghe. Mở lại thẻ để thử lại.");
      });
    return () => c.abort();
  }, [tab, lesson.id, transcript.length]);
  useEffect(() => {
    if (tab && config.scroll && selected.current) {
      const el = selected.current,
        parent = el.parentElement!;
      parent.scrollTop =
        el.offsetTop - (parent.clientHeight - el.clientHeight) / 2;
    }
  }, [index, tab, transcript, config.scroll]);
  function stopRecording() {
    const s = speech.current;
    speech.current = null;
    s?.abort();
    listen(false);
  }
  function stop() {
    setPlaying(false);
    clearTimeout(timer.current);
    player.current?.pause();
    stopRecording();
    request.current?.abort();
    request.current = null;
    wait(false);
    playNext.current = false;
  }
  function play(restart = true) {
    clearTimeout(timer.current);
    const audio = player.current;
    if (!audio) return;
    if (restart) audio.currentTime = tab ? lesson.starts[index] : 0;
    audio.playbackRate = config.rate;
    audio.play().catch((err) => {
      if (err.name !== "AbortError" && audio === player.current)
        notify("Chưa phát được âm thanh. Hãy bấm phát trên thanh nghe.");
    });
  }
  function togglePlay() {
    if (player.current?.paused) play(false);
    else player.current?.pause();
  }
  useEffect(() => {
    if (!tab && !summary) field.current?.focus({ preventScroll: true });
    if (playNext.current) {
      playNext.current = false;
      play();
    }
    return () => {
      clearTimeout(timer.current);
      request.current?.abort();
      speech.current?.abort();
    };
  }, [index, tab, summary]);
  function reset() {
    stop();
    notify("");
    mark(undefined);
    reveal(false);
    edit(false);
    finish(false);
  }
  function go(i: number, start = true) {
    if (i < 0 || i >= total) return;
    if (tab && player.current) {
      track(i);
      player.current.currentTime = lesson.starts[i];
      if (start) play(false);
      return;
    }
    if (i === index && !summary) {
      if (start) play();
      return;
    }
    reset();
    playNext.current = start;
    if (tab) track(i);
    else store((p) => ({ ...p, index: i }));
  }
  function switchTab(full: boolean) {
    if (tab === full) return;
    reset();
    setTab(full);
    if (full) track(index);
  }
  function nextSentence() {
    if (index === total - 1) {
      stop();
      finish(true);
    } else go(index + 1);
  }
  function ended() {
    if (tab) {
      if (repeat) play();
      else track(total - 1);
    } else if (config.auto && !done && !busy)
      timer.current = window.setTimeout(() => play(), config.gap * 1000);
  }
  function change(value: string) {
    mark(undefined);
    reveal(false);
    patch({ draft: value });
  }
  async function check(skip = false, full = config.full, forceReveal = false) {
    if (request.current || done || (!skip && !item.draft?.trim())) return;
    clearTimeout(timer.current);
    stopRecording();
    notify("");
    wait(true);
    const c = new AbortController();
    request.current = c;
    const timeout = window.setTimeout(() => c.abort(), 15000);
    try {
      const res = await apiFetch(
        "/api/dictation/" + lesson.id + "/" + index + "/check",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: c.signal,
          body: JSON.stringify({ text: item.draft ?? "", full, skip }),
        },
      );
      if (!res.ok) throw Error();
      const data: Result = await res.json();
      if (request.current !== c) return;
      if (skip || data.correct) {
        player.current?.pause();
        patch({
          answer: data.answer ?? data.canonical,
          translation: data.translation,
          status: skip ? "skipped" : "correct",
        });
        mark(undefined);
        if (!skip) onCorrect?.();
      } else {
        mark(data);
        reveal(config.immediate || forceReveal);
        if (data.canonical) {
          const rest = (item.draft ?? "")
            .trim()
            .split(/\s+/)
            .slice(data.canonical.split(/\s+/).length);
          patch({ draft: [data.canonical, ...rest].join(" ") });
        }
      }
    } catch {
      if (request.current === c)
        notify("Chưa kiểm tra được. Bản gõ vẫn còn, hãy thử lại.");
    } finally {
      clearTimeout(timeout);
      if (request.current === c) {
        request.current = null;
        wait(false);
        field.current?.focus({ preventScroll: true });
      }
    }
  }
  function enter() {
    if (done) nextSentence();
    else if (result && !revealed) reveal(true);
    else void check();
  }
  function mic() {
    if (recording || !MicAPI) {
      stopRecording();
      return;
    }
    player.current?.pause();
    clearTimeout(timer.current);
    notify("");
    const s = new MicAPI();
    speech.current = s;
    s.lang = "en-US";
    s.onresult = (event) => {
      if (speech.current === s)
        change(
          [item.draft, event.results[0][0].transcript]
            .filter(Boolean)
            .join(" "),
        );
    };
    s.onerror = () => {
      if (speech.current === s)
        notify(
          "Chưa nghe được giọng nói. Kiểm tra quyền micro hoặc gõ câu trả lời.",
        );
    };
    s.onend = () => {
      if (speech.current === s) {
        listen(false);
        speech.current = null;
      }
    };
    try {
      s.start();
      listen(true);
    } catch {
      stopRecording();
      notify("Trình duyệt không mở được micro.");
    }
  }
  const loneModifier = useRef("");
  useEffect(() => {
    function run(k: string) {
      if (k === config.replay) play();
      else if (k === config.toggle) togglePlay();
    }
    function down(ev: KeyboardEvent) {
      loneModifier.current = "";
      if (settings.current?.open || summary || ev.isComposing) return;
      const target = ev.target as HTMLElement;
      if (target.closest?.("select,input,audio,textarea:not(.ls-entry)"))
        return;
      if (tab) {
        if (
          ev.key === " " &&
          !target.closest?.("button:not(.ls-transcript button,.ls-tabs button)")
        ) {
          ev.preventDefault();
          togglePlay();
        }
        if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") {
          ev.preventDefault();
          go(index + (ev.key === "ArrowLeft" ? -1 : 1));
        }
      } else if ([config.replay, config.toggle].includes(ev.key)) {
        if (ev.key === "Control" || ev.key === "Alt")
          loneModifier.current = ev.key;
        else {
          ev.preventDefault();
          if (!ev.repeat) run(ev.key);
        }
      }
    }
    function up(ev: KeyboardEvent) {
      if (loneModifier.current === ev.key && !settings.current?.open)
        run(ev.key);
      loneModifier.current = "";
    }
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  });
  const arrows = (
    <div className="ls-flex">
      <button
        aria-label="Câu trước"
        disabled={index === 0}
        onClick={() => go(index - 1)}
      >
        <ChevronLeft />
      </button>
      <b>
        {index + 1} / {total}
      </b>
      <button
        aria-label="Câu sau"
        disabled={index === total - 1}
        onClick={() => go(index + 1)}
      >
        <ChevronRight />
      </button>
    </div>
  );
  const translate = (
    <label>
      <input
        type="checkbox"
        checked={config.vi}
        onChange={(e) => update({ vi: e.target.checked })}
      />
      Tiếng Việt
    </label>
  );
  const audio = (
    <div className="ls-audio">
      <button
        className="ls-play"
        onClick={togglePlay}
        aria-label={
          playing ? "Tạm dừng" : tab ? "Phát toàn bài" : "Phát câu này"
        }
      >
        {playing ? (
          <Pause size={21} fill="currentColor" />
        ) : (
          <Play size={21} fill="currentColor" />
        )}
      </button>
      <audio
        aria-label={tab ? "Toàn bài" : "Câu " + (index + 1)}
        key={tab ? "full" : index}
        ref={player}
        controls
        preload="metadata"
        src={site("/dictation/" + lesson.id + "/" + (tab ? "full" : index) + ".mp3")}
        onLoadedMetadata={(ev) => {
          ev.currentTarget.playbackRate = config.rate;
          if (tab && index > 0)
            ev.currentTarget.currentTime = lesson.starts[index];
        }}
        onTimeUpdate={(ev) => {
          if (!tab) return;
          const el = ev.currentTarget;
          if (
            repeat &&
            !el.seeking &&
            !el.paused &&
            el.currentTime >= lesson.starts[index + 1] &&
            el.currentTime - lesson.starts[index + 1] < 0.6
          ) {
            el.currentTime = lesson.starts[index];
            return;
          }
          const after = lesson.starts.findIndex(
            (t) => t > el.currentTime + 0.001,
          );
          const actual = after < 0 ? total - 1 : Math.max(0, after - 1);
          if (actual !== index) track(actual);
        }}
        onSeeked={(ev) => {
          if (tab) {
            const t = ev.currentTarget.currentTime;
            track(
              Math.max(
                0,
                lesson.starts.filter((x) => x <= t + 0.001).length - 1,
              ),
            );
          }
        }}
        onPause={(ev) => {
          if (ev.currentTarget === player.current) setPlaying(false);
        }}
        onEnded={() => {
          setPlaying(false);
          ended();
        }}
        onPlay={() => {
          setPlaying(true);
          clearTimeout(timer.current);
          stopRecording();
        }}
        onError={() =>
          notify("Không tải được âm thanh câu này. Hãy thử phát lại.")
        }
      />
      <select
        aria-label="Tốc độ nghe"
        value={config.rate}
        onChange={(ev) => update({ rate: Number(ev.target.value) })}
      >
        {speeds.map((n) => (
          <option key={n} value={n}>
            {n}×
          </option>
        ))}
      </select>
    </div>
  );
  return (
    <section className="ls">
      <div className="ls-path">
        <a href={site("/exercises")}>Luyện nghe</a> /{" "}
        <a href={site("/exercises/" + lesson.category)}>{lesson.categoryTitle}</a> /
        Bài {lesson.number}
      </div>
      <div className="ls-bar">
        <h1>{lesson.title}</h1>
        <b className="ls-level">{lesson.level}</b>
      </div>
      <div className="ls-tabs">
        <button aria-pressed={!tab} onClick={() => switchTab(false)}>
          <Headphones size={19} />
          Chép chính tả
        </button>
        <button aria-pressed={tab} onClick={() => switchTab(true)}>
          <BookOpen size={19} />
          Lời bài nghe
        </button>
      </div>
      {notice && <p role="alert">{notice}</p>}
      {storageError && <p role="alert">Trình duyệt không thể lưu tiến độ.</p>}
      {summary ? (
        <section className="ls-card ls-summary">
          <img src={site("/may.svg")} width={96} alt="Mây" />
          <h2>
            {missing.length
              ? "Bạn còn " + missing.length + " câu chưa làm"
              : "Bạn đã nghe hết bài!"}
          </h2>
          <p>
            {correct} câu đúng · {skipped} câu đã xem đáp án · {total} câu tất
            cả
          </p>
          <div className="ls-flex">
            {missing.length > 0 && (
              <button className="ls-primary" onClick={() => go(missing[0])}>
                Tiếp tục
              </button>
            )}
            {skipped > 0 && (
              <button
                onClick={() => {
                  store((p) => ({
                    ...p,
                    items: Object.fromEntries(
                      Object.entries(p.items).map(([k, v]) => [
                        k,
                        v.status === "skipped" ? { note: v.note } : v,
                      ]),
                    ),
                  }));
                  go(
                    Number(
                      Object.keys(progress.items).find(
                        (k) => progress.items[Number(k)].status === "skipped",
                      ),
                    ),
                  );
                }}
              >
                Ôn câu bỏ qua
              </button>
            )}
            {!missing.length && (
              <button
                onClick={() => {
                  store((p) => ({
                    ...p,
                    items: Object.fromEntries(
                      Object.entries(p.items).map(([k, v]) => [
                        k,
                        { note: v.note },
                      ]),
                    ),
                  }));
                  go(0);
                }}
              >
                <RotateCcw size={16} />
                Luyện lại
              </button>
            )}
            {next && <a href={site(lessonUrl(next))}>Bài tiếp theo →</a>}
          </div>
        </section>
      ) : (
        <>
          <div className="ls-card">
            <div className="ls-bar ls-head">
              {arrows}
              {!tab ? (
                <>
                  <span>
                    {correct} đúng · {skipped} bỏ qua
                  </span>
                  <button
                    onClick={() => {
                      stop();
                      settings.current?.showModal();
                    }}
                  >
                    <Settings2 size={18} />
                    Cài đặt
                  </button>
                </>
              ) : (
                <div className="ls-flex">
                  {translate}
                  <label>
                    <input
                      type="checkbox"
                      checked={repeat}
                      onChange={(ev) => loop(ev.target.checked)}
                    />
                    Lặp câu
                  </label>
                </div>
              )}
            </div>
            {!tab && (
              <div className="ls-meter">
                {Array.from({ length: total }, (_, j) => (
                  <button
                    key={j}
                    aria-label={"Câu " + (j + 1)}
                    title={"Câu " + (j + 1)}
                    aria-description={
                      progress.items[j]?.status === "correct"
                        ? "Đã đúng"
                        : progress.items[j]?.status === "skipped"
                          ? "Đã xem đáp án"
                          : "Chưa làm"
                    }
                    aria-current={j === index ? "step" : undefined}
                    className={progress.items[j]?.status}
                    onClick={() => go(j)}
                  />
                ))}
              </div>
            )}
            <div className="ls-grid">
              <div>
                {audio}
                {tab ? (
                  <>
                    <div className="ls-quote" lang="en">
                      {transcript[index]?.text || (!notice ? "Đang tải…" : "")}
                      {config.vi && (
                        <p lang="vi">{transcript[index]?.translation}</p>
                      )}
                    </div>
                    {config.tips && (
                      <p className="ls-fine">
                        Space phát / dừng · ← → chuyển câu
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <div
                      className={
                        "ls-field " + (item.status || (result ? "wrong" : ""))
                      }
                    >
                      <textarea
                        className="ls-entry"
                        aria-invalid={!!result && !done}
                        lang="en"
                        placeholder={
                          lesson.category === "spelling-names"
                            ? "Gõ tên liền chữ, ví dụ Anna"
                            : lesson.section === "Phone numbers"
                              ? "Gõ các chữ số liền nhau"
                              : "Gõ lại câu bạn vừa nghe…"
                        }
                        aria-label="Gõ lại câu tiếng Anh vừa nghe"
                        ref={field}
                        spellCheck={config.suggest}
                        autoCorrect={config.suggest ? "on" : "off"}
                        autoCapitalize={config.suggest ? "sentences" : "off"}
                        autoComplete="off"
                        maxLength={500}
                        value={done ? item.answer : (item.draft ?? "")}
                        readOnly={done || busy}
                        onChange={(ev) => change(ev.target.value)}
                        onKeyDown={(ev) => {
                          if (
                            ev.key === "Enter" &&
                            !ev.shiftKey &&
                            !ev.nativeEvent.isComposing
                          ) {
                            ev.preventDefault();
                            if (!ev.repeat) enter();
                          }
                        }}
                      />
                      <div className="ls-flex">
                        <button onClick={() => play()}>
                          <RotateCcw size={16} />
                          Nghe lại
                        </button>
                        {MicAPI && !done && (
                          <button
                            disabled={busy}
                            onClick={mic}
                            title="Trình duyệt có thể gửi âm thanh tới dịch vụ nhận dạng giọng nói"
                            aria-pressed={recording}
                          >
                            <Mic size={18} />
                            {recording ? "Dừng" : "Micro"}
                          </button>
                        )}
                      </div>
                    </div>
                    <div aria-live="polite">
                      {done ? (
                        <p className={"ls-status " + item.status}>
                          {item.status === "correct" ? (
                            <>
                              <CheckCircle2 size={19} />
                              Chính xác!{" "}
                              {correct === total
                                ? "Bạn đã đúng cả bài!"
                                : "Giỏi lắm!"}
                            </>
                          ) : (
                            "Đã xem đáp án"
                          )}
                        </p>
                      ) : (
                        result && (
                          <>
                            <p className="ls-status wrong">
                              <TriangleAlert size={18} />
                              Chưa khớp ở từ thứ{" "}
                              {(result.canonical
                                ? result.canonical.split(/\s+/).length
                                : 0) + 1}
                              .
                            </p>
                            {revealed ? (
                              <div className="ls-hint" lang="en">
                                {config.full && result.answer ? (
                                  result.answer
                                ) : (
                                  <>
                                    {result.canonical}{" "}
                                    <strong>
                                      {result.firstWrong ??
                                        "Bạn đã gõ thừa từ."}
                                    </strong>{" "}
                                    {result.masked.join(" ")}
                                  </>
                                )}
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  reveal(true);
                                  field.current?.focus();
                                }}
                              >
                                Xem gợi ý (Enter)
                              </button>
                            )}
                            <div className="ls-flex ls-options">
                              <label>
                                <input
                                  type="checkbox"
                                  checked={config.immediate}
                                  onChange={(ev) => {
                                    update({ immediate: ev.target.checked });
                                    reveal(ev.target.checked);
                                  }}
                                />
                                Gợi ý ngay
                              </label>
                              <label>
                                <input
                                  type="checkbox"
                                  checked={config.full}
                                  disabled={busy}
                                  onChange={(ev) => {
                                    const full = ev.target.checked;
                                    update({ full });
                                    if (full && !result.answer)
                                      void check(false, true, true);
                                    else if (full) reveal(true);
                                  }}
                                />
                                Hiện cả câu
                              </label>
                            </div>
                          </>
                        )
                      )}
                    </div>
                    <div className="ls-actions">
                      {done ? (
                        <>
                          <button onClick={() => edit(!notes)}>
                            <NotebookPen size={17} />
                            Ghi chú
                          </button>
                          <button
                            className="ls-primary ls-next"
                            onClick={nextSentence}
                          >
                            {index === total - 1 ? "Kết quả" : "Tiếp theo"}
                            <ArrowRight size={18} />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className="ls-primary ls-check"
                            disabled={busy || !item.draft?.trim()}
                            onClick={() =>
                              result && !revealed
                                ? (reveal(true), field.current?.focus())
                                : check()
                            }
                          >
                            {busy
                              ? "Đang kiểm tra…"
                              : result && !revealed
                                ? "Xem gợi ý"
                                : "Kiểm tra"}
                          </button>
                          <button
                            className="ls-skip"
                            disabled={busy}
                            onClick={() => check(true)}
                          >
                            Bỏ qua
                          </button>
                        </>
                      )}
                    </div>
                    {done && (notes || item.note) && (
                      <textarea
                        className="ls-note"
                        aria-label="Ghi chú câu này"
                        placeholder="Ghi lại từ khó hay mẹo nhớ…"
                        value={item.note ?? ""}
                        maxLength={1500}
                        onChange={(e) => patch({ note: e.target.value })}
                      />
                    )}
                    {config.tips && (
                      <p className="ls-fine">
                        <kbd>Enter</kbd>{" "}
                        {done
                          ? "tiếp tục"
                          : result && !revealed
                            ? "xem gợi ý"
                            : "kiểm tra"}{" "}
                        · <kbd>{keyTitle(config.replay)}</kbd> nghe lại ·{" "}
                        <kbd>{keyTitle(config.toggle)}</kbd> phát / dừng
                      </p>
                    )}
                  </>
                )}
              </div>
              {tab ? (
                <div>
                  <label>
                    <input
                      type="checkbox"
                      checked={config.scroll}
                      onChange={(e) => update({ scroll: e.target.checked })}
                    />
                    Tự cuộn theo câu
                  </label>
                  <div className="ls-transcript">
                    {transcript.map((line, i) => (
                      <button
                        ref={i === index ? selected : null}
                        key={i}
                        aria-pressed={i === index}
                        onClick={() => go(i)}
                      >
                        <time>
                          {Math.floor(lesson.starts[i] / 60)}:
                          {String(Math.floor(lesson.starts[i] % 60)).padStart(
                            2,
                            "0",
                          )}
                        </time>
                        <span lang="en">
                          {line.text}
                          {config.vi && (
                            <small lang="vi">{line.translation}</small>
                          )}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : done ? (
                <aside className="ls-result">
                  <div className="ls-bar">
                    <h3>Bản dịch</h3>
                    {translate}
                  </div>
                  {config.vi ? (
                    <p>{item.translation}</p>
                  ) : (
                    <p>Bật Tiếng Việt để xem nghĩa câu.</p>
                  )}
                  <Pronunciation key={index} sentence={item.answer ?? ""} />
                </aside>
              ) : (
                <aside className="ls-cat">
                  <b>
                    {result
                      ? "Nghe lại từng cụm từ nhé!"
                      : "Mây nghe cùng bạn!"}
                  </b>
                  <p>
                    {result
                      ? "Mây giữ lại câu bạn vừa gõ để bạn sửa ngay."
                      : "Cứ gõ những gì bạn nghe được. Không cần viết hoa hay thêm dấu câu."}
                  </p>
                </aside>
              )}
            </div>
          </div>
        </>
      )}
      <dialog ref={settings} aria-label="Cài đặt luyện nghe">
        <div className="ls-bar">
          <h2>Cài đặt luyện nghe</h2>
          <button aria-label="Đóng" onClick={() => settings.current?.close()}>
            <X />
          </button>
        </div>
        {(["replay", "toggle"] as const).map((k) => (
          <label key={k}>
            {k === "replay" ? "Phím nghe lại" : "Phím phát / dừng"}
            <select
              value={config[k]}
              onChange={(e) => update({ [k]: e.target.value })}
            >
              {shortcutKeys.map((x) => (
                <option
                  key={x}
                  value={x}
                  disabled={config[k === "replay" ? "toggle" : "replay"] === x}
                >
                  {keyTitle(x)}
                </option>
              ))}
            </select>
          </label>
        ))}
        <label>
          Tự động phát lại
          <input
            type="checkbox"
            checked={config.auto}
            onChange={(e) => update({ auto: e.target.checked })}
          />
        </label>
        <label>
          Khoảng nghỉ
          <select
            value={config.gap}
            onChange={(e) => update({ gap: Number(e.target.value) })}
          >
            {[0, 0.5, 1, 2, 3, 5, 10].map((t) => (
              <option key={t} value={t}>
                {t} giây
              </option>
            ))}
          </select>
        </label>
        <label>
          Gợi ý từ trên điện thoại
          <input
            type="checkbox"
            checked={config.suggest}
            onChange={(e) => update({ suggest: e.target.checked })}
          />
        </label>
        <label>
          Hiện mẹo phím tắt
          <input
            type="checkbox"
            checked={config.tips}
            onChange={(e) => update({ tips: e.target.checked })}
          />
        </label>
        <button
          className="ls-primary"
          onClick={() => settings.current?.close()}
        >
          Xong
        </button>
      </dialog>
    </section>
  );
}
