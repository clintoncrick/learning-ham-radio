import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { lessons, course, weekTitles } from "../src/content/course";
import {
  selectPool,
  pool,
  questions,
  letters,
  restore,
  event,
  initial,
  progress,
} from "../src/domain/study";
import worker from "../worker/index";
import { introductions } from "../src/content/introductions";
import { glossary } from "../src/content/glossary";
import { examples as listings } from "../src/content/repeaters";
import { radioProfiles } from "../src/domain/radios";
test("all radio exercises are playable and use the listed frequencies and tones", () => {
  assert.equal(
    new Set(radioProfiles.map((p) => p.id)).size,
    radioProfiles.length,
  );
  for (const profile of radioProfiles) {
    assert.match(profile.id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.notEqual(profile.id, "generic");
    const keys = profile.keypad.flat();
    assert.equal(new Set(keys).size, keys.length);
    for (const key of Object.keys(profile.keyNames ?? {}))
      assert.ok(keys.includes(key));
    for (const listing of listings) {
      const steps = profile.steps(listing);
      assert.ok(steps.length);
      for (const step of steps) {
        assert.ok(
          step.keys.length && step.keys.every((key) => keys.includes(key)),
          step.title,
        );
      }
    }
  }
  const baofeng = radioProfiles.find((p) => p.id === "uv-5r8w")!;
  assert.deepEqual(
    listings.map((l) =>
      baofeng
        .steps(l)
        .map((s) => s.keys.join(""))
        .filter((_, i) => [2, 4, 6, 8].includes(i)),
    ),
    [
      ["146940", "▼MENUEXIT", "00600MENUEXIT", "1000MENUEXIT"],
      ["147120", "▲MENUEXIT", "00600MENUEXIT", "0885MENUEXIT"],
      ["444500", "▲MENUEXIT", "05000MENUEXIT", "1230MENUEXIT"],
    ],
  );
});
test("each lesson has an intro and glossary terms have unique links", () => {
  assert.deepEqual(
    Object.keys(introductions).sort(),
    lessons.map((l) => l.number),
  );
  for (const intro of Object.values(introductions)) assert.ok(intro.trim());
  const names = new Set<string>();
  for (const [id, item] of Object.entries(glossary)) {
    assert.match(id, /^[a-z0-9-]+$/);
    assert.ok(item.definition.trim());
    for (const name of [item.name, ...(item.aliases ?? [])]) {
      assert.ok(!names.has(name.toLowerCase()), name);
      names.add(name.toLowerCase());
    }
  }
});
test("reconnection always returns to Progress without caching the redirect", async () => {
  const res = await worker.fetch(
    new Request("https://example.org/api/reconnect?next=https://example.net"),
  );
  assert.equal(res.status, 302);
  assert.equal(res.headers.get("Location"), "/#/progress");
  assert.equal(res.headers.get("Cache-Control"), "no-store");
});
import { examples } from "../src/content/examples";
import { alternatives } from "../src/content/alternatives";
import { practicePlan } from "../src/domain/practicePlan";
import { readiness } from "../src/domain/readiness";
import { sample, bank } from "../src/domain/exam";
import { weeklyProgress, emptyCourse } from "../src/domain/study";
test("spaced reviews advance only when due, cap at 30 days and reset on uncertainty", () => {
  const start = Date.parse("2027-01-01T12:00Z"),
    day = 86400000;
  const history: typeof emptyCourse.drills.history = [];
  const plan = (now: number) =>
    practicePlan(
      { ...emptyCourse, drills: { ...emptyCourse.drills, history } },
      now,
    );
  const add = (at: number, guess = false, choice = "A", question = "T4B02") =>
    history.unshift({
      question,
      at: new Date(at).toISOString(),
      choice,
      guess,
      id: String(history.length),
      revision: pool.revision,
    });
  let t = start;
  for (const days of [1, 3, 7, 14, 30, 30]) {
    add(t);
    add(t + 1000);
    t += days * day;
    assert.equal(plan(t - 1).due.length, 0);
    assert.equal(plan(t - 1).nextDue, t);
    assert.equal(plan(t).due.length, 1);
  }
  add(t, true);
  assert.equal(plan(t).nextDue, t + 600000);
  add(t + 600000);
  assert.equal(plan(t + 600000).nextDue, t + 600000 + day);
  add(t + 2 * day, false, "B", "T4B03");
  assert.deepEqual(
    plan(t + 2 * day + 600000).due.map((r) => r.id),
    ["T4B03", "T4B02"],
  );
});
test("readiness uses the latest five submitted papers and keeps the personal streak distinct from passes", () => {
  const ids = sample([], () => 0);
  const history = [35, 32, 30, 26, 25, 0].map((points, i) => ({
    ids,
    id: String(i),
    date: "2027-01-01",
    revision: pool.revision,
    index: 34,
    submitted: new Date(Date.UTC(2027, 0, 10 - i)).toISOString(),
    answers: Object.fromEntries(
      ids.map((id, j) => [
        id,
        j < points ? bank.get(id)!.key : bank.get(id)!.key === "A" ? "B" : "A",
      ]),
    ),
    flags: i === 0 ? [ids[0]] : [],
  }));
  const exams = { active: null, history };
  const result = readiness(exams);
  assert.equal(result.streak, 3);
  assert.equal(result.passes, 4);
  assert.equal(result.average, 29.6);
  assert.equal(
    result.areas.reduce((n, a) => n + a.total, 0),
    175,
  );
  assert.equal(result.areas.find((a) => a.flags)?.retry, ids[0]);
  assert.ok(result.areas[0].miss);
  const active = { active: history[0], history: [] };
  assert.equal(readiness(active).average, null);
  assert.equal(practicePlan({ ...emptyCourse, exams: active }).tried, 0);
  const now = Date.parse(history[0].submitted);
  assert.deepEqual(
    practicePlan({ ...emptyCourse, exams }, now + 600000).due.map((r) => r.id),
    [ids[0]],
  );
});
test("worked examples and distractors match the curriculum and official keys", () => {
  assert.deepEqual(Object.keys(examples).sort(), [...course.lessons].sort());
  for (const example of Object.values(examples)) {
    assert.ok(example.prompt.trim());
    assert.ok(example.solution.trim());
    assert.notEqual(example.solution, example.prompt);
  }
  assert.deepEqual(
    Object.keys(alternatives).sort(),
    questions.map((q) => q.id).sort(),
  );
  for (const [id, notes] of Object.entries(alternatives)) {
    const q = questions.find((item) => item.id === id)!;
    assert.deepEqual(
      Object.keys(notes!).sort(),
      [...letters].filter((l) => l !== q.key),
    );
    assert.equal(new Set(Object.values(notes!)).size, 3);
    for (const text of Object.values(notes!)) {
      assert.ok(text.trim().length >= 15, id);
      assert.doesNotMatch(text, /TODO|undefined|placeholder/i, id);
    }
  }
});
test("weekly progress counts a repeated question once and tracks latest confidence", () => {
  const weeks = weeklyProgress(emptyCourse);
  assert.equal(
    weeks.reduce((n, w) => n + w.total, 0),
    409,
  );
  assert.ok(weeks.every((w) => w.seen === 0 && w.complete === 0));
  const attempt = {
    type: "attempt" as const,
    enrollment: "guest:us-tech",
    lesson: initial.id,
    id: "first",
    question: "T4B02",
    revision: pool.revision,
    choice: "A",
    guess: true,
    mode: "lesson" as const,
    at: "2027-01-01",
  };
  const retry = {
    ...attempt,
    id: "second",
    guess: false,
    mode: "review" as const,
  };
  const state = {
    ...emptyCourse,
    records: {
      ...emptyCourse.records,
      [initial.id]: { ...initial, attempts: [attempt, retry] },
    },
  };
  const [week] = weeklyProgress(state);
  assert.equal(practicePlan(state).confident, 1);
  assert.equal(practicePlan(state).targets.length, 0);
  assert.equal(week.seen, 1);
  assert.equal(week.pending, 0);
  assert.equal(week.complete, 0);
});
test("topic practice combines scored evidence without changing course or exam results", () => {
  const paper = {
    id: "one",
    date: "2027-01-01",
    revision: pool.revision,
    index: 0,
    ids: ["T4B02", "T4B03", "T4B04"],
    answers: { T4B02: "A", T4B03: "A", T4B04: "B" },
    flags: ["T4B02", "T4B03"],
    submitted: "2027-01-02",
  };
  assert.equal(
    practicePlan({
      ...emptyCourse,
      exams: { active: { ...paper, submitted: "" }, history: [] },
    }).tried,
    0,
  );
  const course = { ...emptyCourse, exams: { active: null, history: [paper] } };
  const plan = practicePlan(course);
  assert.equal(plan.tried, 3);
  assert.equal(plan.targets.length, 2);
  assert.equal(plan.targets[0].pending, 2);
  assert.equal(plan.targets[0].next.id, "T4B04");
  assert.equal(plan.targets[1].next.reason, "Flagged");
  assert.equal(plan.related("T4B02"), "T7A11");
  const drill = {
    question: "T4B04",
    choice: "D",
    revision: pool.revision,
    id: "practice",
    guess: false,
    at: "2027-01-03",
  };
  const after = (answer: typeof drill) =>
    practicePlan({
      ...course,
      drills: { ...course.drills, history: [answer] },
    });
  assert.equal(
    after({ ...drill, at: "2027-01-01" }).targets[0].next.source,
    "Exam",
  );
  assert.equal(after({ ...drill, guess: true }).confident, 0);
  assert.equal(after(drill).tried, 3);
  assert.equal(after(drill).confident, 1);
  assert.equal(after(drill).targets[0].next.id, "T4B02");
  assert.equal(paper.answers.T4B04, "B");
  assert.equal(weeklyProgress(course)[0].seen, 0);
});
test("corrected public release and figure coverage", () => {
  const data = readFileSync("src/content/e2-2026.json", "utf8").replaceAll(
    "\r\n",
    "\n",
  );
  assert.equal(
    createHash("sha256").update(data).digest("hex"),
    "903b3cf6edbc11f0928eaf6133ab1e3c3b58ad1e6d03ddf8b083f4d895711223",
  );
  assert.equal(pool.items.length, 409);
  assert.equal(new Set(pool.items.map((q) => q.id)).size, 409);
  assert.deepEqual(
    [...new Set(pool.items.map((q) => q.group))].sort(),
    pool.groups,
  );
  assert.equal(pool.groups.length, 35);
  for (const q of pool.items) {
    assert.match(q.id, /^T\d[A-Z]\d{2}$/);
    assert.equal(q.group, q.id.slice(0, 3));
    assert.equal(q.options.length, 4);
    assert.ok(q.options.every((o) => o.trim()));
    assert.equal(q.key.length, 1);
    assert.ok(letters.includes(q.key));
    assert.equal(q.figure, q.prompt.match(/figure (T-\d)/i)?.[1] ?? null);
  }
  assert.deepEqual(
    [
      ...new Set(pool.items.flatMap((q) => (q.figure ? [q.figure] : []))),
    ].sort(),
    ["T-1", "T-2", "T-3"],
  );
  for (const path of Object.values(pool.figures))
    assert.equal(readFileSync("public" + path).readUInt16BE(0), 0xffd8);
});
test("US Element 2 uses inclusive exam dates and refuses unsupported pools", () => {
  for (const date of [pool.effective, pool.expires])
    assert.equal(selectPool(date, "US", 2), pool);
  for (const date of ["2026-06-30", "2030-07-01", "2027-02-30"])
    assert.equal(selectPool(date, "US", 2), undefined);
  assert.equal(selectPool(pool.effective, "CA", 2), undefined);
  assert.equal(selectPool(pool.effective, "US", 3), undefined);
});
test("all lesson references resolve and each has a teaching explanation", () => {
  assert.deepEqual(
    course.lessons,
    lessons.map((l) => l.id),
  );
  assert.equal(new Set(questions.map((q) => q.id)).size, questions.length);
  assert.deepEqual(
    questions.map((q) => q.id).sort(),
    pool.items.map((q) => q.id).sort(),
  );
  assert.equal(weekTitles.length, 10);
  assert.equal(lessons.length, 50);
  assert.deepEqual(
    lessons.filter((l) => l.id.startsWith("review-")).map((l) => l.number),
    ["20", "40", "50"],
  );
  assert.equal(new Set(course.lessons).size, lessons.length);
  for (const l of lessons) {
    assert.equal(l.number, String(lessons.indexOf(l) + 1).padStart(2, "0"));
    assert.ok(
      readFileSync(
        "public/lesson" + (l.number === "01" ? "" : "-" + l.number) + ".mp3",
      ).length > 10000,
    );
    assert.ok(l.predictions[l.answer]);
    if (l.number !== "01") assert.ok(l.choices[l.solution]);
    assert.equal(l.observations.length, 4);
    const source = readFileSync("src/content/" + l.number + ".md", "utf8");
    if (l.paper)
      assert.deepEqual(
        source.match(/T\d[A-Z]\d\d/g),
        l.checks.map((q) => q.id),
      );
    for (const figure of l.diagrams) assert.ok(figure in pool.figures);
    assert.deepEqual(
      [...source.matchAll(/^## (.+)$/gm)].map((m) => m[1]),
      [
        "Predict",
        "Learn",
        "Phone experiment",
        "Radio experiment",
        "Check",
        "Finish",
        "Sources",
      ],
    );
  }
  for (const q of questions) {
    assert.ok(q.prompt);
    assert.ok(q.why && lessons.some((l) => l.concepts.includes(q.concept)));
  }
  console.log(
    "Technician coverage: " + questions.length + "/" + pool.items.length,
  );
});
test("a version 1 week-three backup resumes without advancing into week four", () => {
  const events = [
    event({ type: "open" }, "net-check-in"),
    event(
      { type: "edit", patch: { prediction: 1, seconds: 27 } },
      "net-check-in",
    ),
    event({ type: "next" }, "net-check-in"),
  ];
  const state = restore({ version: 1, events });
  assert.equal(state.active, "net-check-in");
  assert.equal(state.records[state.active].step, 1);
  assert.equal(state.records[state.active].seconds, 27);
  assert.equal(state.records["service-purpose"].prediction, -1);
  assert.equal(state.records["review-field"].complete, false);
});
test("restore rejects duplicate events, stale revisions and premature progression", () => {
  const edit = event({ type: "edit", patch: { seconds: 50 } });
  const replay = (events: unknown[]) =>
    restore({ version: 1, events }).records[initial.id];
  assert.equal(replay([edit]).step, 0);
  assert.deepEqual(progress(replay([edit])), progress(initial));
  assert.throws(() => replay([edit, edit]));
  assert.throws(() => replay([event({ type: "next" })]));
  assert.throws(() => replay([{ ...edit, patch: { complete: true } }]));
  const events = [
    event({ type: "edit", patch: { prediction: 0 } }),
    event({ type: "next" }),
    event({ type: "next" }),
    event({ type: "edit", patch: { activity: "radio", observation: 3 } }),
    event({ type: "next" }),
    event({ type: "edit", patch: { choice: "A", guess: true } }),
  ];
  const answer = event({
    type: "attempt",
    mode: "lesson",
    question: "T4B02",
    revision: pool.revision,
    choice: "A",
    guess: true,
  });
  assert.throws(() => replay([...events, { ...answer, revision: "old" }]));
  const result = progress(replay([...events, answer]));
  assert.equal(result.right, 1);
  assert.equal(result.pending.length, 1);
  assert.equal(result.guesses, 1);
});
test("optional Worker health and unknown endpoint", async () => {
  assert.deepEqual(
    await (
      await worker.fetch(new Request("https://example.org/api/health"))
    ).json(),
    { ok: true, mode: "guest" },
  );
  assert.equal(
    (await worker.fetch(new Request("https://example.org/api/private"))).status,
    404,
  );
});

test("exam selection, scoring, revisions and all three figures", async () => {
  const { sample, updateExam, emptyExams, bank, score, streak } =
    await import("../src/domain/exam");
  const first = sample([], () => 0);
  const second = sample(first, () => 0);
  assert.equal(first.length, 35);
  assert.ok(second.every((id) => !first.includes(id)));
  for (const figure of Object.keys(pool.figures)) {
    const ids = pool.groups.map(
      (group) =>
        pool.items.find((q) => q.group === group && q.figure === figure)?.id ??
        first[pool.groups.indexOf(group)],
    );
    const start = {
      op: "start" as const,
      date: pool.effective,
      revision: pool.revision,
      ids,
    };
    const apply = (action: Parameters<typeof updateExam>[1]) =>
      updateExam(emptyExams, action, "trial", "2026-12-21");
    assert.throws(() => apply({ ...start, ids: ids.slice(1) }));
    assert.throws(() => apply({ ...start, revision: "unknown" }));
    const s = apply(start);
    assert.ok(s.active!.ids.some((id) => bank.get(id)?.figure === figure));
    assert.throws(() => updateExam(s, { op: "submit" }, "bad", "2026-12-21"));
    const paper = {
      ...s.active!,
      answers: Object.fromEntries(
        ids.slice(0, 26).map((id) => [id, bank.get(id)!.key]),
      ),
    };
    assert.equal(score(paper), 26);
    const full = {
      ...paper,
      answers: Object.fromEntries(ids.map((id) => [id, bank.get(id)!.key])),
    };
    assert.equal(
      streak({ active: null, history: [full, full, full, paper, full] }),
      3,
    );
  }
});
