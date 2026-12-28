import { useEffect, useState } from "react";
import { Link2 } from "lucide-react";
import { lessons } from "./content/course";
import { pool } from "./domain/study";

export const sections = [
  "Today",
  "Learn",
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
};
export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#\/?/, "").toLowerCase();
  if (!path) return { tab: "Today" };
  const tab = sections.find((t) => t.toLowerCase() === path);
  if (tab) return { tab };
  if (path === "bank") return { tab: "Learn", bank: true };
  const n = /^lesson\/(\d{1,2})$/.exec(path)?.[1];
  const lesson = lessons.find((l) => Number(l.number) === Number(n));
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
  useEffect(() => {
    function restore() {
      set(parseRoute(location.hash));
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, []);
  function open(path: string, replace = false) {
    const hash = "#/" + path;
    if (location.hash !== hash)
      history[replace ? "replaceState" : "pushState"](null, "", hash);
    set(parseRoute(hash));
  }
  return { route, open };
}
export function ShareLink({
  kind,
  id,
}: {
  kind: "lesson" | "question";
  id: string;
}) {
  const href = "#/" + kind + "/" + id;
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
