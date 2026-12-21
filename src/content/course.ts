import pool from "./e2-2026.json";
export const pools = [pool];
export const course = {
  id: "us-tech",
  goal: "Technician",
  lessons: ["silent-radio"],
};
export const lesson = {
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
} as const;
