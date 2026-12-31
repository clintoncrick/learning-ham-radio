import { createContext, useContext, useEffect, useState } from "react";
import { Link2 } from "lucide-react";
import { lessons } from "./content/course";
import { pool } from "./domain/study";

export function followLink(
  e: React.MouseEvent<HTMLAnchorElement>,
  follow: () => void,
) {
  if (
    e.button !== 0 ||
    e.ctrlKey ||
    e.metaKey ||
    e.shiftKey ||
    e.altKey ||
    e.defaultPrevented
  )
    return;
  e.preventDefault();
  follow();
}

export const sections = [
  "Today",
  "Learn",
  "Glossary",
  "Lab",
  "Local",
  "Exam",
  "Progress",
] as const;
export const labTopics = {
  signals: "Signals",
  repeater: "Repeater",
  "net-check-in": "Net check-in",
} as const;
export type LabTopic = keyof typeof labTopics;
type Route = {
  tab: (typeof sections)[number];
  topic?: LabTopic;
  experiment?: "phone" | "radio";
  filters?: URLSearchParams;
  lesson?: string;
  bank?: boolean;
  question?: string;
  spaced?: boolean;
  invalid?: boolean;
  search?: string;
  section?: string;
};
export const Navigation = createContext<{
  pathFor: (patch: Record<string, string>) => string;
  define: (id: string) => void;
  values?: URLSearchParams;
  change: (patch: Record<string, string>, replace?: boolean) => void;
}>({ define: () => {}, change: () => {}, pathFor: () => "" });
export function useFilters() {
  const { values, change, pathFor } = useContext(Navigation);
  function read(key: string, allowed?: readonly string[]) {
    const value = values?.get(key) ?? "";
    return !allowed || allowed.includes(value) ? value : "";
  }
  return { read, change, pathFor };
}
function params(hash: string) {
  return new URLSearchParams(hash.split("?")[1]);
}
function base(hash: string) {
  const query = params(hash);
  query.delete("term");
  return (hash.split("?")[0] || "#/today") + (query.size ? "?" + query : "");
}
export function definitionLink(id: string) {
  const path = base(location.hash) || "#/today";
  return path + (path.includes("?") ? "&" : "?") + "term=" + id;
}
export function lessonPath(number: string, question?: string) {
  return "lesson/" + Number(number) + (question ? "/question/" + question : "");
}
export function parseRoute(hash: string): Route {
  const path = hash.split("?")[0].replace(/^#\/?/, "").toLowerCase();
  if (!path) return { tab: "Today" };
  const tab = sections.find((t) => t.toLowerCase() === path);
  const topic = path.split("/")[1];
  if (path === "lab" || path.startsWith("lab/")) {
    const valid = path === "lab/" + topic && Object.hasOwn(labTopics, topic);
    return {
      tab: "Lab",
      topic: valid ? (topic as LabTopic) : "signals",
      filters: params(hash),
      invalid: !valid && path !== "lab",
    };
  }
  if (tab === "Learn" || tab === "Local" || tab === "Exam")
    return { tab, filters: params(hash) };
  if (tab === "Glossary") return { tab, search: params(hash).get("q") ?? "" };
  if (tab === "Progress")
    return { tab, section: params(hash).get("section") ?? "" };
  if (tab) return { tab };
  if (path === "bank")
    return { tab: "Learn", bank: true, filters: params(hash) };
  const [, n, check] =
    /^lesson\/(\d{1,2})(?:\/question\/(t\d[a-z]\d{2}))?$/.exec(path) ?? [];
  const lesson = lessons.find((l) => Number(l.number) === Number(n));
  if (lesson && check) {
    const question = check.toUpperCase();
    return lesson.checks.some((q) => q.id === question)
      ? { tab: "Today", lesson: lesson.id, question }
      : { tab: "Today", lesson: lesson.id, invalid: true };
  }
  if (lesson) {
    const mode = params(hash).get("experiment");
    return {
      tab: "Today",
      lesson: lesson.id,
      experiment: mode === "phone" || mode === "radio" ? mode : undefined,
    };
  }
  const id = /^(?:question|review)\/(t\d[a-z]\d{2})$/
    .exec(path)?.[1]
    ?.toUpperCase();
  if (
    id &&
    pool.items.some((q) => q.id === id) &&
    !(pool.withdrawn as string[]).includes(id)
  )
    return {
      tab: "Learn",
      bank: true,
      question: id,
      spaced: path.startsWith("review/"),
    };
  return { tab: "Today", invalid: true };
}
export function useRoute() {
  const [route, set] = useState(() => parseRoute(location.hash));
  const [term, setTerm] = useState(() => params(location.hash).get("term"));
  useEffect(() => {
    function restore(event: HashChangeEvent) {
      const old = new URL(event.oldURL).hash;
      setTerm(params(location.hash).get("term"));
      if (base(old) === base(location.hash)) return;
      set(parseRoute(location.hash));
      if (old.split("?")[0] !== location.hash.split("?")[0])
        window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, []);
  function open(path: string, replace = false, keepTerm = false) {
    const hash =
      "#/" +
      path +
      (keepTerm && term
        ? (path.includes("?") ? "&" : "?") + "term=" + encodeURIComponent(term)
        : "");
    if (!keepTerm) setTerm(null);
    if (location.hash !== hash)
      history[replace ? "replaceState" : "pushState"](null, "", hash);
    const next = parseRoute(hash);
    set(next);
    return next;
  }
  function pathFor(patch: Record<string, string>) {
    const next = new URLSearchParams(route.filters);
    next.delete("term");
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    return (
      location.hash.replace(/^#\/?/, "").split("?")[0] +
      (next.size ? "?" + next : "")
    );
  }
  function change(patch: Record<string, string>, replace = false) {
    open(pathFor(patch), replace);
  }
  function define(id: string) {
    history.pushState({ definition: true }, "", definitionLink(id));
    setTerm(id);
  }
  function closeDefinition() {
    if (history.state?.definition) history.back();
    else {
      history.replaceState(null, "", base(location.hash) || "#/today");
      setTerm(null);
    }
  }
  return {
    route,
    open,
    term,
    closeDefinition,
    navigation: { define, values: route.filters, change, pathFor },
  };
}
export function ShareLink({
  kind,
  id,
  lesson,
}: {
  kind: "lesson" | "question";
  id: string;
  lesson?: string;
}) {
  const href = "#/" + (lesson ? lessonPath(lesson, id) : kind + "/" + id);
  const [copied, set] = useState("");
  return (
    <a
      className="share"
      href={href}
      aria-label={"Copy " + kind + " link"}
      onClick={async (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        const url = location.origin + location.pathname + href;
        try {
          await navigator.clipboard.writeText(url);
          set(href);
          setTimeout(() => set(""), 2000);
        } catch {
          window.prompt("Copy this " + kind + " link", url);
        }
      }}
    >
      <Link2 size={16} />
      <span aria-live="polite">
        {copied === href ? "Copied" : "Copy " + kind + " link"}
      </span>
    </a>
  );
}
