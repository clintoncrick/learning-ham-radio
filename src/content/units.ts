export const units = [
  {
    id: "receive-path",
    number: "02",
    predictions: [
      "Hearing even fainter signals",
      "Separating nearby signals",
      "Making everything louder",
    ],
    answer: 1,
    takeaway: "Selectivity separates stations.",
    choices: [
      "At the speaker",
      "In the tuning and filter stage",
      "At the volume knob",
    ],
    solution: 1,
    checks: [
      {
        id: "T7A02",
        concept: "receive path",
        why: "A transceiver houses both functions. Listening uses its receiver section.",
      },
      {
        id: "T7A01",
        concept: "sensitivity",
        why: "Sensitivity describes the weakest signal the receiver can detect. A faint isolated caller tests sensitivity.",
      },
      {
        id: "T7A04",
        concept: "selectivity",
        why: "Selectivity is the ability to separate signals. Imagine hearing one conversation in a busy room.",
      },
    ],
  },
  {
    id: "tuning-memory",
    number: "03",
    predictions: [
      "Always",
      "Only if their volume matches",
      "It depends on what each saved",
    ],
    answer: 2,
    takeaway: "A channel number is a local label.",
    choices: ["A7 and B3", "A7 and B7", "B7 and B3"],
    solution: 0,
    checks: [
      {
        id: "T7A11",
        concept: "tuning",
        why: "The VFO sets the operating frequency. Tuning changes which part of the band the radio uses.",
      },
      {
        id: "T7A05",
        concept: "oscillator",
        why: "An oscillator creates a repeating signal. The variable oscillator in a VFO changes frequency as you tune.",
      },
      {
        id: "T7A03",
        concept: "mixer",
        why: "A mixer produces sum and difference frequencies. A receiver can use one to move a signal into a fixed filter’s range.",
      },
      {
        id: "T4B07",
        concept: "memories",
        why: "A code plug stores configuration data for a digital mobile radio, including repeater and talkgroup settings.",
      },
    ],
  },
  {
    id: "wavelength",
    number: "04",
    predictions: ["It doubles", "It halves", "It stays the same"],
    answer: 1,
    takeaway: "More cycles fit in the same distance.",
    choices: ["6 meters", "1.5 meters", "0.67 meter"],
    solution: 2,
    checks: [
      {
        id: "T3B05",
        concept: "wavelength",
        why: "At a fixed speed, more cycles each second leave less distance for each cycle.",
      },
      {
        id: "T3B06",
        concept: "wavelength",
        why: "Using MHz handles the million in the speed of light. Divide 300 by the frequency in MHz.",
      },
      {
        id: "T3B07",
        concept: "bands",
        why: "Wavelength gives bands names such as two meters and seventy centimeters.",
      },
      {
        id: "T3B11",
        concept: "wave speed",
        why: "Light travels about 300 million meters in one second in free space. That is where the shortcut starts.",
      },
    ],
  },
  {
    id: "fading",
    number: "05",
    predictions: [
      "Yes, the waves can cancel",
      "No, more is always stronger",
      "Only if the volume changes",
    ],
    answer: 0,
    takeaway: "Two paths can cancel each other.",
    choices: ["6", "0", "3"],
    solution: 1,
    checks: [
      {
        id: "T3A01",
        concept: "multipath",
        why: "A short move can shift the relative phase of direct and reflected waves, causing reinforcement or cancellation.",
      },
      {
        id: "T3A06",
        concept: "multipath",
        why: "Rapid variations as a mobile receiver moves through strong and weak spots sound like a flutter.",
      },
      {
        id: "T3A08",
        concept: "fading",
        why: "Signals taking different paths through the ionosphere arrive with changing phase relationships.",
      },
      {
        id: "T3A10",
        concept: "fading",
        why: "Delayed copies can overlap successive symbols and make digital messages harder to decode.",
      },
    ],
  },
  {
    id: "polarization",
    number: "06",
    predictions: ["Vertical", "Horizontal", "Pointing the tip at the station"],
    answer: 0,
    takeaway: "Match the electric field.",
    choices: [
      "Leave it vertical",
      "Turn it a quarter turn to horizontal",
      "Turn it upside down",
    ],
    solution: 1,
    checks: [
      {
        id: "T3B03",
        concept: "fields",
        why: "The two parts of an electromagnetic wave are electric and magnetic fields.",
      },
      {
        id: "T3B01",
        concept: "fields",
        why: "The two fields are perpendicular. Picture two sides of a square meeting at one corner.",
      },
      {
        id: "T3B02",
        concept: "polarization",
        why: "Polarization follows the orientation of the electric field.",
      },
      {
        id: "T3A04",
        concept: "polarization",
        why: "An antenna picks up less of the electric field when it is turned across that field.",
      },
      {
        id: "T3A03",
        concept: "polarization",
        why: "Horizontal polarization is the usual match for distant VHF and UHF weak-signal CW and SSB contacts.",
      },
    ],
  },
  {
    id: "radio-horizon",
    number: "07",
    predictions: [
      "Never",
      "Sometimes, because radio waves bend slightly",
      "Only by raising volume",
    ],
    answer: 1,
    takeaway: "The radio horizon can extend farther.",
    choices: ["Reflection", "Squelch", "Knife-edge diffraction"],
    solution: 2,
    checks: [
      {
        id: "T3C11",
        concept: "horizon",
        why: "Slight atmospheric refraction bends the path and can extend reception past the visual horizon.",
      },
      {
        id: "T3C05",
        concept: "diffraction",
        why: "An edge can spread some energy into the shadow beyond it. This is knife-edge diffraction.",
      },
      {
        id: "T3C01",
        concept: "horizon",
        why: "The ionosphere usually allows UHF to pass through, so direct UHF signals rarely reach far beyond the radio horizon.",
      },
      {
        id: "T3C02",
        concept: "propagation",
        why: "The ionosphere returns HF signals toward Earth much more often than it does VHF signals.",
      },
    ],
  },
  {
    id: "connections",
    number: "08",
    predictions: [
      "Computer output to receiver output",
      "Receiver output to computer input",
      "Input to input",
    ],
    answer: 1,
    takeaway: "Follow each signal from output to input.",
    choices: [
      "Radio speaker output to computer line input",
      "Radio antenna to computer speaker",
      "Computer line output to headphones",
    ],
    solution: 0,
    checks: [
      {
        id: "T4A07",
        concept: "audio routing",
        why: "An audio source feeds a destination. In this example the radio supplies sound to the computer’s line input.",
      },
      {
        id: "T4A04",
        concept: "audio routing",
        why: "FT8 exchanges audio in both directions. Each output feeds the opposite device’s input.",
      },
      {
        id: "T4A06",
        concept: "digital interface",
        why: "An interface handles incoming sound, outgoing sound and a control signal that switches the radio to transmit.",
      },
      {
        id: "T4A05",
        concept: "feed line",
        why: "The RF power meter samples energy along the path from transmitter to antenna.",
      },
    ],
  },
  {
    id: "voice-modes",
    number: "09",
    predictions: ["FM", "They always take equal space", "Single sideband"],
    answer: 2,
    takeaway: "Single sideband fits a narrower channel.",
    choices: ["Three", "Four", "Twelve"],
    solution: 1,
    checks: [
      {
        id: "T8A07",
        concept: "bandwidth",
        why: "SSB concentrates speech in a smaller frequency span than typical FM voice.",
      },
      {
        id: "T8A08",
        concept: "bandwidth",
        why: "About 3 kHz covers a typical single sideband voice signal.",
      },
      {
        id: "T8A09",
        concept: "bandwidth",
        why: "Typical VHF repeater FM voice occupies roughly 10 to 15 kHz.",
      },
      {
        id: "T8A03",
        concept: "voice modes",
        why: "SSB uses a narrow receive bandwidth, making it useful for weak voices on distant VHF or UHF paths.",
      },
      {
        id: "T8A01",
        concept: "voice modes",
        why: "Single sideband is a form of amplitude modulation with one sideband retained.",
      },
    ],
  },
  {
    id: "filters",
    number: "10",
    predictions: [
      "A filter matched to the voice",
      "Maximum bandwidth",
      "Louder audio",
    ],
    answer: 0,
    takeaway: "Keep the voice and trim the noise.",
    choices: ["150 Hz", "12,000 Hz", "2400 Hz"],
    solution: 2,
    checks: [
      {
        id: "T4B08",
        concept: "selectivity",
        why: "A filter matched to the mode rejects unwanted signals while retaining useful information.",
      },
      {
        id: "T4B10",
        concept: "bandwidth",
        why: "2400 Hz is wide enough for intelligible SSB speech while excluding much adjacent noise.",
      },
      {
        id: "T4B06",
        concept: "tuning",
        why: "RIT shifts the receive frequency a little to restore natural voice pitch without moving the transmit setting.",
      },
      {
        id: "T8A05",
        concept: "bandwidth",
        why: "A keyed continuous wave carries Morse timing in a very narrow span compared with speech or video.",
      },
    ],
  },
];
