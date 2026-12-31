# Add a radio to the repeater lab

Create a file in [src/domain/radios](../src/domain/radios). Export a [RadioProfile](../src/domain/radios/types.ts) and add it to the array in [index.ts](../src/domain/radios/index.ts). Both radio selectors, the cookbook and the guided keypad use that registry.

Start with [the UV-5R8W](../src/domain/radios/uv5r8w.ts) for a menu-driven handheld. For a different layout, start with the model's keypad rows. Use the printed key labels as IDs. Give symbols spoken names in `keyNames`. Choose a permanent lowercase URL ID such as `example-2`. The ID `generic` opens the call trace.

## Write the steps

`steps(entry)` returns the ordered steps for one [practice listing](../src/content/repeaters.ts). Output and signed offset are integer kHz. Tone is a string in Hz so it keeps trailing zeros. For example, a radio that accepts six digits followed by ENT could use this step.

```ts
{
  title: "Tune " + mhz(entry.output) + " MHz",
  why: "Listen on the repeater output.",
  display: mhz(entry.output) + " MHz",
  keys: [...String(entry.output), "ENT"],
}
```

Include the starting state in the first step. Keep menu numbers, padding and confirmation keys in the model file. Every step must accept a fresh start because a link can open it directly. The lab simulates a caller setting the output, shift, offset and transmit tone. It never controls hardware.

## Check the model

Cite the manual and revision in [ATTRIBUTION.md](../ATTRIBUTION.md). Describe firmware assumptions in `note`. Distinguish desk review from a test on a physical radio.

Run `npm test` to check every registered keypad against every listing. Add expected key sequences for the model in [content.test.ts](../tests/content.test.ts), including both signs and leading zeros. In the browser, choose the model in Progress, open the repeater lab and reload a cookbook step.
