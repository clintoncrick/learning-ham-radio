export const week6 = [
  {
    id: "ohms-law",
    number: "26",
    predictions: ["Doubles it", "Leaves it unchanged", "Halves it"],
    answer: 2,
    takeaway: "Twice the resistance means half the current at fixed voltage.",
    choices: ["27 A", "0.33 A", "3 A"],
    solution: 2,
    checks: [
      {
        id: "T5D01",
        concept: "ohms law",
        why: "Divide both sides of E = I × R by R to leave current.",
      },
      {
        id: "T5D02",
        concept: "ohms law",
        why: "Multiplying amperes by ohms gives the voltage across the resistor.",
      },
      {
        id: "T5D03",
        concept: "ohms law",
        why: "Divide the voltage drop by current to isolate resistance.",
      },
      {
        id: "T5D04",
        concept: "ohms law",
        why: "Divide 90 volts by 3 amperes to get 30 ohms.",
      },
      {
        id: "T5D05",
        concept: "ohms law",
        why: "Twelve divided by 1.5 is eight. Check that 8 times 1.5 gives 12.",
      },
      {
        id: "T5D06",
        concept: "ohms law",
        why: "Four amperes at 12 volts means 12 divided by 4, or 3 ohms.",
      },
      {
        id: "T5D07",
        concept: "ohms law",
        why: "Dividing 120 by 80 gives one and a half amperes.",
      },
      {
        id: "T5D08",
        concept: "ohms law",
        why: "Two hundred volts across 100 ohms gives two amperes.",
      },
      {
        id: "T5D09",
        concept: "ohms law",
        why: "Divide 240 volts by 24 ohms to obtain ten amperes.",
      },
      {
        id: "T5D10",
        concept: "ohms law",
        why: "Half an ampere times two ohms gives one volt.",
      },
      {
        id: "T5D11",
        concept: "ohms law",
        why: "One ampere times ten ohms gives ten volts.",
      },
      {
        id: "T5D12",
        concept: "ohms law",
        why: "Two amperes through ten ohms produces a twenty-volt drop.",
      },
    ],
  },
  {
    id: "circuit-paths",
    number: "27",
    predictions: ["None", "One", "Both"],
    answer: 0,
    takeaway: "One break stops the whole series loop.",
    choices: ["6 V", "3 V", "12 V"],
    solution: 0,
    checks: [
      {
        id: "T5D13",
        concept: "circuit paths",
        why: "Series components share the only current path.",
      },
      {
        id: "T5D14",
        concept: "circuit paths",
        why: "Parallel branches share both endpoints and therefore the same potential difference.",
      },
      {
        id: "T6A08",
        concept: "circuit paths",
        why: "One common pole can select either of two throws, like routing one signal to either speaker.",
      },
      {
        id: "T4A03",
        concept: "circuit paths",
        why: "Short, thick leads have less series resistance, reducing the voltage lost at high current.",
      },
      {
        id: "T4A11",
        concept: "circuit paths",
        why: "In the mobile installation described, the chassis ground at the battery provides the specified return. Follow the vehicle manual.",
      },
    ],
  },
  {
    id: "dc-power",
    number: "28",
    predictions: ["17 W", "60 W", "2.4 W"],
    answer: 1,
    takeaway: "Five amperes at twelve volts means sixty watts.",
    choices: ["15 minutes", "9 hours", "4 hours"],
    solution: 2,
    checks: [
      {
        id: "T5A02",
        concept: "dc power",
        why: "Watts measure how quickly energy moves or changes form.",
      },
      {
        id: "T5A10",
        concept: "dc power",
        why: "Energy per unit time is power. A watt is a joule each second.",
      },
      {
        id: "T5C08",
        concept: "dc power",
        why: "Each ampere at one volt delivers one watt of DC power, so multiply current and voltage.",
      },
      {
        id: "T5C09",
        concept: "dc power",
        why: "Multiplying 13.8 volts by ten amperes gives 138 watts.",
      },
      {
        id: "T5C10",
        concept: "dc power",
        why: "Twelve times two and a half gives 30 watts.",
      },
      {
        id: "T5C11",
        concept: "dc power",
        why: "Divide 120 watts by 12 volts to find a ten-ampere draw.",
      },
      {
        id: "T4A01",
        concept: "dc power",
        why: "A 13.8 volt supply rated for 12 amperes allows for losses in a typical 50 watt mobile transmitter. Check the manual.",
      },
      {
        id: "T4A09",
        concept: "dc power",
        why: "Ampere-hours divided by average amperes leaves hours of operation.",
      },
      {
        id: "T1B11",
        concept: "dc power",
        why: "The Technician HF ceiling is 200 watts peak envelope power, even with a larger amplifier.",
      },
      {
        id: "T1B12",
        concept: "dc power",
        why: "Above 30 MHz the general ceiling is 1500 watts PEP subject to specific limits. Always use the minimum necessary.",
      },
    ],
  },
  {
    id: "ac-impedance",
    number: "29",
    predictions: ["Never", "Yes", "Only when disconnected"],
    answer: 1,
    takeaway: "A coil opposes changes in current.",
    choices: ["It halves", "It stays fixed", "It doubles"],
    solution: 2,
    checks: [
      {
        id: "T5C05",
        concept: "ac impedance",
        why: "Impedance relates voltage to current, so it uses the same unit as resistance.",
      },
      {
        id: "T5C12",
        concept: "ac impedance",
        why: "At AC the combined effect of resistance and reactance determines current.",
      },
      {
        id: "T5A04",
        concept: "ac impedance",
        why: "Count complete cycles in one second to determine frequency.",
      },
      {
        id: "T5A06",
        concept: "ac impedance",
        why: "One repetition per second defines one hertz.",
      },
      {
        id: "T5C01",
        concept: "ac impedance",
        why: "Separated charge creates an electric field. Capacitance describes that storage ability.",
      },
      {
        id: "T5C02",
        concept: "ac impedance",
        why: "The farad relates stored charge to applied voltage.",
      },
      {
        id: "T5C03",
        concept: "ac impedance",
        why: "Current creates a magnetic field. Inductance relates that field to the current.",
      },
      {
        id: "T5C04",
        concept: "ac impedance",
        why: "Coil inductance is specified in henries.",
      },
    ],
  },
  {
    id: "passive-parts",
    number: "30",
    predictions: [
      "The position of a sliding contact",
      "The battery chemistry",
      "The antenna length",
    ],
    answer: 0,
    takeaway: "The slider picks a point on a resistive track.",
    choices: ["A capacitor", "A switch", "A fuse"],
    solution: 0,
    checks: [
      {
        id: "T6A01",
        concept: "passive parts",
        why: "A resistor turns electrical energy into heat and limits current.",
      },
      {
        id: "T6A02",
        concept: "passive parts",
        why: "A rotating potentiometer can select the audio voltage sent to an amplifier.",
      },
      {
        id: "T6A03",
        concept: "passive parts",
        why: "Moving the tap changes resistance between the wiper and either end.",
      },
      {
        id: "T6A04",
        concept: "passive parts",
        why: "Capacitors store energy in the electric field between conductors.",
      },
      {
        id: "T6A05",
        concept: "passive parts",
        why: "A dielectric separates the conducting surfaces of a capacitor.",
      },
      {
        id: "T6A06",
        concept: "passive parts",
        why: "Inductors store energy in the field surrounding their current path.",
      },
      {
        id: "T6A07",
        concept: "passive parts",
        why: "Winding wire into turns concentrates its magnetic field.",
      },
    ],
  },
];
