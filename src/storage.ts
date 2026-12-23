import { restore, type StudyEvent } from "./domain/study";
export class StaleProgress extends Error {}
const changes =
  typeof BroadcastChannel === "function"
    ? new BroadcastChannel("lhr-guest-changes")
    : null;
export function observeProgress(refresh: () => void) {
  changes?.addEventListener("message", refresh);
  window.addEventListener("focus", refresh);
  return () => {
    changes?.removeEventListener("message", refresh);
    window.removeEventListener("focus", refresh);
  };
}
export function profileStorage(learner?: string) {
  const db = new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open(
      learner ? "lhr-user-" + learner : "lhr-guest",
      1,
    );
    open.onupgradeneeded = () =>
      open.result
        .createObjectStore("events", { autoIncrement: true })
        .createIndex("id", "id", { unique: true });
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
  });
  async function read() {
    const database = await db;
    return new Promise<StudyEvent[]>((resolve, reject) => {
      const req = database.transaction("events").objectStore("events").getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function write(
    events: StudyEvent[],
    expected: string | null,
    replace = false,
  ) {
    const database = await db;
    return new Promise<void>((resolve, reject) => {
      const tx = database.transaction("events", "readwrite");
      const store = tx.objectStore("events");
      // A restore may replace a log with one of equal length. Compare event IDs.
      let stale = false;
      const last = store.openCursor(null, "prev");
      last.onsuccess = () => {
        if ((last.result?.value.id ?? null) !== expected) {
          stale = true;
          tx.abort();
          return;
        }
        if (replace) store.clear();
        for (const e of events) store.add(e);
      };
      tx.oncomplete = () => {
        changes?.postMessage("changed");
        resolve();
      };
      tx.onabort = () => reject(stale ? new StaleProgress() : tx.error);
    });
  }
  async function importFile(file: File, expected: string | null) {
    const data = JSON.parse(await file.text());
    const state = restore(data);
    await write(data.events, expected, true);
    return { state, tail: data.events.at(-1)?.id ?? null };
  }
  async function download() {
    const events = await read();
    const url = URL.createObjectURL(
      new Blob([JSON.stringify({ version: 1, events })], {
        type: "application/json",
      }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "lhr-progress.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  return {
    read,
    write,
    importFile,
    download,
    close: () => db.then((database) => database.close()),
  };
}
export type ProfileStorage = ReturnType<typeof profileStorage>;
export const guest = profileStorage();
