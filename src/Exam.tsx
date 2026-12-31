import { useState } from "react";
import { Flag, ArrowRight } from "lucide-react";
import { pool, letters, selectPool, questions } from "./domain/study";
import { useFilters } from "./routes";
import {
  bank,
  score,
  sample,
  streak,
  type Exams,
  type ExamAction,
  type Paper,
} from "./domain/exam";
import { Figure } from "./Figure";
import { Alternatives } from "./Alternatives";
import { Readiness } from "./Readiness";
function today() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
function Result({ paper }: { paper: Paper }) {
  const right = score(paper);
  return (
    <section>
      <h3>
        {right} / {pool.examSize} ·{" "}
        {right >= pool.passScore ? "Passed" : "Keep practicing"}
      </h3>
      <p>
        {new Date(paper.submitted).toLocaleDateString()} · {paper.flags.length}{" "}
        flagged · {paper.revision}
      </p>
      {paper.ids.map((id) => {
        const q = bank.get(id)!,
          a = paper.answers[id],
          why = questions.find((item) => item.id === id)?.why;
        return (
          <details key={id}>
            <summary>
              {id} · {a === q.key ? "Correct" : "Missed"}
              {paper.flags.includes(id) ? " · Flagged" : ""}
            </summary>
            <p>{q.prompt}</p>
            <Figure name={q.figure} />
            <p>
              Your answer · {a}. {q.options[letters.indexOf(a)]}
            </p>
            <strong>
              Answer key · {q.key}. {q.options[letters.indexOf(q.key)]}
            </strong>
            {why && <p>{why}</p>}
            <Alternatives question={q} choice={a} />
          </details>
        );
      })}
    </section>
  );
}
export function Exam({
  exams,
  dispatch,
  focus,
}: {
  exams: Exams;
  dispatch: (action: ExamAction) => void;
  focus: () => void;
}) {
  const [date, setDate] = useState(today);
  const [paused, pause] = useState(false);
  const { read, change } = useFilters();
  const available = selectPool(date, "US", 2);
  const { active: p, history } = exams;
  const paper = Number(
    read(
      "result",
      history.map((_, i) => String(i + 1)),
    ),
  );
  const view = paper ? history.length - paper : 0;
  function go(index: number) {
    dispatch({ op: "go", index });
    focus();
  }
  if (!p)
    return (
      <>
        <small>Independent practice · US Technician</small>
        <h1 className="exam-title">Take a practice exam</h1>
        <p>
          One question from each of 35 groups. Pass with 26 correct. Aim for 30
          or more on three consecutive fresh exams. You can pause at any time.
        </p>
        <label>
          Planned exam date
          <input
            type="date"
            min={pool.effective}
            max={pool.expires}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <p role="status">
          {available
            ? "Technician · " + available.revision
            : "Choose a date between July 1, 2026 and June 30, 2030. Only this pool is installed."}
        </p>
        <button
          className="primary"
          disabled={!available}
          onClick={() => {
            dispatch({
              op: "start",
              date,
              revision: pool.revision,
              ids: sample(history[0]?.ids),
            });
            if (paper) change({ result: "" }, true);
            focus();
          }}
        >
          Start practice exam <ArrowRight />
        </button>
        {history.length > 0 && <Readiness exams={exams} />}
        <h3>Exam history</h3>
        <p>
          {history.length} submitted · {streak(exams)} consecutive scores of 30+
        </p>
        {history.length > 1 && (
          <label>
            Review exam
            <select
              value={view}
              onChange={(e) =>
                change({
                  result: String(history.length - Number(e.target.value)),
                })
              }
            >
              {history.map((paper, i) => (
                <option key={paper.id} value={i}>
                  Exam {history.length - i} · {score(paper)}/35
                </option>
              ))}
            </select>
          </label>
        )}
        {history[view] && <Result paper={history[view]} />}
      </>
    );
  const q = bank.get(p.ids[p.index])!;
  const remaining = p.ids.filter((id) => !p.answers[id]);
  if (paused)
    return (
      <>
        <h1 className="exam-title">Exam paused</h1>
        <p>
          {remaining.length} questions left. Your answers are saved on this
          device.
        </p>
        <button className="primary" onClick={() => pause(false)}>
          Resume exam
        </button>
      </>
    );
  return (
    <>
      <small>
        Practice exam · {p.index + 1} of {p.ids.length} · {q.id}
      </small>
      <h1 className="exam-title">{q.prompt}</h1>
      <Figure name={q.figure} />
      <div className="options">
        {q.options.map((answer, i) => (
          <button
            key={i}
            aria-pressed={p.answers[q.id] === letters[i]}
            onClick={() =>
              dispatch({ op: "pick", question: q.id, choice: letters[i] })
            }
          >
            <b>{letters[i]}</b>
            {answer}
          </button>
        ))}
      </div>
      <div className="row">
        <button disabled={!p.index} onClick={() => go(p.index - 1)}>
          Back
        </button>
        <button
          aria-pressed={p.flags.includes(q.id)}
          onClick={() => dispatch({ op: "flag", question: q.id })}
        >
          <Flag size={16} />
          Flag
        </button>
        {p.index < p.ids.length - 1 && (
          <button className="primary" onClick={() => go(p.index + 1)}>
            Next
          </button>
        )}
      </div>
      <p>
        {remaining.length} unanswered · {p.flags.length} flagged. Answers stay
        hidden until submission.
      </p>
      <div className="numbers">
        {p.ids.map((id, i) => (
          <button
            key={id}
            aria-current={p.index === i ? "step" : undefined}
            className={p.answers[id] ? "answered" : ""}
            aria-label={
              "Question " +
              (i + 1) +
              (p.answers[id] ? ", answered" : ", blank") +
              (p.flags.includes(id) ? ", flagged" : "")
            }
            onClick={() => go(i)}
          >
            {i + 1}
            {p.flags.includes(id) && "⚑"}
          </button>
        ))}
      </div>
      <div className="row">
        <button
          onClick={() => {
            pause(true);
            window.scrollTo(0, 0);
          }}
        >
          Pause exam
        </button>
        <button
          className="primary"
          disabled={!!remaining.length}
          onClick={() => {
            if (confirm("Submit all 35 answers and reveal your score?")) {
              dispatch({ op: "submit" });
              focus();
            }
          }}
        >
          Submit exam
        </button>
      </div>
    </>
  );
}
