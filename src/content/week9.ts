export const week9 = [
  {
    id: "interference",
    number: "41",
    predictions: [
      "The receiver input",
      "The speaker grille",
      "The tuning label",
    ],
    answer: 0,
    takeaway: "A strong signal can overload a receiver.",
    choices: [
      "The poor shield connection",
      "The remote batteries",
      "The clock",
    ],
    solution: 0,
    checks: [
      {
        id: "T7B02",
        concept: "interference",
        why: "A strong out-of-band signal can overwhelm an input that provides insufficient rejection.",
      },
      {
        id: "T7B03",
        concept: "interference",
        why: "The intended fundamental can overload a receiver. Harmonics and spurious outputs add other interference paths.",
      },
      {
        id: "T7B05",
        concept: "interference",
        why: "A suitable filter before the affected receiver prevents the strong unwanted frequency reaching its front end.",
      },
      {
        id: "T7B06",
        concept: "interference",
        why: "Verify your own signal quality before proposing changes elsewhere.",
      },
      {
        id: "T7B07",
        concept: "interference",
        why: "A band-reject filter attenuates a troublesome range while passing desired signals outside it.",
      },
      {
        id: "T7B08",
        concept: "interference",
        why: "Good station practice, courteous discussion and joint troubleshooting help isolate a neighbor’s noise source.",
      },
      {
        id: "T7B09",
        concept: "interference",
        why: "A poorly fitted coax connector leaves a gap in the shield around a TV signal.",
      },
      {
        id: "T3C03",
        concept: "interference",
        why: "Aurora can scatter VHF from moving ionized regions, creating a distinctive rough sound even with clean equipment.",
      },
    ],
  },
  {
    id: "audio-chain",
    number: "42",
    predictions: ["Microphone gain", "Display brightness", "Memory number"],
    answer: 0,
    takeaway: "Start with the audio input.",
    choices: [
      "Add an amplifier",
      "Speak normally farther from the microphone",
      "Change the display units",
    ],
    solution: 1,
    checks: [
      {
        id: "T2B05",
        concept: "audio chain",
        why: "Loud speech can drive deviation beyond what the receiving filter passes cleanly.",
      },
      {
        id: "T4B01",
        concept: "audio chain",
        why: "Excess gain pushes the audio stage beyond its linear range.",
      },
      {
        id: "T7B01",
        concept: "audio chain",
        why: "Increasing microphone distance reduces acoustic input and can reduce overdeviation.",
      },
      {
        id: "T7B10",
        concept: "audio chain",
        why: "Mistuning, excess audio drive and an unfavorable path can all corrupt a repeater signal.",
      },
      {
        id: "T7B11",
        concept: "audio chain",
        why: "Ferrite adds impedance to unwanted RF traveling along the microphone lead.",
      },
      {
        id: "T7A07",
        concept: "audio chain",
        why: "Grounding the PTT control line requests transmit, so leave it untouched in listening exercises.",
      },
      {
        id: "T7A08",
        concept: "audio chain",
        why: "Modulation varies a carrier property to convey information.",
      },
      {
        id: "T7A09",
        concept: "audio chain",
        why: "Different signal envelopes require appropriate amplifier behavior for the chosen mode.",
      },
      {
        id: "T7A10",
        concept: "audio chain",
        why: "An RF amplifier increases transmitter output power without correcting earlier distortion.",
      },
      {
        id: "T8A04",
        concept: "audio chain",
        why: "FM and related phase modulation are common on local analog voice repeaters.",
      },
      {
        id: "T8A12",
        concept: "audio chain",
        why: "FM capture can let one strong voice mask a second caller on the same channel.",
      },
    ],
  },
  {
    id: "satellite-pass",
    number: "43",
    predictions: ["Lower", "Higher", "Exactly fixed"],
    answer: 1,
    takeaway: "Approach shifts the beacon higher.",
    choices: [
      "Two meters below nominal",
      "70 centimeters above nominal",
      "Two meters above nominal",
    ],
    solution: 0,
    checks: [
      {
        id: "T1A07",
        concept: "satellite pass",
        why: "Part 97 uses more than 50 km above Earth’s surface for a space station.",
      },
      {
        id: "T1B02",
        concept: "satellite pass",
        why: "Technician privileges include the relevant VHF amateur frequencies for ISS contacts.",
      },
      {
        id: "T8B01",
        concept: "satellite pass",
        why: "Telemetry reports measurements such as battery voltage and temperature.",
      },
      {
        id: "T8B03",
        concept: "satellite pass",
        why: "An orbital prediction can provide the ground track, pointing angles, times and expected Doppler shift.",
      },
      {
        id: "T8B04",
        concept: "satellite pass",
        why: "Satellite payloads support different services, from voice to Morse and data.",
      },
      {
        id: "T8B05",
        concept: "satellite pass",
        why: "The beacon is a known transmission carrying information about the spacecraft.",
      },
      {
        id: "T8B06",
        concept: "satellite pass",
        why: "Keplerian elements describe the orbit used to predict position.",
      },
      {
        id: "T8B07",
        concept: "satellite pass",
        why: "Relative radial motion changes the rate at which wave crests arrive.",
      },
      {
        id: "T8B08",
        concept: "satellite pass",
        why: "U comes first for the UHF uplink and V second for the VHF downlink.",
      },
      {
        id: "T8B09",
        concept: "satellite pass",
        why: "Rotation changes antenna orientation and the signal strength seen on Earth.",
      },
      {
        id: "T8B10",
        concept: "satellite pass",
        why: "A low Earth orbit takes roughly 100 minutes, much longer than one local pass.",
      },
      {
        id: "T8B11",
        concept: "satellite pass",
        why: "Receiving amateur telemetry requires no transmitting license.",
      },
    ],
  },
  {
    id: "operating-games",
    number: "44",
    predictions: [
      "A direction to search",
      "Exact distance",
      "Transmitter power",
    ],
    answer: 0,
    takeaway: "One observation gives a bearing.",
    choices: [
      "At the first observer",
      "Near the intersection",
      "Anywhere along the second line",
    ],
    solution: 1,
    checks: [
      {
        id: "T8C01",
        concept: "operating games",
        why: "Direction finding uses bearings to locate a signal source.",
      },
      {
        id: "T8C02",
        concept: "operating games",
        why: "A directional antenna provides a pattern with a measurable peak or null.",
      },
      {
        id: "T8C03",
        concept: "operating games",
        why: "Contests score qualifying contacts during a specified interval.",
      },
      {
        id: "T8C04",
        concept: "operating games",
        why: "A concise exchange leaves time for others while preserving identification and required information.",
      },
      {
        id: "T8C05",
        concept: "operating games",
        why: "A grid locator encodes a geographic area in letters and numbers.",
      },
      {
        id: "T1C06",
        concept: "operating games",
        why: "In international waters a US-documented vessel requires permission from its master for this operation.",
      },
      {
        id: "T1D11",
        concept: "operating games",
        why: "Model craft control has a specific identification exception that does not extend to ordinary contacts.",
      },
      {
        id: "T1D12",
        concept: "operating games",
        why: "Sending a test signal over the air still requires station identification.",
      },
      {
        id: "T4A12",
        concept: "operating games",
        why: "An electronic keyer helps form consistently timed dots and dashes from paddle inputs.",
      },
      {
        id: "T8D09",
        concept: "operating games",
        why: "CW is the familiar amateur abbreviation for keyed Morse operation.",
      },
      {
        id: "T8A11",
        concept: "operating games",
        why: "A keyed carrier needs only a narrow passband, about 150 Hz in this example.",
      },
    ],
  },
  {
    id: "digital-signals",
    number: "45",
    predictions: ["Analog television", "FT8", "Wide FM voice"],
    answer: 1,
    takeaway: "FT8 can work deep in noise.",
    choices: ["APRS", "Analog television", "A voice squelch control"],
    solution: 0,
    checks: [
      {
        id: "T8D01",
        concept: "digital signals",
        why: "Digital modes represent information with discrete symbol choices that a decoder can distinguish.",
      },
      {
        id: "T8D02",
        concept: "digital signals",
        why: "FT8 uses synchronized short exchanges to recover messages at low signal-to-noise ratios.",
      },
      {
        id: "T8D03",
        concept: "digital signals",
        why: "APRS reports can carry coordinates, weather observations and short messages.",
      },
      {
        id: "T8D04",
        concept: "digital signals",
        why: "NTSC describes a legacy analog color television format even though modern displays are digital.",
      },
      {
        id: "T8D05",
        concept: "digital signals",
        why: "APRS can combine locations and status updates for real-time event coordination.",
      },
      {
        id: "T8D06",
        concept: "digital signals",
        why: "PSK encodes symbols by changing the phase of a carrier.",
      },
      {
        id: "T8D07",
        concept: "digital signals",
        why: "DMR divides one channel into alternating time slots for two voice paths.",
      },
      {
        id: "T8D10",
        concept: "digital signals",
        why: "WSJT-X supports specialized weak-signal work including lunar echoes, propagation reporting and meteor scatter.",
      },
      {
        id: "T4B11",
        concept: "digital signals",
        why: "D-STAR uses the station call sign as part of its digital identification and routing information.",
      },
      {
        id: "T8A10",
        concept: "digital signals",
        why: "Fast-scan analog television carries detailed moving images and uses roughly six megahertz.",
      },
      {
        id: "T3C07",
        concept: "digital signals",
        why: "Six meters is well suited to brief reflections from ionized meteor trails.",
      },
    ],
  },
];
