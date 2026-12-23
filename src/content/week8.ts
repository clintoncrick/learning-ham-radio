export const week8 = [
  {
    id: "antenna-length",
    number: "36",
    predictions: ["Down", "Nowhere", "Up"],
    answer: 2,
    takeaway: "Shorter elements resonate higher.",
    choices: ["4 m", "1 m", "0.25 m"],
    solution: 2,
    checks: [
      {
        id: "T9A02",
        concept: "antenna length",
        why: "A series loading coil contributes inductive reactance to tune a short radiator.",
      },
      {
        id: "T9A04",
        concept: "antenna length",
        why: "A compact handheld antenna trades radiation efficiency for portability.",
      },
      {
        id: "T9A05",
        concept: "antenna length",
        why: "Shorter resonant lengths correspond to shorter waves and higher frequencies.",
      },
      {
        id: "T9A08",
        concept: "antenna length",
        why: "A quarter of a two-meter wave is close to half a meter, roughly 19 inches on this band.",
      },
      {
        id: "T3B04",
        concept: "antenna length",
        why: "In free space radio waves travel at light speed, about 300 million meters per second.",
      },
      {
        id: "T3B12",
        concept: "antenna length",
        why: "A change of frequency changes wavelength while free-space wave speed stays constant.",
      },
      {
        id: "T3B08",
        concept: "antenna length",
        why: "VHF is the decade from 30 to 300 MHz, spanning six and two meters.",
      },
      {
        id: "T3B09",
        concept: "antenna length",
        why: "UHF starts at 300 MHz and extends to 3000 MHz, including 70 centimeters.",
      },
      {
        id: "T3B10",
        concept: "antenna length",
        why: "HF covers 3 to 30 MHz and includes the ten-meter band.",
      },
    ],
  },
  {
    id: "antenna-pattern",
    number: "37",
    predictions: ["Only on HF", "No", "Yes"],
    answer: 2,
    takeaway: "A beam redistributes energy.",
    choices: ["East", "West", "North"],
    solution: 2,
    checks: [
      {
        id: "T9A01",
        concept: "antenna pattern",
        why: "A beam concentrates more of the available energy in a preferred direction.",
      },
      {
        id: "T9A03",
        concept: "antenna pattern",
        why: "The electric field’s orientation defines linear polarization.",
      },
      {
        id: "T9A06",
        concept: "antenna pattern",
        why: "A Yagi uses adjacent elements to reinforce radiation in a selected direction.",
      },
      {
        id: "T9A07",
        concept: "antenna pattern",
        why: "A conductive vehicle body shields a handheld inside and weakens its signal.",
      },
      {
        id: "T9A09",
        concept: "antenna pattern",
        why: "A five-eighths whip can concentrate more energy near the horizon than a quarter-wave reference.",
      },
      {
        id: "T9A10",
        concept: "antenna pattern",
        why: "Currents along a half-wave dipole reinforce radiation perpendicular to the wire.",
      },
      {
        id: "T9A11",
        concept: "antenna pattern",
        why: "Gain requires both a comparison antenna and a specified direction.",
      },
      {
        id: "T3A05",
        concept: "antenna pattern",
        why: "An indirect reflection can reach a repeater shielded from the direct path.",
      },
      {
        id: "T3A09",
        concept: "antenna pattern",
        why: "Elliptical polarization after ionospheric propagation can deliver energy to either linear orientation.",
      },
    ],
  },
  {
    id: "line-loss",
    number: "38",
    predictions: ["It falls", "It rises", "It vanishes"],
    answer: 1,
    takeaway: "Loss usually grows with frequency.",
    choices: ["10 W", "5 W", "7 W"],
    solution: 1,
    checks: [
      {
        id: "T9B02",
        concept: "line loss",
        why: "Fifty ohms is the common characteristic impedance for amateur transceiver systems.",
      },
      {
        id: "T9B03",
        concept: "line loss",
        why: "Shielded coax tolerates ordinary routing near other objects more easily than open-wire line.",
      },
      {
        id: "T9B05",
        concept: "line loss",
        why: "Conductor and dielectric losses generally grow as frequency increases.",
      },
      {
        id: "T9B08",
        concept: "line loss",
        why: "Water, extra connections and reflected power traveling through lossy cable all increase losses.",
      },
      {
        id: "T9B10",
        concept: "line loss",
        why: "At equal length and frequency the larger RG-213 loses less signal than RG-58.",
      },
      {
        id: "T9B11",
        concept: "line loss",
        why: "Air insulation and large rigid conductors keep hardline losses particularly low.",
      },
      {
        id: "T7C07",
        concept: "line loss",
        why: "Resistance and dielectric losses convert part of the traveling energy to heat.",
      },
      {
        id: "T7C11",
        concept: "line loss",
        why: "Foam incorporates gas into the insulation, reducing dielectric loss per foot.",
      },
      {
        id: "T6D03",
        concept: "line loss",
        why: "A cable shield limits unwanted coupling both into and out of a lead.",
      },
    ],
  },
  {
    id: "standing-waves",
    number: "39",
    predictions: ["All", "None", "Half"],
    answer: 1,
    takeaway: "An ideal match sends nothing back.",
    choices: [
      "Perfect match",
      "Mismatch and amplifier protection",
      "Extra microphone gain",
    ],
    solution: 1,
    checks: [
      {
        id: "T9B12",
        concept: "standing waves",
        why: "SWR describes the load match to the line by comparing standing-wave extremes.",
      },
      {
        id: "T9B04",
        concept: "standing waves",
        why: "A tuner transforms the impedance presented to the radio at its own location.",
      },
      {
        id: "T7C02",
        concept: "standing waves",
        why: "An antenna analyzer measures impedance over frequency to help locate resonance.",
      },
      {
        id: "T7C04",
        concept: "standing waves",
        why: "With no reflected wave the maximum and minimum are equal, giving unity.",
      },
      {
        id: "T7C05",
        concept: "standing waves",
        why: "Reducing drive limits electrical stress on the output transistors.",
      },
      {
        id: "T7C06",
        concept: "standing waves",
        why: "A fourfold voltage maximum-to-minimum ratio reveals significant reflections.",
      },
      {
        id: "T7C08",
        concept: "standing waves",
        why: "A directional wattmeter separates forward and reflected power for a match calculation.",
      },
      {
        id: "T7B04",
        concept: "standing waves",
        why: "A protective power reduction can be a symptom of high SWR.",
      },
      {
        id: "T4A02",
        concept: "standing waves",
        why: "A meter must cover the signal frequency and handle the expected power.",
      },
    ],
  },
  {
    id: "review-station",
    diagrams: ["T-1", "T-2", "T-3"],
    number: "40",
    predictions: ["A clock setting", "A new call sign", "A damaged connection"],
    answer: 2,
    takeaway: "Isolate the outdoor path.",
    choices: ["Feed line and antenna", "Power supply", "Radio output stage"],
    solution: 0,
    checks: [
      {
        id: "T9B09",
        concept: "review station",
        why: "An intermittent connection changes the impedance seen by the line as it moves.",
      },
      {
        id: "T7C09",
        concept: "review station",
        why: "Water changes dielectric properties and promotes corrosion inside coax.",
      },
      {
        id: "T7C10",
        concept: "review station",
        why: "Sunlight can degrade an unprotected jacket until moisture gets in.",
      },
      {
        id: "T9B01",
        concept: "review station",
        why: "Even outdoor connector types benefit from suitable weather sealing at exposed joints.",
      },
      {
        id: "T9B06",
        concept: "review station",
        why: "Type N maintains controlled impedance at UHF and higher frequencies.",
      },
      {
        id: "T9B07",
        concept: "review station",
        why: "PL-259 plugs are common on HF and VHF equipment.",
      },
      {
        id: "T7C01",
        concept: "review station",
        why: "A dummy load absorbs test power locally to minimize radiation.",
      },
      {
        id: "T7C03",
        concept: "review station",
        why: "A non-inductive 50 ohm resistor provides a predictable load and the heat sink dissipates power.",
      },
      {
        id: "T7D08",
        concept: "review station",
        why: "Acid flux can corrode electronic connections after soldering.",
      },
      {
        id: "T7D09",
        concept: "review station",
        why: "A rough lumpy joint suggests poor wetting and possible unreliable contact.",
      },
    ],
  },
];
