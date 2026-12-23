import { alternatives } from "./content/alternatives";
import { letters } from "./domain/study";

// Only render after checking an answer or submitting an exam.
export function Alternatives({
  question,
  choice,
}: {
  question: { id: string; options: string[] };
  choice: string;
}) {
  const notes = alternatives[question.id];
  if (!notes) return null;
  return (
    <>
      {notes[choice] && (
        <p>
          <strong>Why {choice} misses</strong> · {notes[choice]}
        </p>
      )}
      <details key={question.id}>
        <summary>Compare the other choices</summary>
        {Object.entries(notes)
          .filter(([letter]) => letter !== choice)
          .map(([letter, explanation]) => (
            <div key={letter}>
              <strong>
                {letter}. {question.options[letters.indexOf(letter)]}
              </strong>
              <p>{explanation}</p>
            </div>
          ))}
      </details>
    </>
  );
}
