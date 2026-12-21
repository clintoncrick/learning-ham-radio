import { course, lesson, pools } from "../content/course";
export function selectPool(
  date: string,
  jurisdiction: string,
  element: number,
) {
  if (
    !/^\d{4}-\d\d-\d\d$/.test(date) ||
    !Number.isFinite(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date
  )
    return;
  return pools.find(
    (p) =>
      p.jurisdiction === jurisdiction &&
      p.element === element &&
      p.effective <= date &&
      date <= p.expires,
  );
}
export const pool = pools.find((p) => p.revision === lesson.pool)!;
export const questions = lesson.checks.map((c) => ({
  ...pool.items.find((q) => q.id === c.id)!,
  ...c,
}));
export const letters = "ABCD";
export type Activity = "phone" | "radio";
export type Draft = {
  prediction: number;
  activity: Activity | null;
  high: string;
  low: string;
  revealed: boolean;
  observation: number;
  choice: string;
  guess: boolean;
  reflection: string;
  correction: string;
  seconds: number;
};
export type Attempt = {
  type: "attempt";
  question: string;
  revision: string;
  mode: "lesson" | "review";
  choice: string;
  guess: boolean;
};
type Action =
  | Attempt
  | { type: "edit"; patch: Partial<Draft> }
  | { type: "next" }
  | { type: "review"; question: string }
  | { type: "return" };
export type StudyEvent = Action & {
  id: string;
  at: string;
  enrollment: string;
  lesson: string;
};
export function event(action: Action): StudyEvent {
  return {
    ...action,
    id: crypto.randomUUID(),
    at: new Date().toISOString(),
    enrollment: "guest:" + course.id,
    lesson: lesson.id,
  };
}
const draft: Draft = {
  prediction: -1,
  activity: null,
  high: "",
  low: "",
  revealed: false,
  observation: -1,
  choice: "",
  guess: false,
  reflection: "",
  correction: "",
  seconds: 0,
};
export const initial = {
  ...draft,
  heldLicense: null,
  goal: course.goal,
  step: 0,
  index: 0,
  complete: false,
  review: "",
  feedback: false,
  attempts: [] as (StudyEvent & Attempt)[],
};
export type State = typeof initial;
export function current(s: State) {
  return questions.find((q) => q.id === s.review) ?? questions[s.index];
}
export function correct(a: Attempt) {
  return (
    questions.some((q) => q.id === a.question && q.key === a.choice) &&
    a.revision === pool.revision
  );
}
export function progress(s: State) {
  const latest = new Map(s.attempts.map((a) => [a.question, a]));
  const attempts = s.attempts.filter((a) => a.mode === "lesson");
  const pending = [...latest.values()].filter((a) => a.guess || !correct(a));
  const mastery = lesson.concepts.map((concept) => {
    const checks = questions.filter((q) => q.concept === concept);
    return {
      concept,
      total: checks.length,
      confident: checks.filter((q) => {
        const a = latest.get(q.id);
        return a && !a.guess && correct(a);
      }).length,
    };
  });
  return {
    pending,
    mastery,
    attempts,
    right: attempts.filter(correct).length,
    guesses: attempts.filter((a) => a.guess).length,
    skill: s.step >= 3 ? s.activity : null,
  };
}
export function ready(s: State) {
  switch (s.step) {
    case 0:
      return s.prediction >= 0;
    case 1:
      return true;
    case 2:
      return s.activity === "radio"
        ? s.observation >= 0
        : s.activity === "phone" && s.revealed;
    case 3:
      return s.feedback;
    case 4:
      return (
        !s.complete &&
        !!s.reflection.trim() &&
        (progress(s).attempts.every(correct) || !!s.correction.trim())
      );
    default:
      return false;
  }
}
function check(value: unknown): asserts value {
  if (!value) throw Error("Invalid or incompatible progress file.");
}
function validateDraft(d: Draft) {
  for (const k of [
    "choice",
    "high",
    "low",
    "reflection",
    "correction",
  ] as const)
    check(typeof d[k] === "string" && d[k].length <= 2000);
  check(
    ["", "A", "B", "C", "D"].includes(d.choice) &&
      [d.high, d.low].every((v) => /^[0-4]?$/.test(v)),
  );
  check(
    [null, "phone", "radio"].includes(d.activity) &&
      [-1, 0, 1, 2].includes(d.prediction) &&
      [-1, 0, 1, 2, 3].includes(d.observation),
  );
  check(
    typeof d.guess === "boolean" &&
      typeof d.revealed === "boolean" &&
      (!d.revealed || !!(d.high && d.low)) &&
      Number.isFinite(d.seconds) &&
      d.seconds >= 0,
  );
}
const clear = { choice: "", guess: false, feedback: false };
export function reduce(s: State, e: StudyEvent): State {
  check(
    e.enrollment === "guest:" + course.id &&
      e.lesson === lesson.id &&
      typeof e.id === "string" &&
      e.id.length > 0 &&
      typeof e.at === "string" &&
      Number.isFinite(Date.parse(e.at)),
  );
  switch (e.type) {
    case "edit": {
      check(Object.keys(e.patch).every((k) => Object.hasOwn(draft, k)));
      const result = { ...s, ...e.patch };
      validateDraft(result);
      return result;
    }
    case "attempt":
      check(
        (s.step === 3 || s.review) &&
          !s.feedback &&
          e.mode === (s.review ? "review" : "lesson") &&
          e.revision === pool.revision &&
          e.question === current(s).id &&
          e.choice &&
          e.choice === s.choice &&
          e.guess === s.guess,
      );
      return { ...s, feedback: true, attempts: [...s.attempts, e] };
    case "review":
      check(
        s.step === 4 && !s.review && questions.some((q) => q.id === e.question),
      );
      return { ...s, ...clear, review: e.question };
    case "return":
      check(s.review);
      return { ...s, ...clear, review: "" };
    case "next":
      check(!s.review && ready(s));
      if (s.step === 4) return { ...s, complete: true };
      if (s.step === 3 && s.index < questions.length - 1)
        return { ...s, ...clear, index: s.index + 1 };
      return { ...s, ...clear, step: s.step + 1 };
    default:
      throw Error("Unknown progress event.");
  }
}
export function restore(data: unknown) {
  const file = data as { version: number; events: StudyEvent[] };
  check(file.version === 1 && Array.isArray(file.events));
  const ids = new Set<string>();
  let state = initial;
  for (const e of file.events) {
    check(!ids.has(e.id));
    ids.add(e.id);
    state = reduce(state, e);
  }
  return state;
}
