// All RF values are integer kHz. Tones are decimal Hz as printed in the listing.
export type Listing = { output: number; offset: number; tone: string };
export const examples: Listing[] = [
  { output: 146940, offset: -600, tone: "100.0" },
  { output: 147120, offset: 600, tone: "88.5" },
  { output: 444500, offset: 5000, tone: "123.0" },
];
export const mhz = (khz: number) => (khz / 1000).toFixed(3);
