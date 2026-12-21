import pool from "../content/e2-2026.json" with { type: "json" };
export type ExamAction =
  | { op: "start"; date: string; ids: string[]; revision: string }
  | { op: "pick"; question: string; choice: string }
  | { op: "go"; index: number }
  | { op: "flag"; question: string }
  | { op: "submit" };
export type Paper = {
  id: string;
  date: string;
  ids: string[];
  revision: string;
  index: number;
  answers: Record<string, string>;
  flags: string[];
  submitted: string;
};
export type Exams = { active: Paper | null; history: Paper[] };
export const emptyExams: Exams = { active: null, history: [] };
export const bank = new Map(pool.items.map((q) => [q.id, q]));
export function sample(previous: string[] = [], random = Math.random) {
  return pool.groups.map((group) => {
    const allowed = pool.items.filter(
      (q) => q.group === group && !(pool.withdrawn as string[]).includes(q.id),
    );
    const other = allowed.filter((q) => !previous.includes(q.id));
    const candidates = other.length ? other : allowed;
    return candidates[Math.floor(random() * candidates.length)].id;
  });
}
export function score(paper: Paper) {
  return paper.ids.filter((id) => bank.get(id)!.key === paper.answers[id])
    .length;
}
export function streak(exams: Exams) {
  const below = exams.history.findIndex((p) => score(p) < 30);
  return below < 0 ? exams.history.length : below;
}
export function updateExam(
  state: Exams,
  action: ExamAction,
  id: string,
  at: string,
): Exams {
  const p = state.active;
  const invalid = () => new Error("Invalid exam event");
  if (action.op === "start") {
    const { ids, date, revision } = action;
    if (
      p ||
      revision !== pool.revision ||
      !Array.isArray(ids) ||
      ids.length !== pool.examSize ||
      !ids.every(
        (id, i) =>
          bank.get(id)?.group === pool.groups[i] &&
          !(pool.withdrawn as string[]).includes(id),
      )
    )
      throw invalid();
    return {
      ...state,
      active: {
        id,
        date,
        revision,
        ids,
        index: 0,
        answers: {},
        flags: [],
        submitted: "",
      },
    };
  }
  if (!p) throw invalid();
  const current = p.ids[p.index];
  switch (action.op) {
    case "go":
      if (!Number.isInteger(action.index) || !p.ids[action.index])
        throw invalid();
      return { ...state, active: { ...p, index: action.index } };
    case "pick":
      if (
        current !== action.question ||
        typeof action.choice !== "string" ||
        !/^[ABCD]$/.test(action.choice)
      )
        throw invalid();
      return {
        ...state,
        active: { ...p, answers: { ...p.answers, [current]: action.choice } },
      };
    case "flag":
      if (current !== action.question) throw invalid();
      return {
        ...state,
        active: {
          ...p,
          flags: p.flags.includes(current)
            ? p.flags.filter((q) => q !== current)
            : [...p.flags, current],
        },
      };
    case "submit":
      if (!p.ids.every((q) => p.answers[q])) throw invalid();
      return {
        active: null,
        history: [{ ...p, submitted: at }, ...state.history],
      };
    default:
      throw invalid();
  }
}
