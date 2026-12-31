import { ShareLink, useFilters } from "./routes";
import { Terms, ChoiceTerms } from "./Glossary";
import { practicePlan } from "./domain/practicePlan";
import type { CourseState } from "./domain/study";
import { useState } from "react";
import { Figure } from "./Figure";
import { Alternatives } from "./Alternatives";
import { bank } from "./domain/exam";
import { letters, pool, questions } from "./domain/study";
import { pendingDrills, type DrillAction, type Drills } from "./domain/drill";
export function Bank({
  question,
  spaced,
  lesson,
  course,
  fresh,
  drills,
  dispatch,
  back,
}: {
  question?: string;
  spaced?: boolean;
  lesson?: { number: string; checks: readonly { id: string }[] };
  course: CourseState;
  fresh: boolean;
  drills: Drills;
  dispatch: (action: DrillAction) => void;
  back: () => void;
}) {
  const { read, change } = useFilters();
  const group = read("group", pool.groups),
    query = read("q"),
    review = read("review") === "1";
  const [limit, show] = useState(12);
  const { history } = drills;
  const d = question
    ? fresh
      ? { question, choice: "", guess: false }
      : drills.draft
    : null;
  const feedback = !fresh && drills.feedback;
  const pending = pendingDrills(drills);
  const seen = new Set(history.map((a) => a.question));
  const matches = pool.items.filter(
    (q) =>
      (!group || q.group === group) &&
      (!review || pending.has(q.id)) &&
      (q.id + " " + q.prompt)
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  if (d) {
    const q = bank.get(d.question)!,
      why = questions.find((item) => item.id === q.id)?.why;
    const next = matches.find((item) => !seen.has(item.id) && item.id !== q.id);
    const plan = feedback ? practicePlan(course) : undefined;
    const related = !spaced && plan?.related(q.id);
    const scheduled = plan?.schedule.get(q.id);
    const following = plan?.due.find((r) => r.id !== q.id);
    return (
      <>
        <small>
          {lesson
            ? `Question ${lesson.checks.findIndex((item) => item.id === q.id) + 1} of ${lesson.checks.length}`
            : spaced
              ? "Spaced review"
              : "Independent practice"}{" "}
          · {q.id}{" "}
          <ShareLink kind="question" id={q.id} lesson={lesson?.number} />
        </small>
        {lesson && <p>Practice only. Your place in this lesson stays saved.</p>}
        <h2>
          <Terms>{q.prompt}</Terms>
        </h2>
        <Figure name={q.figure} />
        <div className="options">
          {q.options.map((text, i) => (
            <button
              key={i}
              disabled={feedback}
              aria-pressed={d.choice === letters[i]}
              onClick={() => dispatch({ op: "choose", choice: letters[i] })}
            >
              <b>{letters[i]}</b>
              {text}
            </button>
          ))}
        </div>
        <ChoiceTerms options={q.options} />
        <label className="guess">
          <input
            type="checkbox"
            disabled={feedback}
            checked={d.guess}
            onChange={() => dispatch({ op: "guess" })}
          />{" "}
          I’m guessing
        </label>
        {feedback ? (
          <div className="note" role="status">
            <strong>
              {q.key === d.choice ? "Correct" : "Answer key"} · {q.key}.{" "}
              {q.options[letters.indexOf(q.key)]}
            </strong>
            {why && (
              <p>
                <Terms>{why}</Terms>
              </p>
            )}
            <Alternatives question={q} choice={d.choice} />
            {pending.has(q.id) && <p>Saved for practice review.</p>}
            {scheduled && (
              <p>
                Next review for this question ·{" "}
                {new Date(scheduled.due).toLocaleString()}
              </p>
            )}
            {spaced && !following && <p>All caught up for now.</p>}
            {!lesson && related && (
              <button
                onClick={() => dispatch({ op: "open", question: related })}
              >
                Try another on this topic
              </button>
            )}
          </div>
        ) : (
          <button
            className="primary"
            disabled={!d.choice}
            onClick={() => dispatch({ op: "check" })}
          >
            Check answer
          </button>
        )}
        <div className="row">
          <button onClick={() => dispatch({ op: "close" })}>
            {lesson
              ? "Resume lesson"
              : spaced
                ? "Back to progress"
                : "Back to bank"}
          </button>
          {spaced && following && (
            <button
              onClick={() => dispatch({ op: "open", question: following.id })}
            >
              Next due
            </button>
          )}
          {!lesson && !spaced && feedback && next && (
            <button onClick={() => dispatch({ op: "open", question: next.id })}>
              Next unseen
            </button>
          )}
        </div>
      </>
    );
  }
  return (
    <>
      <button onClick={back}>Back to lessons</button>
      <h2>Technician question bank</h2>
      <p>
        {seen.size} of {pool.items.length} tried · {pending.size} to review.
        These drills have their own record and leave lessons and exams
        unchanged.
      </p>
      <label>
        Find a question
        <input
          type="search"
          placeholder="ID or words in the question"
          value={query}
          onChange={(e) => {
            change({ q: e.target.value }, true);
            show(12);
          }}
        />
      </label>
      <label>
        Exam group
        <select
          value={group}
          onChange={(e) => {
            change({ group: e.target.value });
            show(12);
          }}
        >
          <option value="">All groups</option>
          {pool.groups.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </label>
      <label className="guess">
        <input
          type="checkbox"
          checked={review}
          onChange={() => change({ review: review ? "" : "1" })}
        />
        Only mistakes and guesses
      </label>
      <p role="status">{matches.length} matches</p>
      {matches.slice(0, limit).map((q) => (
        <button
          className="unit"
          key={q.id}
          onClick={() => dispatch({ op: "open", question: q.id })}
        >
          <span>
            {q.id} · {q.prompt}
            <span>
              {pending.has(q.id)
                ? "Review"
                : seen.has(q.id)
                  ? "Tried"
                  : "Unseen"}
            </span>
          </span>
        </button>
      ))}
      {matches.length > limit && (
        <button onClick={() => show(limit + 12)}>Show more</button>
      )}
      {!matches.length && (
        <button
          onClick={() => {
            change({ q: "", group: "", review: "" });
          }}
        >
          Clear filters
        </button>
      )}
    </>
  );
}
