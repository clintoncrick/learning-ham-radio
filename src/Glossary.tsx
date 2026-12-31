import { useContext, useLayoutEffect, useRef } from "react";
import { BookOpen, X } from "lucide-react";
import { glossary } from "./content/glossary";
import { Navigation, definitionLink } from "./routes";

const terms = Object.entries(glossary);
const names = new Map(
  terms.flatMap(([id, item]) =>
    [item.name, ...(item.aliases ?? [])].map(
      (name) => [name.toLowerCase(), id] as const,
    ),
  ),
);
const pattern = new RegExp(
  "\\b(" +
    [...names.keys()]
      .sort((a, b) => b.length - a.length)
      .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|") +
    ")\\b",
  "gi",
);

function TermLink({ id, children }: { id: string; children: string }) {
  const { define } = useContext(Navigation);
  return (
    <a
      className="term"
      href={definitionLink(id)}
      aria-haspopup="dialog"
      onClick={(e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        define(id);
      }}
    >
      {children}
    </a>
  );
}

export function Terms({ children }: { children: string }) {
  return (
    <>
      {children.split(pattern).map((part, i) => {
        if (i % 2 === 0 || (part.toLowerCase() === "am" && part !== "AM"))
          return part;
        const id = names.get(part.toLowerCase())!;
        return (
          <TermLink key={i} id={id}>
            {part}
          </TermLink>
        );
      })}
    </>
  );
}

// Keep glossary controls outside the answer buttons.
export function ChoiceTerms({ options }: { options: readonly string[] }) {
  const ids = new Set(
    options
      .flatMap((text) => text.match(pattern) ?? [])
      .filter((t) => t.toLowerCase() !== "am" || t === "AM")
      .map((t) => names.get(t.toLowerCase())!),
  );
  if (!ids.size) return null;
  return (
    <div className="choice-terms">
      Look up{" "}
      {[...ids].map((id) => (
        <TermLink key={id} id={id}>
          {glossary[id].name}
        </TermLink>
      ))}
    </div>
  );
}
export function Glossary({
  search,
  onSearch,
}: {
  search: string;
  onSearch: (value: string) => void;
}) {
  const query = search.trim().toLowerCase();
  const results = terms.filter(([, item]) =>
    [item.name, ...(item.aliases ?? []), item.definition].some((value) =>
      value.toLowerCase().includes(query),
    ),
  );
  return (
    <section className="glossary">
      <small>
        <BookOpen size={16} />
        Radio reference
      </small>
      <h1>Glossary</h1>
      <label>
        Find a term
        <input
          type="search"
          value={search}
          placeholder="Try VHF or ionospheric"
          onChange={(e) => onSearch(e.target.value)}
        />
      </label>
      <p role="status">
        {results.length === 0
          ? "No terms found. Try a shorter search."
          : results.length + " of " + terms.length + " terms"}
      </p>
      <dl>
        {results.map(([id, item]) => (
          <div key={id}>
            <dt>
              <TermLink id={id}>{item.name}</TermLink>
            </dt>
            <dd>{item.definition}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Definition({ id, close }: { id: string; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const entry = Object.hasOwn(glossary, id) ? glossary[id] : undefined;
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="definition-name"
      className="definition"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <div className="row">
          <small>
            <BookOpen size={16} />
            Glossary
          </small>
          <button aria-label="Close definition" onClick={close}>
            <X size={18} />
          </button>
        </div>
        <h2 id="definition-name">{entry?.name ?? "Unknown term"}</h2>
        <p>{entry?.definition ?? "This term isn’t in the glossary yet."}</p>
        <a href="#/glossary">Browse glossary</a>
      </div>
    </dialog>
  );
}
