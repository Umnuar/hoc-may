import { Check, ChevronRight } from "lucide-react";
import type { Lesson } from "./content";

// Node also imports this component directly in the DOM tests.
if (import.meta.env?.MODE) void import("./lessonPath.css");

type Props = {
  course: Lesson[];
  list: Lesson[];
  done: (lesson: Lesson) => boolean;
  start: (lesson: Lesson) => void;
  bookmark: (lesson: Lesson) => React.ReactNode;
};

export function LessonTimeline({ course, list, done, start, bookmark }: Props) {
  const visible = new Set(list.map((l) => l.id));
  const current = course.find((l) => !done(l));
  const topics = new Map<string, Lesson[]>();
  for (const lesson of course) {
    const group = topics.get(lesson.topic) ?? [];
    group.push(lesson);
    topics.set(lesson.topic, group);
  }

  return (
    <div className="hm-path">
      {Array.from(topics, ([topic, items]) => {
        if (!items.some((l) => visible.has(l.id))) return null;
        const count = items.filter(done).length;
        return (
          <section key={topic} aria-label={topic}>
            <div className="path-heading">
              <h3>{topic}</h3>
              <span>
                {count}/{items.length} bài hoàn thành
              </span>
              <progress aria-label={topic} value={count} max={items.length} />
            </div>
            <ol>
              {items.map((lesson, index) => {
                if (!visible.has(lesson.id)) return null;
                const completed = done(lesson);
                const active = current?.id === lesson.id;
                return (
                  <li
                    key={lesson.id}
                    className={
                      completed ? "is-done" : active ? "is-current" : undefined
                    }
                  >
                    <button
                      className="path-step"
                      aria-current={active ? "step" : undefined}
                      onClick={() => start(lesson)}
                    >
                      <span className="path-node" aria-hidden="true">
                        {completed ? <Check size={18} /> : index + 1}
                      </span>
                      <span className="path-title">
                        {lesson.title}
                        <small>
                          {completed
                            ? "Đã hoàn thành"
                            : active
                              ? "Bài hiện tại"
                              : "Chưa học"}
                        </small>
                      </span>
                      <ChevronRight size={18} aria-hidden="true" />
                    </button>
                    {bookmark(lesson)}
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
