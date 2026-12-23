export const week5 = [
  {
    id: "band-edges",
    number: "21",
    predictions: [
      "Always",
      "Check the occupied bandwidth",
      "Only at low power",
    ],
    answer: 1,
    takeaway: "Leave room for the whole signal.",
    choices: ["28.502 MHz", "28.496 MHz", "28.500 MHz"],
    solution: 0,
    checks: [
      {
        id: "T1B01",
        concept: "band edges",
        why: "The Technician SSB voice window is the 200 kHz span starting at 28.300 MHz on ten meters.",
      },
      {
        id: "T1B03",
        concept: "band edges",
        why: "The US six-meter band runs from 50 to 54 MHz, enclosing 52.525.",
      },
      {
        id: "T1B04",
        concept: "band edges",
        why: "Dividing 300 by 146.52 gives about two meters.",
      },
      {
        id: "T1B05",
        concept: "band edges",
        why: "Each listed band has some digital privileges. Check the exact segment before choosing a frequency.",
      },
      {
        id: "T1B06",
        concept: "band edges",
        why: "Technician HF phone privileges are confined to a portion of ten meters.",
      },
      {
        id: "T1B07",
        concept: "band edges",
        why: "The first 100 kHz of both six and two meters is reserved for CW in these US bands.",
      },
      {
        id: "T1B08",
        concept: "band edges",
        why: "Secondary users must avoid harmful interference to primary services and accept their presence.",
      },
      {
        id: "T1B09",
        concept: "band edges",
        why: "Allow for the signal width, frequency error and drift at either boundary.",
      },
      {
        id: "T1B10",
        concept: "band edges",
        why: "SSB is permitted in portions of many bands even where another voice mode is more common.",
      },
      {
        id: "T8A06",
        concept: "band edges",
        why: "Ten-meter voice follows the usual upper-sideband convention for higher HF bands.",
      },
      {
        id: "T1A06",
        concept: "band edges",
        why: "The 28.200 to 28.300 MHz beacon segment lies immediately below the Technician voice window.",
      },
    ],
  },
  {
    id: "message-purpose",
    number: "22",
    predictions: ["No", "Yes with a call sign", "Yes at low power"],
    answer: 0,
    takeaway: "Check the audience and the purpose.",
    choices: [
      "Weekly dealer prices",
      "Paid music requests",
      "A personal spare ham receiver for sale once",
    ],
    solution: 2,
    checks: [
      {
        id: "T1D01",
        concept: "message purpose",
        why: "An administration may notify the ITU that it objects to amateur communications with its country.",
      },
      {
        id: "T1D02",
        concept: "message purpose",
        why: "One-way signals have limited permitted purposes. Broadcasting to a general audience falls outside them.",
      },
      {
        id: "T1D03",
        concept: "message purpose",
        why: "Obscuring meaning is generally forbidden, with specific control exceptions for space stations and model craft.",
      },
      {
        id: "T1D04",
        concept: "message purpose",
        why: "Music incidental to an authorized crewed spacecraft retransmission is a narrow exception.",
      },
      {
        id: "T1D05",
        concept: "message purpose",
        why: "The equipment exception covers occasional amateur gear sales without a regular business interest.",
      },
      {
        id: "T1D06",
        concept: "message purpose",
        why: "Part 97 prohibits obscene or indecent language even in a casual exchange.",
      },
      {
        id: "T1D08",
        concept: "message purpose",
        why: "Classroom instruction at an educational institution can qualify for the teaching compensation exception.",
      },
      {
        id: "T1D09",
        concept: "message purpose",
        why: "Immediate safety needs can justify supplying information to broadcasters when normal means are unavailable.",
      },
      {
        id: "T1D10",
        concept: "message purpose",
        why: "Intended public reception defines broadcasting even if few people actually listen.",
      },
      {
        id: "T1C03",
        concept: "message purpose",
        why: "International amateur contacts should serve amateur purposes or personal remarks.",
      },
      {
        id: "T1F07",
        concept: "message purpose",
        why: "International third-party traffic generally requires an arrangement with the other country. Emergency relief has special provisions.",
      },
      {
        id: "T1F08",
        concept: "message purpose",
        why: "Count the person whose message the two stations carry as the third party.",
      },
    ],
  },
  {
    id: "charge-flow",
    number: "23",
    predictions: ["Voltage", "Continuous load current", "A radio signal"],
    answer: 0,
    takeaway: "A battery can have voltage with no load current.",
    choices: ["No current", "Half the normal current", "One ampere"],
    solution: 0,
    checks: [
      {
        id: "T5A01",
        concept: "charge flow",
        why: "Amperes count charge passing a point per second.",
      },
      {
        id: "T5A03",
        concept: "charge flow",
        why: "Moving electrons constitute current in a wire.",
      },
      {
        id: "T5A05",
        concept: "charge flow",
        why: "A potential difference supplies the push that drives a current through a load.",
      },
      {
        id: "T5A07",
        concept: "charge flow",
        why: "Mobile electrons carry charge through a metallic conductor.",
      },
      {
        id: "T5A08",
        concept: "charge flow",
        why: "Glass has few free carriers and normally impedes charge flow.",
      },
      {
        id: "T5A09",
        concept: "charge flow",
        why: "An alternating current crosses zero and reverses direction repeatedly.",
      },
      {
        id: "T5A11",
        concept: "charge flow",
        why: "Resistance dissipates energy for steady, alternating and radio-frequency currents alike.",
      },
    ],
  },
  {
    id: "metric-scale",
    number: "24",
    predictions: ["It grows", "It shrinks", "It stays fixed"],
    answer: 0,
    takeaway: "Smaller units mean a larger count.",
    choices: ["146.52", "0.14652", "146520"],
    solution: 2,
    checks: [
      {
        id: "T5B01",
        concept: "metric scale",
        why: "Each ampere contains 1000 milliamperes, so one and a half makes 1500.",
      },
      {
        id: "T5B02",
        concept: "metric scale",
        why: "Grouping 1500000 cycles per second into thousands gives 1500 kHz.",
      },
      {
        id: "T5B03",
        concept: "metric scale",
        why: "The prefix kilo scales volts by a thousand.",
      },
      {
        id: "T5B04",
        concept: "metric scale",
        why: "Micro divides the base unit by a million.",
      },
      {
        id: "T5B05",
        concept: "metric scale",
        why: "A thousand milliwatts make a watt, so 500 is half.",
      },
      {
        id: "T5B06",
        concept: "metric scale",
        why: "Divide the milliampere count by 1000 to get three amperes.",
      },
      {
        id: "T5B07",
        concept: "metric scale",
        why: "Moving from mega to kilo multiplies 3.525 by 1000.",
      },
      {
        id: "T5B08",
        concept: "metric scale",
        why: "Micro and pico differ by six decimal places, a factor of a million.",
      },
      {
        id: "T5B12",
        concept: "metric scale",
        why: "Dividing 28400 kHz by 1000 puts the decimal after 28.",
      },
      {
        id: "T5B13",
        concept: "metric scale",
        why: "A gigahertz holds 1000 MHz, giving 2.425 GHz.",
      },
      {
        id: "T5C06",
        concept: "metric scale",
        why: "Lowercase k represents kilo and Hz represents hertz.",
      },
      {
        id: "T5C07",
        concept: "metric scale",
        why: "Capital M represents mega. Lowercase m would mean milli.",
      },
    ],
  },
  {
    id: "power-ratios",
    number: "25",
    predictions: ["Nearly all", "About a quarter", "About half"],
    answer: 2,
    takeaway: "Three decibels of loss leaves about half the power.",
    choices: ["About 5 watts", "About 2 watts", "About 16 watts"],
    solution: 1,
    checks: [
      {
        id: "T5B09",
        concept: "power ratios",
        why: "Five to ten watts is one doubling, about positive 3 dB.",
      },
      {
        id: "T5B10",
        concept: "power ratios",
        why: "Twelve to six to three watts is two halvings, about negative 6 dB.",
      },
      {
        id: "T5B11",
        concept: "power ratios",
        why: "A tenfold power ratio is one bel, or ten decibels.",
      },
      {
        id: "T3A02",
        concept: "power ratios",
        why: "Water in foliage absorbs some UHF and microwave energy, which matters most near the noise floor.",
      },
      {
        id: "T3A07",
        concept: "power ratios",
        why: "Raindrops can scatter and absorb microwave energy along a path.",
      },
      {
        id: "T3A12",
        concept: "power ratios",
        why: "Ten-meter wavelengths dwarf raindrops, so direct rain attenuation there is small.",
      },
    ],
  },
];
