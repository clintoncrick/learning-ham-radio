import { bank } from "./exam";
import pool from "../content/e2-2026.json" with { type: "json" };
export type DrillAction =
  | { op: "open"; question: string }
  | { op: "choose"; choice: string }
  | { op: "guess" }
  | { op: "check" }
  | { op: "close" };
type Answer = {
  question: string;
  choice: string;
  guess: boolean;
  revision: string;
};
type RecordEntry = Answer & { id: string; at: string };
export type Drills = {
  draft: Answer | null;
  feedback: boolean;
  history: RecordEntry[];
};
export const emptyDrills: Drills = {
  draft: null,
  feedback: false,
  history: [],
};
export function pendingDrills(s: Drills) {
  const latest = new Map(s.history.map((a) => [a.question, a]));
  return new Set(
    [...latest.values()]
      .filter((a) => a.guess || a.choice !== bank.get(a.question)!.key)
      .map((a) => a.question),
  );
}
export function practice(
  s: Drills,
  a: DrillAction,
  id: string,
  at: string,
): Drills {
  const d = s.draft;
  const error = new Error("Invalid practice event");
  if (
    a.op === "open" &&
    bank.has(a.question) &&
    !(pool.withdrawn as string[]).includes(a.question)
  )
    return {
      ...s,
      draft: {
        question: a.question,
        choice: "",
        guess: false,
        revision: pool.revision,
      },
      feedback: false,
    };
  if (a.op === "close") return { ...s, draft: null, feedback: false };
  if (!d || s.feedback) throw error;
  if (
    a.op === "choose" &&
    typeof a.choice === "string" &&
    /^[ABCD]$/.test(a.choice)
  )
    return { ...s, draft: { ...d, choice: a.choice } };
  if (a.op === "guess") return { ...s, draft: { ...d, guess: !d.guess } };
  if (a.op === "check" && d.choice)
    return { ...s, feedback: true, history: [...s.history, { ...d, id, at }] };
  throw error;
}
