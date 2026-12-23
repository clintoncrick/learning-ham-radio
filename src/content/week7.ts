export const week7 = [
  {
    id: "semiconductors",
    number: "31",
    predictions: ["Wire link", "Fixed resistor", "Diode"],
    answer: 2,
    takeaway: "A diode favors one direction.",
    choices: ["Source", "Base", "Cathode"],
    solution: 0,
    checks: [
      {
        id: "T6B01",
        concept: "semiconductors",
        why: "Semiconductor material and construction affect the voltage required to conduct.",
      },
      {
        id: "T6B02",
        concept: "semiconductors",
        why: "A diode conducts readily in forward bias and limits reverse current.",
      },
      {
        id: "T6B03",
        concept: "semiconductors",
        why: "A transistor can alternate between cutoff and conduction to act as a switch.",
      },
      {
        id: "T6B04",
        concept: "semiconductors",
        why: "A small controlling signal regulates a larger transistor current.",
      },
      {
        id: "T6B05",
        concept: "semiconductors",
        why: "Gate, source and drain describe the controlled channel of a field-effect device.",
      },
      {
        id: "T6B06",
        concept: "semiconductors",
        why: "A stripe commonly marks the cathode end, matching the bar on the symbol.",
      },
      {
        id: "T6B07",
        concept: "semiconductors",
        why: "Forward current lets carriers combine and release energy as light.",
      },
      {
        id: "T6B08",
        concept: "semiconductors",
        why: "An electric field controls the channel, giving the field-effect transistor its name.",
      },
      {
        id: "T6B09",
        concept: "semiconductors",
        why: "Current in a forward-biased diode conventionally flows from anode to cathode.",
      },
      {
        id: "T6B12",
        concept: "semiconductors",
        why: "The base controls conduction between the collector and emitter in a bipolar device.",
      },
    ],
  },
  {
    id: "schematic-reading",
    number: "32",
    predictions: ["Yes", "No", "Only in receivers"],
    answer: 1,
    takeaway: "Follow the connections regardless of spacing.",
    choices: ["Relay", "Meter", "Rectifier"],
    solution: 0,
    checks: [
      {
        id: "T6C01",
        concept: "schematic reading",
        why: "A schematic uses agreed symbols so another reader can reconstruct electrical paths.",
      },
      {
        id: "T6C12",
        concept: "schematic reading",
        why: "The drawn lines preserve connectivity even when physical spacing changes.",
      },
      {
        id: "T6D01",
        concept: "schematic reading",
        why: "A rectifier steers alternating current into a single output polarity.",
      },
      {
        id: "T6D02",
        concept: "schematic reading",
        why: "Energizing a relay coil changes the state of its contacts.",
      },
      {
        id: "T6D04",
        concept: "schematic reading",
        why: "A meter converts a measured quantity into a visible indication.",
      },
      {
        id: "T6D05",
        concept: "schematic reading",
        why: "A regulator counters changes in input or load to stabilize its output.",
      },
      {
        id: "T6D09",
        concept: "schematic reading",
        why: "Fabricating many elements on one substrate creates an integrated circuit.",
      },
    ],
  },
  {
    id: "figure-one",
    diagrams: ["T-1"],
    number: "33",
    predictions: [
      "The cell chemistry",
      "The lamp current",
      "The resistor’s color",
    ],
    answer: 1,
    takeaway: "The transistor controls lamp current.",
    choices: ["The battery reverses", "Brightness doubles", "Current stops"],
    solution: 2,
    checks: [
      {
        id: "T6C02",
        concept: "figure one",
        why: "The zigzag at 1 limits current into the base, the job of a resistor.",
      },
      {
        id: "T6C03",
        concept: "figure one",
        why: "The three leads and emitter arrow identify 2 as a bipolar transistor.",
      },
      {
        id: "T6C04",
        concept: "figure one",
        why: "The load at 3 is the lamp in the collector path.",
      },
      {
        id: "T6C05",
        concept: "figure one",
        why: "Alternating long and short cell plates at 4 form a battery.",
      },
      {
        id: "T6D10",
        concept: "figure one",
        why: "The base signal at 2 regulates current through the lamp branch.",
      },
      {
        id: "T6B10",
        concept: "figure one",
        why: "A transistor draws energy from its supply to produce a larger output signal.",
      },
      {
        id: "T6B11",
        concept: "figure one",
        why: "Compare like quantities at output and input. Gain can describe voltage, current or power ratios.",
      },
    ],
  },
  {
    id: "figure-pair",
    diagrams: ["T-2", "T-3"],
    number: "34",
    predictions: [
      "It needs a battery",
      "It is broken",
      "Its value is adjustable",
    ],
    answer: 2,
    takeaway: "Look for an adjustable value.",
    choices: ["2", "4", "3"],
    solution: 2,
    checks: [
      {
        id: "T6A09",
        concept: "figure pair",
        why: "A single blade opening or closing one path has one pole and one throw.",
      },
      {
        id: "T6C06",
        concept: "figure pair",
        why: "The separated plates at 6 indicate a capacitor. One curved plate helps identify this style.",
      },
      {
        id: "T6C07",
        concept: "figure pair",
        why: "The two small arrows leaving diode 8 represent emitted light.",
      },
      {
        id: "T6C08",
        concept: "figure pair",
        why: "The movable tap on the zigzag at 9 selects a resistance.",
      },
      {
        id: "T6C09",
        concept: "figure pair",
        why: "Two magnetically coupled windings at 4 form a transformer.",
      },
      {
        id: "T6C10",
        concept: "figure pair",
        why: "The tap on coil 3 selects the effective number of turns and changes inductance.",
      },
      {
        id: "T6C11",
        concept: "figure pair",
        why: "The upright line ending at the top at 4 represents the antenna connection.",
      },
      {
        id: "T6D06",
        concept: "figure pair",
        why: "Fewer secondary turns than primary turns let a transformer step AC voltage down.",
      },
      {
        id: "T6D07",
        concept: "figure pair",
        why: "A light-emitting diode gives a visible indication with relatively little current.",
      },
      {
        id: "T6D08",
        concept: "figure pair",
        why: "A capacitor supplies electric field storage to complement a coil’s magnetic field.",
      },
      {
        id: "T6D11",
        concept: "figure pair",
        why: "A coil and capacitor exchange energy at resonance in either series or parallel arrangements.",
      },
    ],
  },
  {
    id: "meter-placement",
    number: "35",
    predictions: [
      "Across the load",
      "In the only current path",
      "In place of the battery",
    ],
    answer: 0,
    takeaway: "Measure voltage across a load.",
    choices: ["Lamp current", "Voltage across the lamp", "Capacitance"],
    solution: 0,
    checks: [
      {
        id: "T7D01",
        concept: "meter placement",
        why: "A voltmeter measures the potential difference between two points.",
      },
      {
        id: "T7D02",
        concept: "meter placement",
        why: "A parallel connection gives the meter the same voltage as the component.",
      },
      {
        id: "T7D03",
        concept: "meter placement",
        why: "Series placement routes the branch current through the meter.",
      },
      {
        id: "T7D04",
        concept: "meter placement",
        why: "An ammeter is calibrated for current in amperes.",
      },
      {
        id: "T7D05",
        concept: "meter placement",
        why: "An ohmmeter uses its test current and the voltage response to infer resistance.",
      },
      {
        id: "T7D06",
        concept: "meter placement",
        why: "External voltage can damage a resistance measuring circuit designed for its own small source.",
      },
      {
        id: "T7D07",
        concept: "meter placement",
        why: "A typical multimeter combines voltage and resistance ranges in one instrument.",
      },
      {
        id: "T7D10",
        concept: "meter placement",
        why: "As the capacitor charges from the meter, current falls and apparent resistance rises.",
      },
      {
        id: "T7D11",
        concept: "meter placement",
        why: "Remove power and ensure stored energy is safely gone before a resistance measurement.",
      },
    ],
  },
];
