import { createRoot } from "react-dom/client";
import { useLayoutEffect, useEffect, useRef, useState } from "react";
import {
  Radio,
  BookOpen,
  ChartNoAxesColumn,
  Sun,
  Clock3,
  Headphones,
  ArrowRight,
  Check,
  CloudCheck,
  UserRound,
  Lightbulb,
  Smartphone,
  RadioTower,
  Download,
  Upload,
} from "lucide-react";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/public-sans/index.css";
import "./style.css";
import source from "./content/01.md?raw";
import { lesson } from "./content/course";
import {
  event,
  restore,
  reduce,
  initial,
  current,
  progress,
  questions,
  letters,
  pool,
  ready,
  correct,
  type Draft,
  type State,
} from "./domain/study";
import { read, write, importFile, download } from "./storage";

const [, predict, learn, phone, radio, check, finish] = source
  .trim()
  .split(/^##? .+$/m)
  .slice(1)
  .map((s) => s.trim());
const heading = source.split("\n")[0].slice(2);
const tabs = [
  { name: "Today", Icon: Sun },
  { name: "Learn", Icon: BookOpen },
  { name: "Progress", Icon: ChartNoAxesColumn },
];
const offline = "serviceWorker" in navigator && import.meta.env.PROD;
function App() {
  const [s, set] = useState(initial);
  const state = useRef<State>(initial);
  const [loaded, load] = useState(false),
    [error, fail] = useState(""),
    [notice, notify] = useState("");
  const [cached, cache] = useState(false),
    [tab, open] = useState("Today"),
    [listen, toggle] = useState(false);
  const [busy, lock] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const card = useRef<HTMLElement>(null);
  const [saving, save] = useState(0);
  const length = useRef(0);
  useEffect(() => {
    read()
      .then((events) => {
        length.current = events.length;
        set((state.current = restore({ version: 1, events })));
        load(true);
      })
      .catch(() =>
        fail(
          "Cannot open guest progress. Check browser storage access and reload.",
        ),
      );
    if (offline)
      navigator.serviceWorker
        .register("/sw.js")
        .then(() => navigator.serviceWorker.ready)
        .then(() => cache(true))
        .catch(() => notify("Offline setup failed. Reload while connected."));
  }, []);
  function send(action: Parameters<typeof event>[0]) {
    if (busy || error) return;
    const e = event(action);
    set((state.current = reduce(state.current, e)));
    save((n) => n + 1);
    write([e], length.current++)
      .catch(() =>
        fail(
          "Could not save changes. Check for another open tab or full storage. Reload to see saved progress.",
        ),
      )
      .finally(() => save((n) => n - 1));
  }
  function edit(patch: Partial<Draft>) {
    send({ type: "edit", patch });
  }
  const pendingFocus = useRef(false);
  function focus() {
    pendingFocus.current = true;
  }
  useLayoutEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    card.current?.focus({ preventScroll: true });
    card.current?.scrollIntoView({ block: "start" });
  });
  function advance() {
    send({ type: "next" });
    focus();
  }
  function review(question: string) {
    send({ type: "review", question });
    open("Today");
    focus();
  }
  const q = current(s),
    p = progress(s);
  function options(
    labels: readonly string[],
    selected: number,
    choose: (n: number) => void,
    disabled = false,
  ) {
    return (
      <div className="options">
        {labels.map((label, i) => (
          <button
            key={label}
            disabled={disabled}
            aria-pressed={selected === i}
            onClick={() => choose(i)}
          >
            <b>{letters[i]}</b>
            {label}
            {selected === i && <Check size={18} />}
          </button>
        ))}
      </div>
    );
  }
  function next(label: string, enabled = ready(s), click = advance) {
    return (
      <div className="actions">
        <button className="primary" disabled={!enabled} onClick={click}>
          {label}
          <ArrowRight size={19} />
        </button>
      </div>
    );
  }
  function quiz() {
    const a = s.attempts.at(-1);
    return (
      <>
        <small>
          {s.review ? "Review" : "Question " + (s.index + 1) + " of 4"} · {q.id}
        </small>
        <h2>{q.prompt}</h2>
        {options(
          q.options,
          s.choice ? letters.indexOf(s.choice) : -1,
          (i) => edit({ choice: letters[i] }),
          s.feedback,
        )}
        <label className="guess">
          <input
            type="checkbox"
            disabled={s.feedback}
            checked={s.guess}
            onChange={(e) => edit({ guess: e.target.checked })}
          />{" "}
          I’m guessing
        </label>
        {s.feedback && a ? (
          <>
            <div role="status" className="note">
              <strong>
                {correct(a) ? "Correct" : "Try this instead"} · {q.key}.{" "}
                {q.options[letters.indexOf(q.key)]}
              </strong>
              <p>{q.why}</p>
              {(a.guess || !correct(a)) && "Saved for review."}
            </div>
            {s.review
              ? next("Return to lesson", true, () => {
                  send({ type: "return" });
                  focus();
                })
              : next(s.index === 3 ? "Reflect" : "Next question")}
          </>
        ) : (
          next("Check answer", !!s.choice, () =>
            send({
              type: "attempt",
              mode: s.review ? "review" : "lesson",
              choice: s.choice,
              guess: s.guess,
              question: q.id,
              revision: pool.revision,
            }),
          )
        )}
        {!s.feedback && s.review && (
          <button onClick={() => send({ type: "return" })}>Leave review</button>
        )}
      </>
    );
  }
  function experiment() {
    return (
      <>
        <h2>Choose one experiment</h2>
        <div className="row">
          <button
            aria-pressed={s.activity === "phone"}
            onClick={() => edit({ activity: "phone" })}
          >
            <Smartphone />
            Phone only
          </button>
          <button
            aria-pressed={s.activity === "radio"}
            onClick={() => edit({ activity: "radio" })}
          >
            <RadioTower />
            Two radios
          </button>
        </div>
        {s.activity === "radio" && (
          <>
            <p>{radio}</p>
            <h3>What happened?</h3>
            {options(lesson.observations, s.observation, (i) =>
              edit({ observation: i }),
            )}
          </>
        )}
        {s.activity === "phone" && (
          <>
            <p>{phone}</p>
            <div className="meters" aria-hidden="true">
              {[2, 5, 2, 5].map((level, i) => (
                <div key={i} style={{ height: level * 14 }}>
                  {level}
                </div>
              ))}
            </div>
            <div className="row">
              {(["high", "low"] as const).map((k) => (
                <label key={k}>
                  Threshold {k === "high" ? 4 : 1}
                  <select
                    disabled={s.revealed}
                    value={s[k]}
                    onChange={(e) => edit({ [k]: e.target.value })}
                  >
                    <option value="">Choose count</option>
                    {[0, 1, 2, 3, 4].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            {s.revealed ? (
              <p className="note">
                {s.high === "2" && s.low === "4" ? "Exactly. " : ""}At 4, only
                the two 5s get through. At 1, all four words pass. Lowering the
                gate saved two words.
              </p>
            ) : (
              next("Reveal result", !!s.high && !!s.low, () =>
                edit({ revealed: true }),
              )
            )}
          </>
        )}
        {(s.activity === "radio" || (s.revealed && s.activity === "phone")) &&
          next("Start check")}
      </>
    );
  }
  function recap() {
    return (
      <>
        <p>
          {p.right} of {p.attempts.length} correct · {p.guesses} guessed ·{" "}
          {p.pending.length} to review
        </p>
        {p.attempts.map((a) => {
          const item = questions.find((x) => x.id === a.question)!;
          return (
            <details key={a.id}>
              <summary>
                {item.id} · {item.concept} · {correct(a) ? "Correct" : "Missed"}
                {a.guess ? " · Guessed" : ""}
              </summary>
              <p>{item.prompt}</p>
              <p>
                Your answer was {a.choice}.{" "}
                {item.options[letters.indexOf(a.choice)]}
              </p>
              <strong>
                {item.key}. {item.options[letters.indexOf(item.key)]}
              </strong>
              <p>{item.why}</p>
              {s.step === 4 && !s.review && (
                <button onClick={() => review(a.question)}>
                  Practice again
                </button>
              )}
            </details>
          );
        })}
        {s.step === 4 && !s.review && p.pending.length > 0 && (
          <button
            className="review"
            onClick={() => review(p.pending[0].question)}
          >
            Review {p.pending[0].question}
            <ArrowRight size={18} />
          </button>
        )}
      </>
    );
  }
  function today() {
    if (s.review || s.step === 3) return quiz();
    switch (s.step) {
      case 0:
        return (
          <>
            <small>
              <Lightbulb size={18} />
              Make a prediction
            </small>
            <h2>{predict}</h2>
            {options(lesson.predictions, s.prediction, (i) =>
              edit({ prediction: i }),
            )}
            {next("Continue")}
          </>
        );
      case 1:
        return (
          <>
            <small>
              {s.prediction === 1 ? "You got it" : "Your prediction"}
            </small>
            <h2>Try lowering the squelch.</h2>
            <p>{learn}</p>
            <div className="note">{check}</div>
            {next("Try it out")}
          </>
        );
      case 2:
        return experiment();
      default:
        return (
          <>
            <small>Lesson 01</small>
            <h2>{s.complete ? "Lesson complete" : "Bring it together"}</h2>
            {recap()}
            {s.complete ? (
              <>
                <p>{s.reflection}</p>
                <button onClick={() => open("Progress")}>View progress</button>
              </>
            ) : (
              <>
                {p.right < p.attempts.length && (
                  <label>
                    Pick a missed answer above. What would you change and why?
                    (Optional)
                    <textarea
                      value={s.correction}
                      maxLength={2000}
                      onChange={(e) => edit({ correction: e.target.value })}
                    />
                  </label>
                )}
                <label>
                  {finish} (Optional)
                  <textarea
                    value={s.reflection}
                    maxLength={2000}
                    onChange={(e) => edit({ reflection: e.target.value })}
                  />
                </label>
                {next("Complete lesson")}
              </>
            )}
          </>
        );
    }
  }
  function report() {
    return (
      <>
        <h2>Your progress</h2>
        <p>
          Guest · {s.goal} goal ·{" "}
          {s.complete ? "Complete" : lesson.steps[s.step]}
        </p>
        <p>
          Experiment ·{" "}
          {p.skill === "radio"
            ? lesson.observations[s.observation]
            : p.skill === "phone"
              ? "Phone simulation completed"
              : "Pending"}
        </p>
        <h3>Lesson answers</h3>
        {recap()}
        <h3>Latest confident answers</h3>
        {p.mastery.map((m) => (
          <p key={m.concept}>
            {m.concept} ·{" "}
            {m.total ? m.confident + " of " + m.total : "No scored items"}
          </p>
        ))}
        <hr />
        <h3>Guest backup</h3>
        <p>
          Saved in this browser only. Export before clearing site data. Backups
          include your written answers.
        </p>
        <div className="row">
          <button
            disabled={busy || !!saving}
            onClick={() => download().catch(() => notify("Export failed."))}
          >
            <Download />
            Export JSON
          </button>
          <label className="file">
            <Upload />
            Restore JSON
            <input
              type="file"
              accept=".json"
              disabled={busy || !!saving}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (
                  !file ||
                  !confirm(
                    "Replace this browser’s guest progress with this backup?",
                  )
                )
                  return;
                audio.current?.pause();
                lock(true);
                try {
                  const restored = await importFile(file, length.current);
                  length.current = restored.count;
                  set((state.current = restored.state));
                  notify("Progress restored.");
                } catch {
                  notify("Restore failed. Existing progress kept.");
                } finally {
                  lock(false);
                }
              }}
            />
          </label>
        </div>
      </>
    );
  }
  return (
    <>
      <header>
        <div className="bar">
          <strong className="brand">
            <i>
              <Radio size={25} />
            </i>
            Learning Ham Radio
          </strong>
          <nav aria-label="Main">
            {tabs.map(({ name, Icon }) => (
              <button
                key={name}
                aria-current={tab === name ? "page" : undefined}
                onClick={() => {
                  open(name);
                  window.scrollTo(0, 0);
                }}
              >
                <Icon size={19} />
                {name}
              </button>
            ))}
          </nav>
          <span className="guest">
            <UserRound size={17} />
            Guest
          </span>
        </div>
      </header>
      <main>
        {error && <p role="alert">{error}</p>}
        {notice && <p role="status">{notice}</p>}
        {loaded ? (
          <>
            <section className="hero">
              <small>
                US Technician <span>/</span> Lesson 01
              </small>
              <h1>{heading}</h1>
              <div className="meta">
                <Clock3 size={17} /> {lesson.minutes} min{" "}
                <button
                  aria-expanded={listen}
                  onClick={() => {
                    if (listen) audio.current?.pause();
                    toggle(!listen);
                  }}
                >
                  <Headphones size={18} />
                  Listen
                </button>
              </div>
            </section>
            {listen && (
              <section className="player">
                <p>
                  If driving, start before leaving. Wait until parked to
                  interact.
                </p>
                <audio
                  controls
                  ref={audio}
                  src="/lesson.mp3"
                  onLoadedMetadata={(e) => {
                    e.currentTarget.currentTime = s.seconds;
                  }}
                  onTimeUpdate={(e) => {
                    const seconds = e.currentTarget.currentTime;
                    if (Math.abs(seconds - s.seconds) >= 1) edit({ seconds });
                  }}
                  onPause={(e) => {
                    if (!busy) edit({ seconds: e.currentTarget.currentTime });
                  }}
                />
                <details>
                  <summary>Transcript</summary>
                  <h3>{heading}</h3>
                  {[predict, learn, phone, radio, check, finish].map((t) => (
                    <p key={t}>{t}</p>
                  ))}
                </details>
              </section>
            )}
            {tab === "Today" && (
              <ol>
                {lesson.steps.map((name, i) => (
                  <li
                    key={name}
                    aria-current={i === s.step ? "step" : undefined}
                    className={s.complete || i < s.step ? "done" : ""}
                  >
                    <b>
                      {s.complete || i < s.step ? <Check size={15} /> : i + 1}
                    </b>
                    {name}
                  </li>
                ))}
              </ol>
            )}
            <article
              ref={card}
              tabIndex={-1}
              key={tab + s.step + s.index + s.review}
            >
              {tab === "Today" ? (
                today()
              ) : tab === "Progress" ? (
                report()
              ) : (
                <>
                  <small>Technician course</small>
                  <h2>01 · {heading}</h2>
                  <p>{learn}</p>
                  <p>{check}</p>
                  <details>
                    <summary>Go deeper · Why leave a little noise?</summary>
                    <p>
                      A threshold set just above the background noise keeps a
                      quiet channel comfortable. An occasional burst of hiss can
                      be a fair trade for hearing a faint caller. Compare both
                      settings in the experiment.
                    </p>
                  </details>
                  {next(
                    s.complete ? "View completed lesson" : "Resume lesson",
                    true,
                    () => open("Today"),
                  )}
                </>
              )}
            </article>
            <footer>
              <CloudCheck size={16} />
              {error
                ? "Storage unavailable"
                : saving
                  ? "Saving…"
                  : "Saved on this device"}
              {cached ? " · Ready offline" : ""}
            </footer>
          </>
        ) : (
          !error && "Opening lesson…"
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
