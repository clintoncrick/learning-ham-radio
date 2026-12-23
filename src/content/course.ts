import { units as earlyUnits } from "./units";
import { week3 } from "./week3";
import { week4 } from "./week4";
import { week5 } from "./week5";
import { week6 } from "./week6";
import { week7 } from "./week7";
import { week8 } from "./week8";
import { week9 } from "./week9";
import { week10 } from "./week10";
import pool from "./e2-2026.json" with { type: "json" };
const units = [
  ...earlyUnits.map((unit) => ({
    ...unit,
    observations: [
      "I noticed a difference",
      "No change",
      "My radio lacks this feature",
      "No signal",
    ],
  })),
  ...week3,
  ...[
    ...week4,
    ...week5,
    ...week6,
    ...week7,
    ...week8,
    ...week9,
    ...week10,
  ].map((unit) => ({
    ...unit,
    diagrams: "diagrams" in unit ? (unit.diagrams ?? []) : [],
    paper: true,
    observations: [
      "I traced the example",
      "I tried it on paper",
      "I found something different",
      "I want to revisit this",
    ],
  })),
];
export const weekTitles = [
  "Listening basics",
  "Signals and stations",
  "Repeaters and nets",
  "Licensing and station control",
  "Band limits and electrical units",
  "Circuits and power",
  "Components and schematics",
  "Antennas and feed lines",
  "Troubleshooting and operating",
  "Networks and station safety",
];
export const pools = [pool];
export const course = {
  id: "us-tech",
  goal: "Technician",
  lessons: ["silent-radio", ...units.map((u) => u.id)],
};
const first = {
  diagrams: [] as string[],
  paper: false,
  answer: 1,
  takeaway: "Try lowering the squelch.",
  choices: [] as string[],
  solution: -1,
  id: "silent-radio",
  number: "01",
  minutes: 15,
  revision: 1,
  concepts: ["volume", "squelch", "tuning", "scan"],
  activities: ["phone", "radio"],
  steps: ["Predict", "Learn", "Experiment", "Check", "Finish"],
  predictions: [
    "Turn up the volume again",
    "Lower the squelch threshold",
    "Start scanning",
  ],
  observations: [
    "The voice cut out",
    "The signal stayed clear",
    "I heard more noise",
    "I heard nothing",
  ],
  pool: pool.revision,
  checks: [
    {
      id: "T4B02",
      concept: "tuning",
      why: "The keypad enters a frequency directly. The variable frequency oscillator (VFO) knob moves through frequencies. Tone encoders leave the tuning alone.",
    },
    {
      id: "T4B03",
      concept: "squelch",
      why: "Open the squelch all the way so even weak audio passes. Volume only changes the loudness after that gate. Expect some hiss.",
    },
    {
      id: "T4B04",
      concept: "tuning",
      why: "An FM receiver works best centered on the signal. Slight mistuning distorts the voice. Check the frequency before changing volume.",
    },
    {
      id: "T4B05",
      concept: "scan",
      why: "Scan steps through frequencies looking for activity. A high squelch threshold may cause the scanner to skip a weak voice.",
    },
  ],
};
export const lessons = [
  first,
  ...units.map((unit) => ({
    ...first,
    ...unit,
    concepts: [...new Set(unit.checks.map((c) => c.concept))],
  })),
];
export function byId(id: string) {
  const unit = lessons.find((l) => l.id === id);
  if (!unit) throw Error("Unavailable lesson");
  return unit;
}
