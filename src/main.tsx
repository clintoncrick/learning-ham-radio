import {
  Navigation,
  lessonPath,
  useRoute,
  ShareLink,
  followLink,
} from "./routes";
import { Glossary, Definition, Terms, ChoiceTerms } from "./Glossary";
import { LessonIntro, LessonExplanation } from "./LessonReading";
import { Lab } from "./Lab";
import { About } from "./About";
import { RadioSelect, usePreferredRadio } from "./RadioSelect";
import { Local } from "./Local";
import { AccountPanel, useSync, useAccount, type Account } from "./Account";
import { Alternatives } from "./Alternatives";
import { examples } from "./content/examples";
import { Figure } from "./Figure";
import { Bank } from "./Bank";
import { PracticeTargets } from "./PracticeTargets";
import { Readiness } from "./Readiness";
import { Exam } from "./Exam";
import { version } from "../package.json";
import { useUpdates } from "./useUpdates";
import { createRoot } from "react-dom/client";
import { useLayoutEffect, useEffect, useRef, useState } from "react";
import {
  Radio,
  ClipboardCheck,
  AudioLines,
  BookOpen,
  BookA,
  ChartNoAxesColumn,
  Sun,
  Clock3,
  Headphones,
  ArrowRight,
  Check,
  CloudCheck,
  CloudOff,
  RefreshCw,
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
import { copy, Catalog, summary } from "./Catalog";
import { lessons, byId } from "./content/course";
import {
  event,
  reviewQueue,
  restore,
  apply,
  emptyCourse,
  current,
  progress,
  questions,
  weeklyProgress,
  letters,
  pool,
  ready,
  correct,
  type Draft,
} from "./domain/study";
import {
  guest,
  profileStorage,
  observeProgress,
  StaleProgress,
} from "./storage";

const tabs = [
  { name: "Today", Icon: Sun },
  { name: "Learn", Icon: BookOpen },
  { name: "Glossary", Icon: BookA },
  { name: "Lab", Icon: AudioLines },
  { name: "Local", Icon: RadioTower },
  { name: "Exam", Icon: ClipboardCheck },
  { name: "Progress", Icon: ChartNoAxesColumn },
];
const updatesEnabled = import.meta.env.PROD;
function App() {
  const account = useAccount();
  return account ? (
    <Study key={account.session?.learner ?? "guest"} account={account} />
  ) : (
    <main>Opening study profile…</main>
  );
}
function Study({ account }: { account: Account }) {
  const preference = usePreferredRadio(account.session?.learner);
  const [storage] = useState(() =>
    account.session ? profileStorage(account.session.learner) : guest,
  );
  const { read, write, importFile, download } = storage;
  useEffect(
    () => () => {
      if (storage !== guest) void storage.close();
    },
    [storage],
  );
  const [course, set] = useState(emptyCourse);
  const state = useRef(emptyCourse);
  const {
    route,
    open: navigate,
    term,
    closeDefinition,
    navigation,
  } = useRoute();
  const { tab, bank: bankMode, question } = route;
  const [attemptRoute, started] = useState<typeof route>();
  const [lessonAttempt, resumeCheck] = useState<typeof route>();
  function open(name: string) {
    navigate(name.toLowerCase());
  }
  const s =
      course.records[
        course.round.length ? course.active : (route.lesson ?? course.active)
      ],
    lesson = byId(s.id);
  const { heading, predict, learn, phone, radio, check, finish } = copy(
    lesson.number,
  );
  const following = lessons[lessons.indexOf(lesson) + 1];
  const totals = summary(course),
    queue = reviewQueue(course),
    inRound = course.round.length > 0;
  const first = lesson === lessons[0];
  const example = examples[lesson.id];
  const lessonFigures = lesson.diagrams.map((name) => (
    <Figure key={name} name={name} />
  ));
  const [loaded, load] = useState(false),
    [error, fail] = useState(""),
    [notice, notify] = useState("");
  const [listen, toggle] = useState(false);
  const updates = useUpdates(updatesEnabled);
  useEffect(() => {
    toggle(false);
  }, [s.id]);
  useEffect(() => {
    if (
      tab === "Exam" ||
      tab === "Lab" ||
      tab === "Local" ||
      tab === "Glossary"
    )
      toggle(false);
  }, [tab]);
  const [busy, lock] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const card = useRef<HTMLElement>(null);
  const [saving, save] = useState(0);
  const tail = useRef<string | null>(null);
  // Opening a stale account on another device must not fork its journal just
  // because the learner spent ten seconds finding the Sync button.
  const activeStudy = useRef(!account.session);
  const [refresh, requestRefresh] = useState(0);
  const sync = useSync(
    account,
    storage,
    loaded && !busy && !saving && !error,
    () => requestRefresh((n) => n + 1),
  );
  useEffect(() => {
    function today(e: MessageEvent) {
      if (e.data === "today" || e.data === "local") {
        open(e.data);
        window.scrollTo(0, 0);
      }
    }
    navigator.serviceWorker?.addEventListener("message", today);
    return () => navigator.serviceWorker?.removeEventListener("message", today);
  }, []);
  const refreshed = useRef(-1);
  useEffect(() => observeProgress(() => requestRefresh((n) => n + 1)), []);
  useEffect(() => {
    if (
      sync.opening ||
      busy ||
      saving ||
      error ||
      refresh === refreshed.current
    )
      return;
    let cancelled = false;
    const expected = tail.current;
    read()
      .then((events) => {
        if (cancelled || expected !== tail.current) return;
        refreshed.current = refresh;
        const latest = events.at(-1)?.id ?? null;
        if (loaded && latest === expected) return;
        const restored = restore({ version: 1, events });
        if (!loaded && account.session && !events.length && !location.hash)
          navigate("progress", true);
        if (loaded && restored.active !== state.current.active) toggle(false);
        tail.current = latest;
        set((state.current = restored));
        load(true);
      })
      .catch(() =>
        fail(
          "Cannot open guest progress. Check browser storage access and reload.",
        ),
      );
    return () => {
      cancelled = true;
    };
  }, [refresh, busy, saving, error, loaded, sync.opening]);
  type Action = Parameters<typeof event>[0];
  function send(action: Action, id = s.id, before?: Action) {
    if (busy || error) return;
    const switchLesson = id !== state.current.active && action.type !== "open";
    if (switchLesson && (id !== route.lesson || state.current.round.length))
      return;
    activeStudy.current = true;
    if (
      action.type !== "edit" ||
      !("elapsed" in action.patch || "seconds" in action.patch)
    )
      notify("");
    const e = event(action, id);
    const batch = [
      ...(switchLesson ? [event({ type: "open" }, id)] : []),
      ...(before ? [event(before, id)] : []),
      e,
    ];
    set((state.current = batch.reduce(apply, state.current)));
    save((n) => n + 1);
    const expected = tail.current;
    tail.current = e.id;
    write(batch, expected)
      .then(sync.changed)
      .catch((err) => {
        if (err instanceof StaleProgress) {
          notify(
            "Another tab saved first. Your last change was not saved. Check the latest step and try again.",
          );
          requestRefresh((n) => n + 1);
        } else
          fail(
            "Could not save changes. Check available browser storage. Reload to see saved progress.",
          );
      })
      .finally(() => save((n) => n - 1));
  }
  function roundAction(type: "round-start" | "round-stop" | "round-next") {
    audio.current?.pause();
    toggle(false);
    send(type === "round-start" ? { type, ids: queue } : { type });
    open("Today");
    focus();
  }
  function choose(id: string) {
    audio.current?.pause();
    toggle(false);
    send({ type: "open" }, id);
    navigate("lesson/" + Number(byId(id).number));
    window.scrollTo(0, 0);
  }
  const q = current(s),
    p = progress(s);
  const liveCheck = s.step === 3 && !s.review;
  const mode = route.experiment ?? s.activity;
  const previewExperiment =
    !!route.experiment && !inRound && !s.review && s.step !== 2;
  const linkedPractice = !!(
    route.lesson &&
    question &&
    !inRound &&
    (!liveCheck || question !== q.id || (s.feedback && lessonAttempt !== route))
  );
  // A plain lesson link resumes the learner's own position. Explicit question
  // links from history or another learner must not advance that position.
  useLayoutEffect(() => {
    if (
      tab === "Lab" &&
      location.hash.split("?")[0].toLowerCase() === "#/lab"
    ) {
      navigate("lab/signals", true, true);
      return;
    }
    if (
      loaded &&
      tab === "Today" &&
      s.step === 2 &&
      s.activity &&
      !route.experiment &&
      !question &&
      !route.invalid &&
      !inRound
    )
      navigate(
        lessonPath(lesson.number) + "?experiment=" + s.activity,
        true,
        true,
      );
    if (
      loaded &&
      tab === "Today" &&
      liveCheck &&
      !route.invalid &&
      !question &&
      !previewExperiment
    )
      resumeCheck(navigate(lessonPath(lesson.number, q.id), true, true));
  }, [
    loaded,
    route,
    liveCheck,
    q.id,
    lesson.number,
    previewExperiment,
    s.step,
    s.activity,
    inRound,
  ]);
  useEffect(() => {
    if (
      !loaded ||
      tab !== "Today" ||
      linkedPractice ||
      previewExperiment ||
      s.complete ||
      s.review ||
      busy ||
      error
    )
      return;
    const timer = setInterval(() => {
      if (
        s.id === state.current.active &&
        activeStudy.current &&
        document.visibilityState === "visible"
      )
        edit({ elapsed: state.current.records[s.id].elapsed + 10 });
    }, 10000);
    return () => clearInterval(timer);
  }, [
    loaded,
    tab,
    linkedPractice,
    previewExperiment,
    s.id,
    s.complete,
    s.review,
    busy,
    error,
  ]);
  function edit(patch: Partial<Draft>) {
    send({ type: "edit", patch });
  }
  const pendingFocus = useRef(false);
  function focus() {
    pendingFocus.current = true;
  }
  useLayoutEffect(() => {
    if (!loaded || tab !== "Progress" || !route.section) return;
    const target = document.getElementById("progress-" + route.section);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "start" });
  }, [loaded, route, tab]);
  useLayoutEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    card.current?.focus({ preventScroll: true });
    card.current?.scrollIntoView({ block: "start" });
  });
  function advance() {
    send(
      { type: "next" },
      s.id,
      s.step === 2 && mode !== s.activity
        ? { type: "edit", patch: { activity: mode } }
        : undefined,
    );
    if (s.step === 2 && !busy && !error)
      resumeCheck(navigate(lessonPath(lesson.number, lesson.checks[0].id)));
    if (liveCheck && !busy && !error)
      resumeCheck(
        navigate(lessonPath(lesson.number, lesson.checks[s.index + 1]?.id)),
      );
    focus();
  }
  function review(question: string) {
    send({ type: "review", question });
    open("Today");
    focus();
  }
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
  function next(
    label: string,
    enabled = ready(s),
    click = advance,
    leaveReview?: () => void,
  ) {
    return (
      <div className="actions">
        <button className="primary" disabled={!enabled} onClick={click}>
          {label}
          <ArrowRight size={19} />
        </button>
        {leaveReview && <button onClick={leaveReview}>Leave review</button>}
      </div>
    );
  }
  function quiz() {
    const a = s.attempts.at(-1);
    const fresh = liveCheck && !!question && lessonAttempt !== route;
    const choice = fresh ? "" : s.choice;
    const guess = fresh ? false : s.guess;
    function answer(patch: Partial<Draft>) {
      edit({ choice, guess, ...patch });
      resumeCheck(route);
    }
    return (
      <>
        <small>
          {inRound
            ? "Review · " + course.round.length + " left"
            : s.review
              ? "Review"
              : "Question " +
                (s.index + 1) +
                " of " +
                lesson.checks.length}{" "}
          · {q.id}{" "}
          <ShareLink
            kind="question"
            id={q.id}
            lesson={liveCheck ? lesson.number : undefined}
          />
        </small>
        <h2>
          <Terms>{q.prompt}</Terms>
        </h2>
        <Figure name={q.figure} />
        {options(
          q.options,
          choice ? letters.indexOf(choice) : -1,
          (i) => answer({ choice: letters[i] }),
          s.feedback,
        )}
        <ChoiceTerms options={q.options} />
        <label className="guess">
          <input
            type="checkbox"
            disabled={s.feedback}
            checked={guess}
            onChange={(e) => answer({ guess: e.target.checked })}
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
              <p>
                <Terms>{q.why}</Terms>
              </p>
              <Alternatives question={q} choice={a.choice} />
              {(a.guess || !correct(a)) && "Saved for review."}
            </div>
            {inRound
              ? next(
                  course.round.length > 1 ? "Next review" : "End review",
                  true,
                  () => roundAction("round-next"),
                )
              : s.review
                ? next("Return to lesson", true, () => {
                    send({ type: "return" });
                    focus();
                  })
                : next(
                    s.index === lesson.checks.length - 1
                      ? "Reflect"
                      : "Next question",
                  )}
          </>
        ) : (
          next(
            "Check answer",
            !!choice,
            () =>
              send({
                type: "attempt",
                mode: s.review ? "review" : "lesson",
                choice,
                guess,
                question: q.id,
                revision: pool.revision,
              }),
            s.review
              ? () =>
                  inRound ? roundAction("round-stop") : send({ type: "return" })
              : undefined,
          )
        )}
      </>
    );
  }
  function experiment() {
    const experimentLink = (value: "phone" | "radio") => {
      const path = lessonPath(lesson.number) + "?experiment=" + value;
      return {
        href: "#/" + path,
        "aria-current": mode === value ? ("page" as const) : undefined,
        onClick: (e: React.MouseEvent<HTMLAnchorElement>) =>
          followLink(e, () => {
            if (!previewExperiment && value !== s.activity)
              edit({ activity: value });
            navigate(path, !route.experiment);
          }),
      };
    };
    return (
      <>
        <h2>Choose one experiment</h2>
        {lessonFigures}
        <div className="row experiment-tabs">
          <a {...experimentLink("phone")}>
            <Smartphone />
            Phone only
          </a>
          <a {...experimentLink("radio")}>
            <RadioTower />
            {first
              ? "Two radios"
              : lesson.paper
                ? "Radio or paper"
                : "With a radio"}
          </a>
        </div>
        {previewExperiment && (
          <>
            <p>
              <Terms>{mode === "radio" ? radio : phone}</Terms>
            </p>
            <p>Experiment preview · Your lesson position is saved.</p>
            <button onClick={() => navigate(lessonPath(lesson.number))}>
              Resume lesson
            </button>
          </>
        )}
        {!previewExperiment && mode === "radio" && (
          <>
            <p>
              <Terms>{radio}</Terms>
            </p>
            <h3>{first ? "What happened?" : "What did you notice?"}</h3>
            {options(lesson.observations, s.observation, (i) =>
              edit({ observation: i }),
            )}
          </>
        )}
        {!previewExperiment && mode === "phone" && !first && (
          <>
            <p>
              <Terms>{phone}</Terms>
            </p>
            {options(
              lesson.choices,
              s.high === "" ? -1 : Number(s.high),
              (i) => edit({ high: String(i) }),
              s.revealed,
            )}
            {s.revealed ? (
              <div className="note" role="status">
                <strong>
                  {Number(s.high) === lesson.solution
                    ? "Exactly."
                    : "Compare your prediction."}
                </strong>{" "}
                <Terms>{check}</Terms>
              </div>
            ) : (
              next("Reveal result", s.high !== "", () =>
                edit({ revealed: true }),
              )
            )}
          </>
        )}
        {!previewExperiment && first && mode === "phone" && (
          <>
            <p>
              <Terms>{phone}</Terms>
            </p>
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
        {!previewExperiment &&
          (mode === "radio" || (s.revealed && mode === "phone")) &&
          next("Start check", ready({ ...s, activity: mode }))}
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
              <p>
                <Terms>{item.prompt}</Terms>
              </p>
              <Figure name={item.figure} />
              <p>
                Your answer was {a.choice}.{" "}
                {item.options[letters.indexOf(a.choice)]}
              </p>
              <strong>
                {item.key}. {item.options[letters.indexOf(item.key)]}
              </strong>
              <p>
                <Terms>{item.why}</Terms>
              </p>
              <Alternatives question={item} choice={a.choice} />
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
    if (previewExperiment) return experiment();
    if (s.review || s.step === 3) return quiz();
    switch (s.step) {
      case 0:
        return (
          <>
            <LessonIntro number={lesson.number} />
            <small>
              <Lightbulb size={18} />
              Make a prediction
            </small>
            <h2>
              <Terms>{predict}</Terms>
            </h2>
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
              {s.prediction === lesson.answer
                ? "You got it"
                : "Your prediction"}
            </small>
            <h2>
              <Terms>{lesson.takeaway}</Terms>
            </h2>
            <LessonExplanation id={lesson.id} transcript={learn} />
            {lessonFigures}
            {first && (
              <>
                <div className="note">
                  <Terms>{check}</Terms>
                </div>
                <details>
                  <summary>Go deeper · Why leave a little noise?</summary>
                  <p>
                    A slightly lower threshold may let through a burst of hiss,
                    but it can also save a faint voice. Compare both settings in
                    the experiment.
                  </p>
                </details>
              </>
            )}
            <details>
              <summary>Try another example</summary>
              <p>
                <Terms>{example.prompt}</Terms>
              </p>
              <details>
                <summary>Show reasoning</summary>
                <p>
                  <Terms>{example.solution}</Terms>
                </p>
              </details>
            </details>
            {next("Try it out")}
          </>
        );
      case 2:
        return experiment();
      default:
        return (
          <>
            <small>Lesson {lesson.number}</small>
            <h2>{s.complete ? "Lesson complete" : "Bring it together"}</h2>
            {recap()}
            {s.complete ? (
              <>
                {s.reflection && <p>{s.reflection}</p>}
                {s.correction && <p>{s.correction}</p>}
                {following
                  ? next("Next lesson · " + following.number, true, () =>
                      choose(following.id),
                    )
                  : next("See course", true, () => open("Learn"))}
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
    const sections = [
      ["review", "Review & practice"],
      ["lesson", "Current lesson"],
      ["account", account.enabled ? "Account settings" : "Preferences"],
      ["backup", "Backup"],
      ["about", "About & licenses"],
    ];
    return (
      <div className="progress-report">
        <h1>Your progress</h1>
        <div className="progress-links">
          {sections.map(([id, label]) => {
            const path = "progress?section=" + id;
            return (
              <a
                key={id}
                href={"#/" + path}
                onClick={(e) => followLink(e, () => navigate(path))}
              >
                {label}
              </a>
            );
          })}
        </div>
        <div className="totals">
          {[
            [totals.done + "/" + lessons.length, "Lessons"],
            [totals.count, "Questions tried"],
            [totals.minutes, "Minutes studied"],
            [totals.pending.length, "To review"],
          ].map(([value, label]) => (
            <div key={label}>
              <b>{value}</b>
              {label}
            </div>
          ))}
        </div>

        <details>
          <summary>Progress by week</summary>
          <p>
            Lesson checks only. A repeat answer can clear a miss or guess
            without increasing coverage.
          </p>
          {weeklyProgress(course).map((week, index) => (
            <div key={week.title}>
              <strong>
                Week {index + 1} · {week.title}
              </strong>
              <progress
                aria-label={`Week ${index + 1} sessions complete`}
                value={week.complete}
                max={week.sessions}
              />
              <p>
                {week.complete}/{week.sessions} complete · {week.seen}/
                {week.total} questions tried · {week.pending} to review ·{" "}
                {week.minutes} min
              </p>
            </div>
          ))}
        </details>

        <section id="progress-review" tabIndex={-1} className="report-group">
          <h2>Review & practice</h2>
          {!inRound && queue.length > 0 && (
            <button
              className="primary"
              onClick={() => roundAction("round-start")}
            >
              Quick review · {queue.length}
            </button>
          )}
          {!inRound && totals.pending.length > 0 && (
            <p>
              Up to five misses and guesses from finished checks. Return to your
              lesson when you are done.
            </p>
          )}

          {inRound && (
            <p>
              <a href="#/today">Resume your review</a> on Today.
            </p>
          )}
          {course.exams.active && (
            <p>
              <a href="#/exam">Resume your practice exam</a> to see your
              results.
            </p>
          )}
          <PracticeTargets
            review={(id) => {
              navigate("review/" + id);
              focus();
            }}
            course={course}
            open={(id) => {
              navigate("question/" + id);
              focus();
            }}
          />

          <Readiness
            exams={course.exams}
            practice={
              inRound
                ? undefined
                : (id) => {
                    navigate("question/" + id);
                    focus();
                  }
            }
          />
        </section>
        <section id="progress-lesson" tabIndex={-1} className="report-group">
          <small>Current lesson</small>
          <h2>
            {lesson.number} · {heading}
          </h2>
          <p>
            {account.session ? "Account" : "Guest"} · {s.goal} goal ·{" "}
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
        </section>
        <section id="progress-account" tabIndex={-1} className="report-group">
          <h2>
            {account.enabled ? "Account & settings" : "Preferences & backup"}
          </h2>
          {account.enabled && (
            <AccountPanel
              sync={sync}
              account={account}
              storage={storage}
              disabled={busy || !!saving}
              refresh={() => requestRefresh((n) => n + 1)}
            />
          )}

          <section>
            <h3>Repeater lab</h3>
            <RadioSelect
              label="Preferred radio"
              value={preference.id}
              onChange={preference.save}
            />
            <p role="status">
              {preference.temporary
                ? "Couldn't save your choice. It applies until you reload."
                : "Saved for this profile on this device. You can try another radio in the lab without changing your preference."}
            </p>
          </section>
          <section id="progress-backup" tabIndex={-1}>
            <h3>{account.session ? "Device backup" : "Guest backup"}</h3>
            <p>
              Export before clearing site data. Backups include your written
              answers.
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
                        "Replace this profile’s local progress with this backup?",
                      )
                    )
                      return;
                    audio.current?.pause();
                    toggle(false);
                    lock(true);
                    try {
                      const restored = await importFile(file, tail.current);
                      sync.changed();
                      tail.current = restored.tail;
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
          </section>
        </section>
        <About />
      </div>
    );
  }
  return (
    <Navigation.Provider value={navigation}>
      {term && <Definition id={term} close={closeDefinition} />}
      <header>
        <div className="bar">
          <a
            href="#/today"
            className="brand"
            aria-label="Learning Ham Radio home"
            onClick={(e) =>
              followLink(e, () => {
                open("Today");
                window.scrollTo(0, 0);
              })
            }
          >
            <i>
              <Radio size={25} />
            </i>
            Learning Ham Radio
          </a>
          <nav aria-label="Main">
            {tabs.map(({ name, Icon }) => (
              <a
                href={"#/" + name.toLowerCase()}
                key={name}
                aria-current={tab === name ? "page" : undefined}
                onClick={(e) =>
                  followLink(e, () => {
                    if (
                      name === "Exam" ||
                      name === "Lab" ||
                      name === "Local" ||
                      name === "Progress" ||
                      name === "Glossary"
                    ) {
                      audio.current?.pause();
                      toggle(false);
                    }
                    open(name);
                    window.scrollTo(0, 0);
                  })
                }
              >
                <Icon size={19} />
                {name}
              </a>
            ))}
          </nav>
          <a
            href={account.enabled ? "#/progress?section=account" : "#/progress"}
            className="guest"
            onClick={(e) =>
              followLink(e, () => {
                audio.current?.pause();
                toggle(false);
                if (account.enabled) navigate("progress?section=account");
                else {
                  open("Progress");
                  focus();
                }
              })
            }
          >
            <UserRound size={17} />
            {account.session ? "Account" : "Guest"}
          </a>
        </div>
      </header>
      <main>
        {(updates.ready || updates.available || updates.reconnect) && (
          <div className="note row" role="status">
            {updates.available || (updates.ready && "An update is ready.")}{" "}
            {updates.ready ? (
              <button
                disabled={
                  !loaded || !!saving || busy || !!error || sync.running
                }
                onClick={updates.activate}
              >
                Update now
              </button>
            ) : (
              updates.status
            )}
            {!updates.ready && updates.reconnect && (
              <a href="/api/reconnect">Reconnect to check for updates</a>
            )}
          </div>
        )}
        {route.invalid && (
          <p className="note" role="status">
            That link is unavailable. Showing{" "}
            {tab === "Lab" ? "Signals" : "Today"}.
          </p>
        )}
        {route.lesson && inRound && (
          <p className="note">
            Finish or leave your current review to open another lesson.
          </p>
        )}
        {error && <p role="alert">{error}</p>}
        {notice && <p role="status">{notice}</p>}
        {loaded ? (
          <>
            {(tab === "Today" || tab === "Learn") && (
              <section className="hero">
                <small>
                  US Technician <span>/</span> Lesson {lesson.number}
                  {tab === "Today" && !inRound && (
                    <ShareLink
                      kind="lesson"
                      id={String(Number(lesson.number))}
                    />
                  )}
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
            )}
            {listen && (tab === "Today" || tab === "Learn") && (
              <section className="player">
                <p>
                  If driving, start before leaving. Wait until parked to
                  interact.
                </p>
                <audio
                  controls
                  ref={audio}
                  key={s.id}
                  src={
                    first ? "/lesson.mp3" : "/lesson-" + lesson.number + ".mp3"
                  }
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
                    <p key={t}>
                      <Terms>{t}</Terms>
                    </p>
                  ))}
                </details>
              </section>
            )}
            {tab === "Today" && (
              <ol className="lesson-steps">
                {lesson.steps.map((name, i) => {
                  const done =
                    !linkedPractice &&
                    !previewExperiment &&
                    (s.complete || i < s.step);
                  return (
                    <li
                      key={name}
                      aria-current={
                        i ===
                        (linkedPractice ? 3 : previewExperiment ? 2 : s.step)
                          ? "step"
                          : undefined
                      }
                      className={done ? "done" : ""}
                    >
                      <b>{done ? <Check size={15} /> : i + 1}</b>
                      {name}
                    </li>
                  );
                })}
              </ol>
            )}
            <article
              ref={card}
              tabIndex={-1}
              key={
                tab === "Progress"
                  ? tab
                  : tab + s.id + s.step + s.index + s.review
              }
            >
              {tab === "Today" &&
                !s.review &&
                (s.step > 0 || linkedPractice) && (
                  <LessonIntro number={lesson.number} recap />
                )}
              {tab === "Glossary" ? (
                <Glossary
                  search={route.search ?? ""}
                  onSearch={(value) =>
                    navigate(
                      "glossary" +
                        (value ? "?" + new URLSearchParams({ q: value }) : ""),
                      true,
                    )
                  }
                />
              ) : tab === "Local" ? (
                <Local account={account} />
              ) : tab === "Lab" ? (
                <Lab topic={route.topic} preferredRadio={preference.id} />
              ) : tab === "Exam" ? (
                <Exam
                  exams={course.exams}
                  dispatch={(action) => send({ type: "exam", action })}
                  focus={focus}
                />
              ) : tab === "Today" && !linkedPractice ? (
                today()
              ) : tab === "Progress" ? (
                report()
              ) : inRound ? (
                <>
                  <h2>Review in progress</h2>
                  <button onClick={() => open("Today")}>
                    Resume review
                  </button>{" "}
                  <button onClick={() => roundAction("round-stop")}>
                    Leave review
                  </button>
                </>
              ) : (bankMode || linkedPractice) && !course.exams.active ? (
                <Bank
                  lesson={linkedPractice ? lesson : undefined}
                  spaced={route.spaced}
                  course={course}
                  question={question}
                  fresh={
                    attemptRoute !== route ||
                    course.drills.draft?.question !== question
                  }
                  drills={course.drills}
                  dispatch={(action) => {
                    if (action.op === "open") {
                      navigate(
                        (route.spaced ? "review/" : "question/") +
                          action.question,
                      );
                      focus();
                      return;
                    }
                    if (action.op === "close") {
                      navigate(
                        linkedPractice
                          ? lessonPath(lesson.number)
                          : route.spaced
                            ? "progress"
                            : "bank",
                      );
                      focus();
                      return;
                    }
                    if (!question) return;
                    const fresh =
                      attemptRoute !== route ||
                      course.drills.draft?.question !== question;
                    send(
                      { type: "drill", action },
                      course.active,
                      fresh
                        ? { type: "drill", action: { op: "open", question } }
                        : undefined,
                    );
                    started(route);
                  }}
                  back={() => open("Learn")}
                />
              ) : (
                <>
                  {course.exams.active ? (
                    <p>Finish your exam to reopen question bank practice.</p>
                  ) : (
                    <button
                      className="bank-link"
                      onClick={() => {
                        navigate("bank");
                        focus();
                      }}
                    >
                      Practice question bank
                      <ArrowRight size={18} />
                    </button>
                  )}
                  <Catalog course={course} choose={choose} />
                </>
              )}
            </article>
            <footer>
              <span className="save-status">
                {error
                  ? "Storage unavailable"
                  : saving
                    ? "Saving…"
                    : "Saved on this device"}
              </span>
              {updates.cached && <span>Ready offline</span>}
              {(account.offline || sync.auto) && (
                <button
                  className="sync-status"
                  data-state={sync.status}
                  aria-label={`Account sync: ${sync.status}. View account`}
                  onClick={() => {
                    open("Progress");
                    focus();
                  }}
                >
                  {sync.status === "Synced" ? (
                    <CloudCheck size={16} />
                  ) : sync.status === "Paused" ? (
                    <CloudOff size={16} />
                  ) : sync.status === "Syncing" ? (
                    <RefreshCw size={16} />
                  ) : (
                    <Clock3 size={16} />
                  )}
                  <span role="status">{sync.status}</span>
                </button>
              )}
              <span>v{version}</span>
              {updatesEnabled && !updates.ready && (
                <button disabled={updates.checking} onClick={updates.check}>
                  Check for updates
                </button>
              )}
              {updates.ready ? (
                <button
                  disabled={
                    !loaded || !!saving || busy || !!error || sync.running
                  }
                  onClick={updates.activate}
                >
                  {updates.available || "Update ready."} Reload app
                </button>
              ) : (
                <span role="status">
                  {updates.available} {updates.status}{" "}
                  {updates.reconnect && <a href="/api/reconnect">Reconnect</a>}
                </span>
              )}
            </footer>
          </>
        ) : (
          !error &&
          (sync.opening ? "Checking for saved progress…" : "Opening lesson…")
        )}
      </main>
    </Navigation.Provider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
