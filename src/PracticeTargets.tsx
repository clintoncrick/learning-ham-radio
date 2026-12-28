import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { practicePlan } from "./domain/practicePlan";
import type { CourseState } from "./domain/study";

export function PracticeTargets({
  course,
  open,
}: {
  course: CourseState;
  open: (id: string) => void;
}) {
  const [limit, show] = useState(5);
  if (course.exams.active || course.round.length) return null;
  const { targets, confident, tried } = practicePlan(course);
  if (!tried) return null;
  return (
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
          <button key={concept} className="unit" onClick={() => open(next.id)}>
            <span>
              {concept} · {pending} to practice
              <span>
                {next.source} · {next.reason} · {next.id} · {confident}/{total}{" "}
                confident
              </span>
            </span>
            <ArrowRight size={18} />
          </button>
        ))}
      {targets.length > limit && (
        <button onClick={() => show(limit + 5)}>Show more topics</button>
      )}
    </section>
  );
}
