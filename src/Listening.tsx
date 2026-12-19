import { site, apiFetch } from "./site";
import { useEffect, useMemo, useRef, useState } from "react";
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
type Notice = { text: string; retry?: "audio" | "transcript" } | null;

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
const configKey = "hocmay.listen.settings";
const keyTitle = (key: string) => (key === "Control" ? "Ctrl" : key);
const ipaCache = new Map<string, { us: string; uk: string }>();

function read<T>(key: string, defaults: T): T {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(key) || "{}");
    if (!parsed || typeof parsed !== "object") return defaults;
    return { ...defaults, ...parsed };
  } catch {
    return defaults;
  }
}

function readProgress(key: string, total: number): Progress {
  const raw = read<Progress>(key, { index: 0, items: {} });
  const maxIndex = Math.max(0, total - 1);
  const idx =
    typeof raw.index === "number" && Number.isFinite(raw.index)
      ? Math.min(maxIndex, Math.max(0, Math.trunc(raw.index)))
      : 0;
  const items =
    raw.items && typeof raw.items === "object" && !Array.isArray(raw.items)
      ? raw.items
      : {};
  return { index: idx, items };
}

function readConfig() {
  const cfg = read(configKey, base);
  const rate =
    typeof cfg.rate === "number" && Number.isFinite(cfg.rate) && cfg.rate > 0
      ? cfg.rate
      : 1;
  const gap =
    typeof cfg.gap === "number" && Number.isFinite(cfg.gap) && cfg.gap >= 0
      ? cfg.gap
      : 0.5;
  return { ...cfg, rate, gap };
}

