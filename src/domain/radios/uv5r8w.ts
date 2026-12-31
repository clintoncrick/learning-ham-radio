import { mhz, type Listing } from "../../content/repeaters";
import type { RadioProfile, Step } from "./types";

function uv5rSteps(entry: Listing): Step[] {
  const output = mhz(entry.output);
  const direction = entry.offset > 0 ? "+" : "−";
  const offset = mhz(Math.abs(entry.offset));
  const menu = (
    number: string,
    label: string,
    why: string,
    value: string,
    keys: string[],
  ): Step[] => [
    {
      title: "Find " + label,
      why,
      display: number + "   " + label,
      keys: ["MENU", ...number, "MENU"],
    },
    {
      title: "Set " + label + " to " + value,
      why: "Select the value, confirm with MENU, then leave the menu with EXIT.",
      display: value,
      keys: [...keys, "MENU", "EXIT"],
    },
  ];
  return [
    {
      title: "Switch to frequency mode",
      why: "Start in memory mode on line B. VFO/MR switches from saved channels to direct frequency entry.",
      display: "B   VFO",
      keys: ["VFO/MR"],
    },
    {
      title: "Select the upper line",
      why: "A/B moves the receive marker from B to A. We’ll tune line A.",
      display: "A   VFO",
      keys: ["A/B"],
    },
    {
      title: "Tune " + output + " MHz",
      why: "Enter the frequency you listen to. The radio supplies the decimal point.",
      display: output + " MHz",
      keys: [...String(entry.output)],
    },
    ...menu(
      "25",
      "SFT-D",
      "The sign tells the caller which way to shift from the output. From OFF, use the up arrow for + or down for − in this exercise.",
      direction,
      direction === "+" ? ["▲"] : ["▼"],
    ),
    ...menu(
      "26",
      "OFFSET",
      "Enter the distance without its sign. " +
        Math.abs(entry.offset) +
        " kHz equals " +
        offset +
        " MHz.",
      offset + " MHz",
      [...String(Math.abs(entry.offset)).padStart(5, "0")],
    ),
    ...menu(
      "13",
      "T-CTCS",
      "The listed access tone goes out with the caller’s voice. R-CTCS would filter what you hear instead.",
      entry.tone + " Hz",
      [...entry.tone.replace(".", "").padStart(4, "0")],
    ),
  ];
}

export const uv5r8w: RadioProfile = {
  id: "uv-5r8w",
  name: "Baofeng UV-5R8W",
  note: "Guided UV-5R family simulation. Firmware, digit counts and starting settings can vary. Use the on-screen keys only.",
  keypad: [
    ["VFO/MR", "A/B"],
    ["MENU", "▲", "▼", "EXIT"],
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
    ["0"],
  ],
  steps: uv5rSteps,
  keyNames: { "▲": "Up", "▼": "Down" },
};
