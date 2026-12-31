// Expanded reading for lessons that need more scaffolding than the recording.
export const explanations: Partial<
  Record<
    string,
    {
      paragraphs: string[];
      comparison?: { title: string; unit: string; rows: [string, number][] };
    }
  >
> = {
  "voice-modes": {
    paragraphs: [
      "Say “hello” into a microphone. On a local FM repeater, your voice makes the radio wave’s frequency swing slightly. A receiver set to FM follows those swings to play back “hello.”",
      "To see where single sideband comes from, start with a different mode, amplitude modulation (AM). Imagine a steady radio wave called a carrier. As your voice changes its strength, two mirror-image groups of frequencies appear, one above the carrier and one below. Each group is a sideband. Each carries the entire “hello.”",
      "Single sideband (SSB) sends just one group and usually leaves out the carrier. You can keep the upper sideband (USB) or the lower sideband (LSB). Set the receiver to match the sender.",
      "Bandwidth is the width of a signal on the dial. SSB voice typically takes about 3 kilohertz (kHz). FM voice on a VHF repeater often takes 10 to 15 kHz. A narrower receiver filter lets in less noise, which helps when listening for weak, distant voices on SSB.",
    ],
    comparison: {
      title: "How much space does “hello” take?",
      unit: "kHz",
      rows: [
        ["SSB", 3],
        ["FM repeater example", 12],
      ],
    },
  },
};
