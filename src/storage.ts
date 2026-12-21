import { restore, type StudyEvent } from "./domain/study";
const db = new Promise<IDBDatabase>((resolve, reject) => {
  const open = indexedDB.open("lhr-guest", 1);
  open.onupgradeneeded = () =>
    open.result
      .createObjectStore("events", { autoIncrement: true })
      .createIndex("id", "id", { unique: true });
  open.onsuccess = () => resolve(open.result);
  open.onerror = () => reject(open.error);
});
export async function read() {
  const database = await db;
  return new Promise<StudyEvent[]>((resolve, reject) => {
    const req = database.transaction("events").objectStore("events").getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export async function write(
  events: StudyEvent[],
  expected: number,
  replace = false,
) {
  const database = await db;
  return new Promise<void>((resolve, reject) => {
    const tx = database.transaction("events", "readwrite");
    const store = tx.objectStore("events");
    // Check and append in the same transaction so a stale tab cannot corrupt replay.
    const count = store.count();
    count.onsuccess = () => {
      if (count.result !== expected) {
        tx.abort();
        return;
      }
      if (replace) store.clear();
      for (const e of events) store.add(e);
    };
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
  });
}
export async function importFile(file: File, expected: number) {
  const data = JSON.parse(await file.text());
  const state = restore(data);
  await write(data.events, expected, true);
  return { state, count: data.events.length };
}
export async function download() {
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
