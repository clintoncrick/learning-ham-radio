import type { Listing } from "../../content/repeaters";
export type Step = {
  title: string;
  why: string;
  display: string;
  keys: string[];
};
export type RadioProfile = {
  id: string;
  name: string;
  note: string;
  keypad: string[][];
  keyNames?: Record<string, string>;
  steps: (entry: Listing) => Step[];
};
