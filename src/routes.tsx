import { createContext, useEffect, useState } from "react";
import { Link2 } from "lucide-react";
import { lessons } from "./content/course";
import { pool } from "./domain/study";

export const sections = [
  "Today",
  "Learn",
  "Glossary",
  "Lab",
  "Local",
  "Exam",
  "Progress",
] as const;
type Route = {
  tab: (typeof sections)[number];
  lesson?: string;
  bank?: boolean;
  question?: string;
  spaced?: boolean;
  invalid?: boolean;
  search?: string;
  section?: string;
};
export const Define = createContext<(id: string) => void>(() => {});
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
  if (tab === "Glossary") return { tab, search: params(hash).get("q") ?? "" };
  if (tab === "Progress")
    return { tab, section: params(hash).get("section") ?? "" };
  if (tab) return { tab };
  if (path === "bank") return { tab: "Learn", bank: true };
  const [, n, check] =
    /^lesson\/(\d{1,2})(?:\/question\/(t\d[a-z]\d{2}))?$/.exec(path) ?? [];
  const lesson = lessons.find((l) => Number(l.number) === Number(n));
  if (lesson && check) {
    const question = check.toUpperCase();
    return lesson.checks.some((q) => q.id === question)
      ? { tab: "Today", lesson: lesson.id, question }
      : { tab: "Today", lesson: lesson.id, invalid: true };
  }
  if (lesson) return { tab: "Today", lesson: lesson.id };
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
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, []);
  function open(path: string, replace = false, keepTerm = false) {
    const hash =
      "#/" +
      path +
      (keepTerm && term ? "?term=" + encodeURIComponent(term) : "");
    if (!keepTerm) setTerm(null);
    if (location.hash !== hash)
      history[replace ? "replaceState" : "pushState"](null, "", hash);
    const next = parseRoute(hash);
    set(next);
    return next;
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
  return { route, open, term, define, closeDefinition };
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