function save(key: string, data: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

function formatTime(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
}

function isCoarsePointer() {
  return Boolean(window.matchMedia?.("(pointer: coarse)").matches);
}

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
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => {
    if (!word) return;
    const cacheKey = word.toLowerCase();
    const cached = ipaCache.get(cacheKey);
    if (cached) {
      set(cached);
      return;
    }
    const controller = new AbortController();
    apiFetch("/api/dictation/ipa?word=" + encodeURIComponent(word), {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (!controller.signal.aborted) {
          ipaCache.set(cacheKey, data);
          set(data);
        }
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
    const target = lang.toLowerCase();
    const voices = synth.getVoices();
    const normalize = (v: SpeechSynthesisVoice) =>
      v.lang.replace("_", "-").toLowerCase();
    const voice =
      voices.find((v) => normalize(v) === target) ??
      voices.find((v) => normalize(v).startsWith(target.split("-")[0]));
    const u = new SpeechSynthesisUtterance(word);
    u.lang = lang;
    if (voice) u.voice = voice;
    warn(voice ? "" : "Giọng đọc phụ thuộc vào giọng đã cài trên máy.");
    u.onerror = () => warn("Không phát được giọng đọc này.");
    synth.speak(u);
  }

  return (
    <>
      <h2>Phát âm</h2>
      <p>Chọn một từ để nghe và tra phiên âm.</p>
      <div className="ls-words">
        {sentence.split(/\s+/).map((part, i) => {
          const value = part.replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, "");
          return (
            <button
              type="button"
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
              type="button"
              key={code}
              onClick={() => speak(code === "us" ? "en-US" : "en-GB")}
            >
              <Volume2 size={16} aria-hidden="true" />
              {code.toUpperCase()} {ipa ? ipa[code] || "Chưa có IPA" : "…"}
            </button>
          ))}
          {error && <p role="status">{error}</p>}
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
  const total = lesson.count;
  const [progress, store] = useState(() => readProgress(key, total));
  const [config, setConfig] = useState(readConfig);
  const [tab, setTab] = useState(false);
  const [fullIndex, track] = useState(0);
  const [transcript, load] = useState<Sentence[]>([]);
  const [transcriptAttempt, retryTranscript] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [repeat, loop] = useState(false);
  const [result, mark] = useState<Result>();
  const [revealed, reveal] = useState(false);
  const [summary, finish] = useState(false);
  const [busy, wait] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [storageError, caution] = useState(false);
  const [recording, listen] = useState(false);
  const [notes, edit] = useState(false);

  const player = useRef<HTMLAudioElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const settings = useRef<HTMLDialogElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const playNext = useRef(false);
  const pendingSeek = useRef<number | null>(null);
  const speech = useRef<Recognition | null>(null);
  const selected = useRef<HTMLButtonElement>(null);
  const request = useRef<AbortController | null>(null);
  const didMount = useRef(false);

  const latestProgress = useRef(progress);
  latestProgress.current = progress;
  const saveMode = useRef<"none" | "debounced" | "immediate">("none");
  const saveTimer = useRef<number | undefined>(undefined);
  const configDirty = useRef(false);

  const index = tab ? fullIndex : progress.index;
  const item = progress.items[index] ?? {};
  const done = !!item.status;

  const { correct, skipped, missing } = useMemo(() => {
    let right = 0;
    let skipCount = 0;
    const undone: number[] = [];
    for (let i = 0; i < total; i++) {
      const status = progress.items[i]?.status;
      if (status === "correct") right++;
      else if (status === "skipped") skipCount++;
      else undone.push(i);
    }
    return { correct: right, skipped: skipCount, missing: undone };
  }, [progress.items, total]);

  const startLabels = useMemo(
    () => lesson.starts.map((s) => formatTime(s)),
    [lesson.starts],
  );

  const web = window as Window & {
    SpeechRecognition?: SpeechAPI;
    webkitSpeechRecognition?: SpeechAPI;
  };
  const MicAPI = web.SpeechRecognition || web.webkitSpeechRecognition;

  function flushProgress() {
    clearTimeout(saveTimer.current);
    saveTimer.current = undefined;
    if (saveMode.current === "none") return;
    saveMode.current = "none";
    if (!save(key, { ...latestProgress.current, updated: Date.now() }))
      caution(true);
  }

  function mutateProgress(
    updater: (p: Progress) => Progress,
    immediate = false,
  ) {
    if (immediate) saveMode.current = "immediate";
    else if (saveMode.current !== "immediate") saveMode.current = "debounced";
    store(updater);
  }

  function patch(data: Partial<Item>, immediate = false) {
    mutateProgress(
      (p) => ({
        ...p,
        items: { ...p.items, [index]: { ...p.items[index], ...data } },
      }),
      immediate,
    );
  }

  function update(data: Partial<typeof base>) {
    configDirty.current = true;
    setConfig((old) => ({ ...old, ...data }));
  }

  useEffect(() => {
    if (saveMode.current === "immediate") {
      flushProgress();
    } else if (saveMode.current === "debounced") {
      clearTimeout(saveTimer.current);
      saveTimer.current = window.setTimeout(flushProgress, 300);
    }
  }, [progress, key]);

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") flushProgress();
    };
    window.addEventListener("pagehide", flushProgress);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("pagehide", flushProgress);
      document.removeEventListener("visibilitychange", onHide);
      flushProgress();
    };
  }, [key]);

  useEffect(() => {
    if (!configDirty.current) return;
    configDirty.current = false;
    if (!save(configKey, config)) caution(true);
  }, [config]);

  useEffect(() => {
    if (player.current) player.current.playbackRate = config.rate;
  }, [index, config.rate, tab, summary]);

  useEffect(() => {
    clearTimeout(timer.current);
  }, [config.auto, config.gap, done]);

  // Preload next sentence MP3 into browser cache when user is not in Save-Data mode
  useEffect(() => {
    if (tab || summary || index + 1 >= total) return;
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean };
    };
    if (nav.connection?.saveData || typeof window.Audio !== "function") return;
    const pre = new window.Audio();
    pre.preload = "auto";
    pre.src = site("/dictation/" + lesson.id + "/" + (index + 1) + ".mp3");
    return () => {
      pre.src = "";
    };
  }, [tab, summary, index, total, lesson.id]);

  useEffect(() => {
    if (!tab || transcript.length) return;
    const c = new AbortController();
    apiFetch("/api/dictation/" + lesson.id + "/transcript", { signal: c.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        if (!c.signal.aborted) {
          load(data);
          setNotice((n) => (n?.retry === "transcript" ? null : n));
        }
      })
      .catch(() => {
        if (!c.signal.aborted)
          setNotice({
            text: "Không tải được lời bài nghe.",
            retry: "transcript",
          });
      });
    return () => c.abort();
  }, [tab, lesson.id, transcript.length, transcriptAttempt]);

  useEffect(() => {
    if (tab && config.scroll && selected.current) {
      const el = selected.current;
      const parent = el.parentElement;
      if (parent)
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
    setBuffering(false);
    clearTimeout(timer.current);
    player.current?.pause();
    stopRecording();
    request.current?.abort();
    request.current = null;
    wait(false);
    playNext.current = false;
  }

  function seekAudio(audio: HTMLAudioElement, seconds: number) {
    const target = Math.max(0, seconds);
    if (audio.readyState >= 1) {
      try {
        audio.currentTime = target;
        pendingSeek.current = null;
        return;
      } catch {
        // Media not seekable yet; apply once metadata/canplay arrives
      }
    }
    pendingSeek.current = target > 0 ? target : null;
  }

  function play(restart = true) {
    clearTimeout(timer.current);
    const audio = player.current;
    if (!audio) return;
    if (audio.error) audio.load();
    if (restart) seekAudio(audio, tab ? (lesson.starts[index] ?? 0) : 0);
    audio.playbackRate = config.rate;
    setNotice((n) => (n?.retry === "audio" ? null : n));
    const promise = audio.play();
    if (promise && typeof promise.catch === "function") {
      promise.catch((err) => {
        if (err?.name === "AbortError" || audio !== player.current) return;
        setPlaying(false);
        setBuffering(false);
        if (err?.name === "NotAllowedError")
          setNotice({
            text: "Trình duyệt chặn tự phát. Bấm nút phát để nghe.",
          });
        else
          setNotice({
            text: "Chưa phát được âm thanh. Hãy bấm phát hoặc thử lại.",
            retry: "audio",
          });
      });
    }
  }

  function retryAudio() {
    const audio = player.current;
    if (!audio) return;
    setNotice(null);
    audio.load();
    play(true);
  }

  function togglePlay() {
    if (player.current?.paused) play(false);
    else player.current?.pause();
  }

  useEffect(() => {
    const initial = !didMount.current;
    didMount.current = true;
    if (!tab && !summary && !(initial && isCoarsePointer()))
      field.current?.focus({ preventScroll: true });
    if (playNext.current) {
      playNext.current = false;
      play(true);
    }
    return () => {
      clearTimeout(timer.current);
      request.current?.abort();
      speech.current?.abort();
    };
  }, [index, tab, summary]);

  function reset() {
    stop();
    setNotice(null);
    mark(undefined);
    reveal(false);
    edit(false);
    finish(false);
  }

  function go(i: number, start = true) {
    if (i < 0 || i >= total) return;
    if (tab && player.current) {
      track(i);
      seekAudio(player.current, lesson.starts[i] ?? 0);
      if (start) play(false);
      return;
    }
    if (i === index && !summary) {
      if (start) play(true);
      return;
    }
    reset();
    playNext.current = start;
    if (tab) {
      pendingSeek.current = lesson.starts[i] ?? 0;
      track(i);
    } else {
      pendingSeek.current = null;
      mutateProgress((p) => ({ ...p, index: i }), true);
    }
  }

  function switchTab(full: boolean) {
    if (tab === full) return;
    reset();
    pendingSeek.current = full ? (lesson.starts[index] ?? 0) : null;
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
      if (repeat) play(true);
      else track(total - 1);
    } else if (config.auto && !done && !busy)
      timer.current = window.setTimeout(() => play(true), config.gap * 1000);
  }

  function change(value: string) {
    mark(undefined);
    reveal(false);
    setNotice((n) => (n && !n.retry ? null : n));
    patch({ draft: value });
  }

  async function check(skip = false, full = config.full, forceReveal = false) {
    if (request.current || done || (!skip && !item.draft?.trim())) return;
    clearTimeout(timer.current);
    stopRecording();
    setNotice(null);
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
        patch(
          {
            answer: data.answer ?? data.canonical,
            translation: data.translation,
            status: skip ? "skipped" : "correct",
          },
          true,
        );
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
        setNotice({
          text: "Chưa kiểm tra được. Bản gõ vẫn còn, hãy thử lại.",
        });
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
    setNotice(null);
    const s = new MicAPI();
    speech.current = s;
    s.lang = "en-US";
    s.onresult = (event) => {
      if (speech.current !== s) return;
      const spoken = event.results[0]?.[0]?.transcript;
      if (!spoken) return;
      mark(undefined);
      reveal(false);
      mutateProgress((p) => {
        const currentDraft = p.items[index]?.draft;
        return {
          ...p,
          items: {
            ...p.items,
            [index]: {
              ...p.items[index],
              draft: [currentDraft, spoken].filter(Boolean).join(" "),
            },
          },
        };
      });
    };
    s.onerror = () => {
      if (speech.current === s)
        setNotice({
          text: "Chưa nghe được giọng nói. Kiểm tra quyền micro hoặc gõ câu trả lời.",
        });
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
      setNotice({ text: "Trình duyệt không mở được micro." });
    }
  }

  const loneModifier = useRef("");
  const keyActions = useRef({
    down: (_ev: KeyboardEvent) => {},
    up: (_ev: KeyboardEvent) => {},
  });
  keyActions.current = {
    down(ev: KeyboardEvent) {
      loneModifier.current = "";
      if (settings.current?.open || summary || ev.isComposing) return;
      const target = ev.target as HTMLElement | null;
      if (target?.closest?.("select,input,audio,textarea:not(.ls-entry)"))
        return;
      if (tab) {
        if (
          ev.key === " " &&
          !target?.closest?.(
            "button:not(.ls-transcript button,.ls-tabs button)",
          )
        ) {
          ev.preventDefault();
          togglePlay();
        }
        if (
          (ev.key === "ArrowLeft" || ev.key === "ArrowRight") &&
          !target?.closest?.(".ls-tabs")
        ) {
          ev.preventDefault();
          go(index + (ev.key === "ArrowLeft" ? -1 : 1));
        }
      } else if ([config.replay, config.toggle].includes(ev.key)) {
        if (ev.key === "Control" || ev.key === "Alt")
          loneModifier.current = ev.key;
        else {
          ev.preventDefault();
          if (!ev.repeat) {
            if (ev.key === config.replay) play(true);
            else togglePlay();
          }
        }
      }
    },
    up(ev: KeyboardEvent) {
      if (loneModifier.current === ev.key && !settings.current?.open) {
        if (ev.key === config.replay) play(true);
        else if (ev.key === config.toggle) togglePlay();
      }
      loneModifier.current = "";
    },
  };

  useEffect(() => {
    const onDown = (ev: KeyboardEvent) => keyActions.current.down(ev);
    const onUp = (ev: KeyboardEvent) => keyActions.current.up(ev);
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, []);

  const arrows = (
    <div className="ls-flex">
      <button
        type="button"
        aria-label="Câu trước"
        disabled={index === 0}
        onClick={() => go(index - 1)}
      >
        <ChevronLeft aria-hidden="true" />
      </button>
      <b>
        {index + 1} / {total}
      </b>
      <button
        type="button"
        aria-label="Câu sau"
        disabled={index === total - 1}
        onClick={() => go(index + 1)}
      >
        <ChevronRight aria-hidden="true" />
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

  const playLabel = buffering
    ? "Đang tải…"
    : playing
      ? "Tạm dừng"
      : tab
        ? "Phát toàn bài"
        : "Phát câu này";

  const applyPendingAudioState = (el: HTMLAudioElement) => {
    el.playbackRate = config.rate;
    if (pendingSeek.current !== null) {
      try {
        el.currentTime = pendingSeek.current;
        pendingSeek.current = null;
      } catch {
        // Retry on next readiness event
      }
    } else if (tab && index > 0 && el.currentTime === 0) {
      try {
        el.currentTime = lesson.starts[index] ?? 0;
      } catch {
        // Ignore if not seekable yet
      }
    }
  };

  const audio = (
    <div className="ls-audio">
      <button
        type="button"
        className={"ls-play" + (buffering ? " loading" : "")}
        onClick={togglePlay}
        aria-label={playLabel}
        aria-busy={buffering || undefined}
      >
        {playing ? (
          <Pause size={21} fill="currentColor" aria-hidden="true" />
        ) : (
          <Play size={21} fill="currentColor" aria-hidden="true" />
        )}
        <span className="ls-play-label" aria-hidden="true">
          {playLabel}
        </span>
      </button>
      <audio
        aria-label={tab ? "Toàn bài" : "Câu " + (index + 1)}
        ref={player}
        controls
        preload={tab ? "metadata" : "auto"}
        src={site(
          "/dictation/" + lesson.id + "/" + (tab ? "full" : index) + ".mp3",
        )}
        onLoadedMetadata={(ev) => {
          applyPendingAudioState(ev.currentTarget);
        }}
        onCanPlay={(ev) => {
          setBuffering(false);
          applyPendingAudioState(ev.currentTarget);
          setNotice((n) => (n?.retry === "audio" ? null : n));
        }}
        onWaiting={() => setBuffering(true)}
        onPlaying={(ev) => {
          ev.currentTarget.playbackRate = config.rate;
          setPlaying(true);
          setBuffering(false);
          setNotice((n) => (n && n.retry !== "transcript" ? null : n));
        }}
        onTimeUpdate={(ev) => {
          if (!tab) return;
          const el = ev.currentTarget;
          const nextStart = lesson.starts[index + 1];
          const loopWindow = Math.max(0.8, config.rate * 0.6);
          if (
            repeat &&
            nextStart !== undefined &&
            !el.seeking &&
            !el.paused &&
            el.currentTime >= nextStart &&
            el.currentTime - nextStart < loopWindow
          ) {
            el.currentTime = lesson.starts[index] ?? 0;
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
          if (ev.currentTarget === player.current) {
            setPlaying(false);
            setBuffering(false);
          }
        }}
        onEnded={() => {
          setPlaying(false);
          setBuffering(false);
          ended();
        }}
        onPlay={(ev) => {
          ev.currentTarget.playbackRate = config.rate;
          setPlaying(true);
          clearTimeout(timer.current);
          stopRecording();
          setNotice((n) => (n && n.retry !== "transcript" ? null : n));
        }}
        onError={(ev) => {
          if (
            ev.currentTarget !== player.current ||
            !ev.currentTarget.getAttribute("src")
          )
            return;
          setPlaying(false);
          setBuffering(false);
          setNotice({
            text: tab
              ? "Không tải được âm thanh bài nghe."
              : "Không tải được âm thanh câu này.",
            retry: "audio",
          });
        }}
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

  const feedbackId = "ls-feedback-" + lesson.id;

  return (
    <section className="ls">
      <nav className="ls-path" aria-label="Đường dẫn">
        <a href={site("/exercises")}>Luyện nghe</a>{" "}
        <span aria-hidden="true">/</span>{" "}
        <a href={site("/exercises/" + lesson.category)}>
          {lesson.categoryTitle}
        </a>{" "}
        <span aria-hidden="true">/</span>{" "}
        <span aria-current="page">Bài {lesson.number}</span>
      </nav>
      <div className="ls-bar">
        <h1>{lesson.title}</h1>
        <b className="ls-level">{lesson.level}</b>
      </div>
      <div
        className="ls-tabs"
        role="tablist"
        aria-label="Chế độ luyện nghe"
        onKeyDown={(ev) => {
          if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") {
            ev.preventDefault();
            const nextTab = !tab;
            switchTab(nextTab);
            ev.currentTarget
              .querySelectorAll<HTMLButtonElement>('[role="tab"]')
              [nextTab ? 1 : 0]?.focus();
          }
        }}
      >
        <button
          type="button"
          role="tab"
          aria-selected={!tab}
          onClick={() => switchTab(false)}
        >
          <Headphones size={19} aria-hidden="true" />
          Chép chính tả
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab}
          onClick={() => switchTab(true)}
        >
          <BookOpen size={19} aria-hidden="true" />
          Lời bài nghe
        </button>
      </div>
      {notice && (
        <div className="ls-alert" role="alert">
          <span>{notice.text}</span>
          {notice.retry === "audio" && (
            <button type="button" onClick={retryAudio}>
              <RotateCcw size={15} aria-hidden="true" />
              Thử lại
            </button>
          )}
          {notice.retry === "transcript" && (
            <button
              type="button"
              onClick={() => {
                setNotice(null);
                retryTranscript((n) => n + 1);
              }}
            >
              <RotateCcw size={15} aria-hidden="true" />
              Thử lại
            </button>
          )}
        </div>
      )}
      {storageError && (
        <p className="ls-alert" role="alert">
          Trình duyệt không thể lưu tiến độ.
        </p>
      )}
      {summary ? (
        <section className="ls-card ls-summary">
          <img src={site("/may.svg")} width={96} height={84} alt="Mây" />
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
              <button
                type="button"
                className="ls-primary"
                onClick={() => go(missing[0])}
              >
                Tiếp tục
              </button>
            )}
            {skipped > 0 && (
              <button
                type="button"
                onClick={() => {
                  const firstSkipped = Number(
                    Object.keys(progress.items).find(
                      (k) => progress.items[Number(k)]?.status === "skipped",
                    ),
                  );
                  mutateProgress(
                    (p) => ({
                      ...p,
                      items: Object.fromEntries(
                        Object.entries(p.items).map(([k, v]) => [
                          k,
                          v.status === "skipped" ? { note: v.note } : v,
                        ]),
                      ),
                    }),
                    true,
                  );
                  go(Number.isFinite(firstSkipped) ? firstSkipped : 0);
                }}
              >
                Ôn câu bỏ qua
              </button>
            )}
            {!missing.length && (
              <button
                type="button"
                onClick={() => {
                  mutateProgress(
                    (p) => ({
                      ...p,
                      items: Object.fromEntries(
                        Object.entries(p.items).map(([k, v]) => [
                          k,
                          { note: v.note },
                        ]),
                      ),
                    }),
                    true,
                  );
                  go(0);
                }}
              >
                <RotateCcw size={16} aria-hidden="true" />
                Luyện lại
              </button>
            )}
            {next && <a href={site(lessonUrl(next))}>Bài tiếp theo →</a>}
          </div>
        </section>
      ) : (
        <div className="ls-card" role="tabpanel">
          <div className="ls-bar ls-head">
            {arrows}
            {!tab ? (
              <>
                <span>
                  {correct} đúng · {skipped} bỏ qua
                </span>
                <button
                  type="button"
                  onClick={() => {
                    stop();
                    settings.current?.showModal();
                  }}
                >
                  <Settings2 size={18} aria-hidden="true" />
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
            <div
              className="ls-meter"
              role="group"
              aria-label={`Tiến độ bài nghe: ${correct} đúng, ${skipped} bỏ qua trên ${total} câu`}
            >
              {Array.from({ length: total }, (_, j) => {
                const status = progress.items[j]?.status;
                const statusLabel =
                  status === "correct"
                    ? "Đã đúng"
                    : status === "skipped"
                      ? "Đã xem đáp án"
                      : "Chưa làm";
                return (
                  <button
                    type="button"
                    key={j}
                    aria-label={`Câu ${j + 1}: ${statusLabel}`}
                    title={`Câu ${j + 1} · ${statusLabel}`}
                    aria-current={j === index ? "step" : undefined}
                    className={status}
                    onClick={() => go(j)}
                  />
                );
              })}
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
                      aria-describedby={result || done ? feedbackId : undefined}
                      lang="en"
                      inputMode={
                        lesson.section === "Phone numbers" ? "numeric" : "text"
                      }
                      enterKeyHint={done ? "next" : "done"}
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
                      <button type="button" onClick={() => play(true)}>
                        <RotateCcw size={16} aria-hidden="true" />
                        Nghe lại
                      </button>
                      {MicAPI && !done && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={mic}
                          title="Trình duyệt có thể gửi âm thanh tới dịch vụ nhận dạng giọng nói"
                          aria-pressed={recording}
                        >
                          <Mic size={18} aria-hidden="true" />
                          {recording ? "Dừng" : "Micro"}
                        </button>
                      )}
                    </div>
                  </div>
                  <div id={feedbackId} aria-live="polite">
                    {done ? (
                      <p className={"ls-status " + item.status}>
                        {item.status === "correct" ? (
                          <>
                            <CheckCircle2 size={19} aria-hidden="true" />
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
                            <TriangleAlert size={18} aria-hidden="true" />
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
                                    {result.firstWrong ?? "Bạn đã gõ thừa từ."}
                                  </strong>{" "}
                                  {result.masked.join(" ")}
                                </>
                              )}
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="ls-reveal"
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
                        <button
                          type="button"
                          aria-expanded={notes || !!item.note}
                          onClick={() => edit(!notes)}
                        >
                          <NotebookPen size={17} aria-hidden="true" />
                          Ghi chú
                        </button>
                        <button
                          type="button"
                          className="ls-primary ls-next"
                          onClick={nextSentence}
                        >
                          {index === total - 1 ? "Kết quả" : "Tiếp theo"}
                          <ArrowRight size={18} aria-hidden="true" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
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
                          type="button"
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
                      type="button"
                      ref={i === index ? selected : null}
                      key={i}
                      aria-pressed={i === index}
                      onClick={() => go(i)}
                    >
                      <time>{startLabels[i]}</time>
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
                  <h2>Bản dịch</h2>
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
                  {result ? "Nghe lại từng cụm từ nhé!" : "Mây nghe cùng bạn!"}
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
      )}
      <dialog
        ref={settings}
        aria-labelledby="ls-settings-title"
        onClick={(ev) => {
          if (ev.target === settings.current) settings.current?.close();
        }}
      >
        <div className="ls-bar">
          <h2 id="ls-settings-title">Cài đặt luyện nghe</h2>
          <button
            type="button"
            aria-label="Đóng"
            onClick={() => settings.current?.close()}
          >
            <X aria-hidden="true" />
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
          type="button"
          className="ls-primary"
          onClick={() => settings.current?.close()}
        >
          Xong
        </button>
      </dialog>
    </section>
  );
}
