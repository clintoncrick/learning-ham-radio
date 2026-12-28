import { questions, type CourseState } from "./study";

type Result = {
  at: number;
  source: "Lesson" | "Review" | "Practice" | "Exam";
  reason: "Missed" | "Guessed" | "Flagged" | "Confident";
};

// Rebuild from scored history so restored backups and synced devices use the
// same evidence. Drafts and unsubmitted papers never affect recommendations.
const intervals = [1, 3, 7, 14, 30];
export function practicePlan(course: CourseState, now = Date.now()) {
  const latest = new Map<string, Result>();
  const events: (Result & { id: string })[] = [];
  function record(
    id: string,
    at: string,
    choice: string,
    uncertain: boolean,
    source: Result["source"],
  ) {
    const time = Date.parse(at);
    events.push({
      id,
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

  const schedule = new Map<
    string,
    { id: string; due: number; stage: number }
  >();
  for (const result of events.sort((a, b) => a.at - b.at)) {
    const { id, at, reason } = result;
    latest.set(id, result);
    const prior = schedule.get(id);
    if (reason !== "Confident") {
      schedule.set(id, { id, due: at + 600000, stage: -1 });
    } else if (!prior || prior.stage < 0 || at >= prior.due) {
      const stage = Math.min((prior?.stage ?? -1) + 1, intervals.length - 1);
      schedule.set(id, { id, due: at + intervals[stage] * 86400000, stage });
    }
  }
  const upcoming = [...schedule.values()].sort(
    (a, b) => a.due - b.due || a.id.localeCompare(b.id),
  );
  const due = upcoming
    .filter((r) => r.due <= now)
    .sort((a, b) => Number(a.stage >= 0) - Number(b.stage >= 0));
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
    due,
    schedule,
    nextDue: upcoming.find((r) => r.due > now)?.due,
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
