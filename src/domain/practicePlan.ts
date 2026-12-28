import { questions, type CourseState } from "./study";

type Result = {
  at: number;
  source: "Lesson" | "Review" | "Practice" | "Exam";
  reason: "Missed" | "Guessed" | "Flagged" | "Confident";
};

// Rebuild from scored history so restored backups and synced devices use the
// same evidence. Drafts and unsubmitted papers never affect recommendations.
export function practicePlan(course: CourseState) {
  const latest = new Map<string, Result>();
  function record(
    id: string,
    at: string,
    choice: string,
    uncertain: boolean,
    source: Result["source"],
  ) {
    const time = Date.parse(at);
    if ((latest.get(id)?.at ?? -Infinity) > time) return;
    latest.set(id, {
      at: time,
      source,
      reason:
        keys.get(id) !== choice
          ? "Missed"
          : uncertain
            ? source === "Exam"
              ? "Flagged"
              : "Guessed"
            : "Confident",
    });
  }
  for (const lesson of Object.values(course.records))
    for (const a of lesson.attempts)
      record(
        a.question,
        a.at,
        a.choice,
        a.guess,
        a.mode === "review" ? "Review" : "Lesson",
      );
  for (const paper of [...course.exams.history].reverse())
    for (const id of paper.ids)
      record(
        id,
        paper.submitted,
        paper.answers[id],
        paper.flags.includes(id),
        "Exam",
      );
  for (const a of course.drills.history)
    record(a.question, a.at, a.choice, a.guess, "Practice");

  const topics = new Map<
    string,
    { total: number; confident: number; pending: (Result & { id: string })[] }
  >();
  for (const q of questions) {
    const topic = topics.get(q.concept) ?? {
      total: 0,
      confident: 0,
      pending: [],
    };
    topic.total++;
    const result = latest.get(q.id);
    if (result?.reason === "Confident") topic.confident++;
    else if (result) topic.pending.push({ ...result, id: q.id });
    topics.set(q.concept, topic);
  }
  // Give each topic one slot. Prioritize misses, then the oldest unresolved item.
  const order = (a: Result, b: Result) =>
    Number(b.reason === "Missed") - Number(a.reason === "Missed") ||
    a.at - b.at;
  const targets = [...topics]
    .filter(([, t]) => t.pending.length)
    .map(([concept, t]) => ({
      concept,
      total: t.total,
      confident: t.confident,
      pending: t.pending.length,
      next: t.pending.sort(order)[0],
    }))
    .sort((a, b) => order(a.next, b.next));
  return {
    targets,
    tried: latest.size,
    confident: [...latest.values()].filter((a) => a.reason === "Confident")
      .length,
    related(id: string) {
      const topic = questions.find((q) => q.id === id)?.concept;
      return questions.find(
        (q) => q.id !== id && q.concept === topic && !latest.has(q.id),
      )?.id;
    },
  };
}
const keys = new Map(questions.map((q) => [q.id, q.key]));
