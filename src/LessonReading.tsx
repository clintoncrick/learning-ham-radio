import { Terms } from "./Glossary";
import { introductions } from "./content/introductions";
import { explanations } from "./content/explanations";

export function LessonIntro({
  number,
  recap = false,
}: {
  number: string;
  recap?: boolean;
}) {
  const body = (
    <p>
      <Terms>{introductions[number]}</Terms>
    </p>
  );
  if (recap)
    return (
      <details>
        <summary>Lesson intro</summary>
        {body}
      </details>
    );
  return (
    <section className="lesson-intro" aria-label="Intro">
      <small>Intro</small>
      {body}
    </section>
  );
}

export function LessonExplanation({
  id,
  transcript,
}: {
  id: string;
  transcript: string;
}) {
  const reading = explanations[id];
  const chart = reading?.comparison;
  const max = chart && Math.max(...chart.rows.map(([, value]) => value));
  return (
    <>
      {(reading?.paragraphs ?? [transcript]).map((text) => (
        <p key={text}>
          <Terms>{text}</Terms>
        </p>
      ))}
      {chart && max && (
        <section className="comparison" aria-label={chart.title}>
          <strong>{chart.title}</strong>
          {chart.rows.map(([label, value]) => (
            <div key={label}>
              <Terms>{label}</Terms> · {value} {chart.unit}
              <span
                aria-hidden="true"
                style={{ width: (100 * value) / max + "%" }}
              />
            </div>
          ))}
        </section>
      )}
    </>
  );
}
