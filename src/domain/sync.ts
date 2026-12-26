import type { StudyEvent } from "./study";

// The enrollment tag is part of the v1 replay format, never an authorization input.
// Project both reads and writes through an allowlist. Never sync free-text edits.
function pick(source: object, fields: string[]): Record<string, unknown> {
  return Object.fromEntries(
    fields
      .filter((k) => Object.hasOwn(source, k))
      .map((k) => [k, Reflect.get(source, k)]),
  );
}
export function portable(event: StudyEvent): StudyEvent {
  const base = {
    id: event.id,
    at: event.at,
    lesson: event.lesson,
    enrollment: "guest:us-tech",
  };
  switch (event.type) {
    case "edit":
      return {
        ...base,
        type: event.type,
        patch: pick(event.patch, [
          "prediction",
          "activity",
          "high",
          "low",
          "revealed",
          "observation",
          "choice",
          "guess",
          "seconds",
          "elapsed",
        ]),
      };
    case "attempt":
      return {
        ...base,
        type: event.type,
        mode: event.mode,
        question: event.question,
        revision: event.revision,
        choice: event.choice,
        guess: event.guess,
      };
    case "exam":
    case "drill":
      return {
        ...base,
        type: event.type,
        action: pick(event.action, [
          "op",
          "date",
          "ids",
          "revision",
          "question",
          "choice",
          "index",
        ]),
      } as StudyEvent;
    case "review":
      return { ...base, type: event.type, question: event.question };
    case "round-start":
      return { ...base, type: event.type, ids: event.ids };
    case "round-next":
    case "round-stop":
    case "open":
    case "return":
    case "next":
      return { ...base, type: event.type };
    default:
      throw Error("Unsupported event");
  }
}

export class HistoryConflict extends Error {}
export function commonPrefix(left: StudyEvent[], right: StudyEvent[]) {
  const length = Math.min(left.length, right.length);
  for (let i = 0; i < length; i++) {
    if (
      JSON.stringify(portable(left[i])) !== JSON.stringify(portable(right[i]))
    )
      throw new HistoryConflict();
  }
  return length;
}

export type Journal = {
  page: (offset: number) => Promise<StudyEvent[]>;
  append: (offset: number, events: StudyEvent[]) => Promise<void>;
};

// The local event log doubles as a durable retry queue. A lost response is
// recovered by re-reading the server prefix. Never splice divergent histories.
export async function readRemote(pageAt: Journal["page"]) {
  const remote: StudyEvent[] = [];
  for (;;) {
    const page = await pageAt(remote.length);
    if (!page.length) break;
    remote.push(...page);
  }
  return remote;
}

export async function exchange(local: StudyEvent[], journal: Journal) {
  const remote = await readRemote(journal.page);
  const shared = commonPrefix(local, remote);
  for (let i = shared; i < local.length; i += 32)
    await journal.append(i, local.slice(i, i + 32).map(portable));
  return remote.slice(shared);
}
