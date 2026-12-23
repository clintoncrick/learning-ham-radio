import { emptyDrills, practice, type DrillAction } from "./drill";
import { emptyExams, updateExam, type ExamAction } from "./exam";
import { course, lessons, byId, pools, weekTitles } from "../content/course";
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
export const pool = pools.find((p) => p.revision === lessons[0].pool)!;
export const questions = lessons
  .flatMap((unit) => unit.checks)
  .map((c) => ({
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
  elapsed: number;
};
export type Attempt = {
  type: "attempt";
  question: string;
  revision: string;
  mode: "lesson" | "review";
  choice: string;
  guess: boolean;
};
export type LessonAction =
  | { type: "open" }
  | Attempt
  | { type: "edit"; patch: Partial<Draft> }
  | { type: "next" }
  | { type: "review"; question: string }
  | { type: "return" };
type PracticeAction =
  | { type: "round-start"; ids: string[] }
  | { type: "round-next" }
  | { type: "round-stop" };
export type Action =
  | LessonAction
  | PracticeAction
  | { type: "drill"; action: DrillAction }
  | { type: "exam"; action: ExamAction };
export type StudyEvent = Action & {
  id: string;
  at: string;
  enrollment: string;
  lesson: string;
};
export function event(action: Action, id = lessons[0].id): StudyEvent {
  return {
    ...action,
    id: crypto.randomUUID(),
    at: new Date().toISOString(),
    enrollment: "guest:" + course.id,
    lesson: id,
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
  elapsed: 0,
};
export const initial = {
  ...draft,
  id: lessons[0].id,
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
  const id = s.review || byId(s.id).checks[s.index].id;
  return questions.find((q) => q.id === id)!;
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
  const mastery = byId(s.id).concepts.map((concept) => {
    const checks = byId(s.id).checks.filter((q) => q.concept === concept);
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
      return !s.complete;
    default:
      return false;
  }
}
function check(value: unknown): asserts value {
  if (!value) throw Error("Invalid or incompatible progress file.");
}
function validateDraft(d: Draft, id: string) {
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
      (!d.revealed ||
        (id === initial.id
          ? !!(d.high && d.low)
          : ["0", "1", "2"].includes(d.high))) &&
      Number.isSafeInteger(d.elapsed) &&
      d.elapsed >= 0 &&
      Number.isFinite(d.seconds) &&
      d.seconds >= 0,
  );
}
const clear = { choice: "", guess: false, feedback: false };
export function reduce(s: State, e: StudyEvent & LessonAction): State {
  check(
    e.enrollment === "guest:" + course.id &&
      e.lesson === s.id &&
      typeof e.id === "string" &&
      e.id.length > 0 &&
      typeof e.at === "string" &&
      Number.isFinite(Date.parse(e.at)),
  );
  switch (e.type) {
    case "open":
      return s;
    case "edit": {
      check(Object.keys(e.patch).every((k) => Object.hasOwn(draft, k)));
      const result = { ...s, ...e.patch };
      validateDraft(result, s.id);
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
        s.step === 4 &&
          !s.review &&
          byId(s.id).checks.some((q) => q.id === e.question),
      );
      return { ...s, ...clear, review: e.question };
    case "return":
      check(s.review);
      return { ...s, ...clear, review: "" };
    case "next":
      check(!s.review && ready(s));
      if (s.step === 4) return { ...s, complete: true };
      if (s.step === 3 && s.index < byId(s.id).checks.length - 1)
        return { ...s, ...clear, index: s.index + 1 };
      return { ...s, ...clear, step: s.step + 1 };
    default:
      throw Error("Unknown progress event.");
  }
}
export const emptyCourse = {
  exams: emptyExams,
  drills: emptyDrills,
  active: initial.id,
  round: [] as string[],
  origin: "",
  records: Object.fromEntries(
    lessons.map((l) => [l.id, { ...initial, id: l.id }]),
  ),
};
export type CourseState = typeof emptyCourse;
// Derive these from the lesson history so a restore and a later sync use the same math.
export function weeklyProgress(state: CourseState) {
  return weekTitles.map((title, index) => {
    const units = lessons.slice(index * 5, index * 5 + 5);
    const records = units.map((unit) => state.records[unit.id]);
    const results = records.map(progress);
    const seen = new Set(
      results.flatMap((r) => r.attempts.map((a) => a.question)),
    );
    return {
      title,
      complete: records.filter((r) => r.complete).length,
      sessions: units.length,
      seen: seen.size,
      total: units.reduce((n, u) => n + u.checks.length, 0),
      pending: results.reduce((n, r) => n + r.pending.length, 0),
      minutes: Math.round(records.reduce((n, r) => n + r.elapsed, 0) / 60),
    };
  });
}
export function reviewQueue(state: CourseState) {
  return Object.values(state.records)
    .filter((s) => s.step === 4 && !s.review)
    .flatMap((s) => progress(s).pending)
    .sort((a, b) => a.at.localeCompare(b.at))
    .slice(0, 5)
    .map((a) => a.question);
}
export function apply(state: CourseState, e: StudyEvent): CourseState {
  const id = byId(e.lesson).id;
  check(e.type === "open" || state.active === id);
  if (e.type === "exam" || e.type === "drill") {
    check(
      e.enrollment === "guest:" + course.id &&
        typeof e.id === "string" &&
        e.id.length &&
        typeof e.at === "string" &&
        Number.isFinite(Date.parse(e.at)),
    );
    if (e.type === "drill") {
      check(!state.exams.active);
      return { ...state, drills: practice(state.drills, e.action, e.id, e.at) };
    }
    if (e.action.op === "start")
      check(selectPool(e.action.date, "US", 2)?.revision === e.action.revision);
    return { ...state, exams: updateExam(state.exams, e.action, e.id, e.at) };
  }
  const s = state.records[id];
  if (
    e.type === "round-start" ||
    e.type === "round-next" ||
    e.type === "round-stop"
  ) {
    let records = state.records,
      origin = state.origin,
      round = state.round;
    if (e.type === "round-start") {
      check(
        !round.length &&
          Array.isArray(e.ids) &&
          e.ids.length > 0 &&
          e.ids.length <= 5 &&
          new Set(e.ids).size === e.ids.length,
      );
      check(
        e.ids.every((q) =>
          Object.values(records).some(
            (r) =>
              !r.review &&
              r.step === 4 &&
              progress(r).pending.some((a) => a.question === q),
          ),
        ),
      );
      round = e.ids;
      origin = id;
    } else {
      check(round.length && (e.type === "round-stop" || s.feedback));
      records = { ...records, [id]: reduce(s, { ...e, type: "return" }) };
      round = e.type === "round-stop" ? [] : round.slice(1);
    }
    if (!round.length)
      return { ...state, records, active: origin, origin: "", round };
    const question = round[0],
      target = lessons.find((l) => l.checks.some((q) => q.id === question))!.id;
    const reviewed = reduce(records[target], {
      ...e,
      type: "review",
      question,
      lesson: target,
    });
    return {
      ...state,
      records: { ...records, [target]: reviewed },
      active: target,
      origin,
      round,
    };
  }
  check(!state.round.length || e.type === "edit" || e.type === "attempt");
  return {
    ...state,
    active: id,
    records: { ...state.records, [id]: reduce(s, e) },
  };
}
export function restore(data: unknown) {
  const file = data as { version: number; events: StudyEvent[] };
  check(file.version === 1 && Array.isArray(file.events));
  const ids = new Set<string>();
  let state = emptyCourse;
  for (const e of file.events) {
    check(!ids.has(e.id));
    ids.add(e.id);
    state = apply(state, e);
  }
  return state;
}
