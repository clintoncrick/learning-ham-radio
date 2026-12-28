import { useState, useEffect } from "react";
import { ArrowRight } from "lucide-react";
import { practicePlan } from "./domain/practicePlan";
import type { CourseState } from "./domain/study";

export function PracticeTargets({
  course,
  open,
  review,
}: {
  course: CourseState;
  open: (id: string) => void;
  review: (id: string) => void;
}) {
  const [limit, show] = useState(5);
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const update = () => tick(Date.now());
    const timer = setInterval(update, 30000);
    window.addEventListener("focus", update);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", update);
    };
  }, []);
  if (course.exams.active || course.round.length) return null;
  const { targets, confident, tried, due, nextDue } = practicePlan(course, now);
  if (!tried) return null;
  return (
    <>
      <section className="study-due" aria-label="Spaced review">
        <h3>Spaced review</h3>
        {due.length ? (
          <button className="primary" onClick={() => review(due[0].id)}>
            Review due questions · {due.length}
          </button>
        ) : (
          <p>
            All caught up.{" "}
            {nextDue && (
              <>
                Next review on{" "}
                <time dateTime={new Date(nextDue).toISOString()}>
                  {new Date(nextDue).toLocaleString()}
                </time>
                .
              </>
            )}
          </p>
        )}
        <details>
          <summary>How reviews are scheduled</summary>
          <p>
            Missed, guessed and flagged answers return in 10 minutes. A
            confident correct answer starts a one-day interval. Answer
            confidently when due to extend it to 3, 7, 14 and then 30 days.
            Early practice won’t skip a step.
          </p>
        </details>
      </section>
      <section aria-label="Practice by topic">
        <h3>Practice by topic</h3>
        <p>
          {confident} of {tried} questions answered correctly with confidence on
          your latest try across lessons, practice and submitted exams.
        </p>
        {targets.length ? (
          <p>
            Start with a miss, guess or exam flag. A confident correct answer
            clears it here. Lesson reviews and exam scores stay separate.
          </p>
        ) : (
          <p>No outstanding misses, guesses or exam flags.</p>
        )}
        {targets
          .slice(0, limit)
          .map(({ concept, next, pending, total, confident }) => (
            <button
              key={concept}
              className="unit"
              onClick={() => open(next.id)}
            >
              <span>
                {concept} · {pending} to practice
                <span>
                  {next.source} · {next.reason} · {next.id} · {confident}/
                  {total} confident
                </span>
              </span>
              <ArrowRight size={18} />
            </button>
          ))}
        {targets.length > limit && (
          <button onClick={() => show(limit + 5)}>Show more topics</button>
        )}
      </section>
    </>
  );
}
