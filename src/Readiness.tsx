import { readiness } from "./domain/readiness";
import type { Exams } from "./domain/exam";
import { pool } from "./domain/study";
export function Readiness({
  exams,
  practice,
}: {
  exams: Exams;
  practice?: (id: string) => void;
}) {
  if (exams.active) return null;
  const { results, average, passes, streak, areas } = readiness(exams);
  const latest = results[0]?.points;
  return (
    <section aria-label="Exam readiness" className="readiness">
      <h3>Exam readiness</h3>
      {!results.length ? (
        <p>
          Submit a practice exam to see your score trend and weakest areas.{" "}
          <a href="#/exam">Open Exam</a>
        </p>
      ) : (
        <>
          <p>
            {streak >= 3
              ? "Personal target reached."
              : latest < pool.passScore
                ? `Your latest score was ${pool.passScore - latest} short of passing.`
                : latest < 30
                  ? `You passed your latest test. Aim for ${30 - latest} more correct to reach 30.`
                  : "Keep the streak going."}{" "}
            Pass at {pool.passScore}/{pool.examSize}. Your target is three
            straight scores of 30 or higher.
          </p>
          <div className="totals">
            <div>
              <b>
                {latest}/{pool.examSize}
              </b>
              Latest
            </div>
            <div>
              <b>{average?.toFixed(1)}</b>Mean score
            </div>
            <div>
              <b>
                {passes}/{results.length}
              </b>
              Passes
            </div>
            <div>
              <b>{streak}</b>30+ streak
            </div>
          </div>
          <h4>
            Last {results.length} {results.length === 1 ? "exam" : "exams"} ·
            oldest first
          </h4>
          {[...results].reverse().map((r) => (
            <div className="trend" key={r.id}>
              <time dateTime={r.date}>
                {new Date(r.date).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}
              </time>
              <progress
                aria-label={"Score on " + r.date}
                max={pool.examSize}
                value={r.points}
              />
              <b>
                {r.points}/{pool.examSize}
              </b>
            </div>
          ))}
          <p>
            {results.length < 3 ? "Early results can change quickly. " : ""}
            Areas below use just these exams. Practice retries leave these
            scores unchanged.
          </p>
          <details>
            <summary>Scores by area · weakest first</summary>
            {areas.map((a) => (
              <div className="area-result" key={a.code}>
                <div>
                  <strong>
                    {a.code} · {a.label}
                  </strong>
                  <br />
                  {a.right}/{a.total} correct · {a.flags} flagged
                </div>
                {practice && (a.miss || a.retry) && (
                  <button onClick={() => practice(a.miss || a.retry)}>
                    Retry {a.miss || a.retry}
                  </button>
                )}
              </div>
            ))}
          </details>
        </>
      )}
    </section>
  );
}
