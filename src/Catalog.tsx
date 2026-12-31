import { ChevronRight, Check } from "lucide-react";
import { useFilters } from "./routes";
import { lessons, weekTitles } from "./content/course";
import { progress, type CourseState } from "./domain/study";
const files = import.meta.glob("./content/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;
export function copy(number: string) {
  const source = files["./content/" + number + ".md"];
  const [title, predict, learn, phone, radio, check, finish] = source
    .trim()
    .split(/^## .+$/m)
    .map((t) => t.trim());
  return {
    heading: title.slice(2),
    predict,
    learn,
    phone,
    radio,
    check,
    finish,
  };
}
export function summary(course: CourseState) {
  const all = Object.values(course.records);
  const attempts = all.flatMap((s) => progress(s).attempts);
  return {
    done: all.filter((s) => s.complete).length,
    minutes: Math.round(all.reduce((sum, s) => sum + s.elapsed, 0) / 60),
    count: new Set(attempts.map((a) => a.question)).size,
    pending: all.flatMap((s) => progress(s).pending),
  };
}
export function Catalog({
  course,
  choose,
}: {
  course: CourseState;
  choose: (id: string) => void;
}) {
  const { done } = summary(course);
  const { read, change } = useFilters();
  const week = Number(
    read(
      "week",
      weekTitles.map((_, i) => String(i + 1)),
    ),
  );
  return (
    <>
      <small>US Technician · {weekTitles.length} weeks</small>
      <h2>
        {done} of {lessons.length} lessons complete
      </h2>
      <progress
        max={lessons.length}
        value={done}
        aria-label="Lessons complete"
      />
      <label>
        Study week
        <select
          value={week}
          onChange={(e) =>
            change({ week: e.target.value === "0" ? "" : e.target.value })
          }
        >
          <option value={0}>All weeks</option>
          {weekTitles.map((title, i) => (
            <option key={title} value={i + 1}>
              {i + 1} · {title}
            </option>
          ))}
        </select>
      </label>
      {lessons.map((l, i) => {
        if (week && Math.floor(i / 5) + 1 !== week) return null;
        const s = course.records[l.id],
          detail = progress(s);
        return (
          <div key={l.id}>
            {i % 5 === 0 && (
              <h3>
                Week {i / 5 + 1} · {weekTitles[i / 5]}
              </h3>
            )}
            <button className="unit" onClick={() => choose(l.id)}>
              <b>{s.complete ? <Check /> : l.number}</b>
              <span>
                {copy(l.number).heading}
                <span>
                  {s.complete
                    ? "Complete"
                    : s.review
                      ? "Review"
                      : s.step || s.prediction >= 0
                        ? l.steps[s.step]
                        : "Start"}{" "}
                  ·{" "}
                  {s.elapsed
                    ? Math.ceil(s.elapsed / 60) + " min studied"
                    : l.minutes + " min"}
                  {detail.pending.length
                    ? " · " + detail.pending.length + " to review"
                    : ""}
                </span>
              </span>
              <ChevronRight />
            </button>
          </div>
        );
      })}
    </>
  );
}
