import { useLayoutEffect, useRef, useState } from "react";
import { mhz, type Listing } from "./content/repeaters";
import type { RadioProfile } from "./domain/radios/types";
import { followLink, useFilters } from "./routes";

export function RadioTrainer({
  profile,
  entry,
}: {
  profile: RadioProfile;
  entry: Listing;
}) {
  const keyName = (key: string) => profile.keyNames?.[key] ?? key;
  const steps = profile.steps(entry);
  const { read, change, pathFor } = useFilters();
  const selected = read("step", [
    ...steps.map((_, i) => String(i + 1)),
    "summary",
  ]);
  const index =
    selected === "summary" ? steps.length : Number(selected || 1) - 1;
  const cookbook = useRef<HTMLDetailsElement>(null);
  const currentRow = useRef<HTMLAnchorElement>(null);
  const guide = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState(0);
  const [wrong, setWrong] = useState(false);
  const [hints, setHints] = useState(true);
  const step = steps[index];
  const next = step?.keys[cursor];
  useLayoutEffect(() => {
    setCursor(0);
    setWrong(false);
  }, [index]);
  function go(to: number) {
    // Keypad advances replace the current entry. Only deliberate jumps add history.
    change({ step: to === steps.length ? "summary" : String(to + 1) }, true);
    if (to === index) {
      setCursor(0);
      setWrong(false);
    }
  }
  function showCurrent() {
    if (cookbook.current) cookbook.current.open = true;
    currentRow.current?.focus({ preventScroll: true });
    currentRow.current?.scrollIntoView({ block: "center" });
  }
  function press(key: string) {
    if (key !== next) {
      setWrong(true);
      return;
    }
    setWrong(false);
    if (cursor + 1 === step.keys.length) go(index + 1);
    else setCursor(cursor + 1);
  }
  return (
    <section className="radio-trainer" aria-label="Radio keypad practice">
      <h2>{profile.name}</h2>
      <p>{profile.note}</p>
      <details className="cookbook" ref={cookbook} open>
        <summary>Cookbook · {steps.length} steps</summary>
        <p>
          Read each row from left to right. Select a step to practice it on the
          keypad.
        </p>
        <ol aria-label="Radio setup steps">
          {steps.map((item, i) => {
            const active = i === index;
            const target = { step: String(i + 1) };
            return (
              <li key={i}>
                <a
                  href={"#/" + pathFor(target)}
                  aria-current={active ? "step" : undefined}
                  ref={active ? currentRow : null}
                  onClick={(e) =>
                    followLink(e, () => {
                      if (!active) change(target);
                      guide.current?.focus({ preventScroll: true });
                      guide.current?.scrollIntoView({ block: "start" });
                    })
                  }
                >
                  <span className="recipe-number">{i + 1}</span>
                  <strong>{item.title}</strong>
                  <span className="recipe-keys">
                    {item.keys.map((key, k) => (
                      <kbd
                        key={k}
                        className={
                          active && hints && k === cursor
                            ? "next-key"
                            : undefined
                        }
                      >
                        {keyName(key)}
                      </kbd>
                    ))}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </details>
      <div
        className="trainer-grid"
        ref={guide}
        tabIndex={-1}
        role="group"
        aria-label="Guided practice"
      >
        <div className="handset">
          <div className="key-prompt">
            {step
              ? "Step " + (index + 1) + " · " + step.title
              : "Setup complete"}
          </div>
          <div className="radio-screen">
            <b>
              {step ? "Target · " + step.display : mhz(entry.output) + " MHz"}
            </b>
            <span>
              {wrong
                ? "Try again"
                : step
                  ? step.keys.slice(0, cursor).join(" ") || "Ready"
                  : "Setup complete"}
            </span>
          </div>
          {profile.keypad.map((row, i) => (
            <div className="key-row" key={i}>
              {row.map((key) => (
                <button
                  key={key}
                  disabled={!step}
                  aria-label={keyName(key)}
                  className={hints && key === next ? "next-key" : ""}
                  onClick={() => press(key)}
                >
                  {key}
                </button>
              ))}
            </div>
          ))}
        </div>
        <div className="trainer-guide">
          <div role="status" aria-atomic="true">
            {step ? (
              <>
                <small>
                  Step {index + 1} of {steps.length}
                </small>
                <h3>{step.title}</h3>
                <p>{step.why}</p>
                {wrong && (
                  <p className="note">
                    Try again. The last key didn’t change your settings.
                  </p>
                )}
                {hints ? (
                  <strong>Next key · {keyName(next)}</strong>
                ) : (
                  <strong>
                    {cursor} of {step.keys.length} keys entered
                  </strong>
                )}
              </>
            ) : (
              <>
                <small>Setup complete</small>
                <h3>Ready to listen on {mhz(entry.output)} MHz</h3>
                <p>
                  The simulated caller uses {mhz(entry.output + entry.offset)}{" "}
                  MHz and a {entry.tone} Hz tone. Listening only? You just need
                  the output frequency for this example.
                </p>
                <p>No memory was saved and no signal was sent.</p>
              </>
            )}
          </div>
          <label className="guess">
            <input
              type="checkbox"
              checked={hints}
              onChange={(e) => {
                setHints(e.target.checked);
                if (!e.target.checked && cookbook.current)
                  cookbook.current.open = false;
              }}
            />{" "}
            Show key hints
          </label>
          {step && (
            <button className="find-step" onClick={showCurrent}>
              Show step {index + 1} in cookbook
            </button>
          )}
          <div className="row">
            <button disabled={index === 0} onClick={() => go(index - 1)}>
              Back a step
            </button>
            <button onClick={() => go(0)}>Restart</button>
          </div>
        </div>
      </div>
    </section>
  );
}
