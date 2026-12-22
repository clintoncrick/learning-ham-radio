export const week3 = [
  {
    id: "simplex",
    number: "11",
    predictions: [
      "One shared frequency",
      "A separate frequency for each person",
      "One for speech and one for squelch",
    ],
    answer: 0,
    takeaway: "Simplex means taking turns on one frequency.",
    choices: [
      "Through a repeater input",
      "Directly back on 146.520 MHz",
      "Through a different band",
    ],
    solution: 1,
    checks: [
      {
        id: "T2A11",
        concept: "simplex",
        why: "In simplex operation both stations take turns using the same frequency for each direction.",
      },
      {
        id: "T2B09",
        concept: "simplex",
        why: "Nearby stations can communicate directly, leaving the repeater free for others.",
      },
      {
        id: "T2A02",
        concept: "calling",
        why: "Remember 146.520 MHz as the national two-meter FM simplex calling frequency in the US.",
      },
      {
        id: "T2A08",
        concept: "calling",
        why: "CQ invites any station to answer. Calling a specific station uses that station’s call sign instead.",
      },
      {
        id: "T2A10",
        concept: "band plans",
        why: "A band plan helps operators coordinate activities. It does not grant operating privileges.",
      },
    ],
    observations: [
      "I heard a call and a pause",
      "I heard a conversation",
      "The channel was quiet",
      "My receiver lacks this range",
    ],
  },
  {
    id: "repeater-path",
    number: "12",
    predictions: ["Its input", "Its output", "An unrelated simplex channel"],
    answer: 1,
    takeaway: "Listen to the repeater’s output.",
    choices: ["147.540 MHz", "146.940 MHz", "146.340 MHz"],
    solution: 2,
    checks: [
      {
        id: "T2A07",
        concept: "repeater offset",
        why: "Offset is the difference between the two frequencies. Its sign tells you which direction to move from the listed output to the input.",
      },
      {
        id: "T2A01",
        concept: "repeater offset",
        why: "The common two-meter split is 600 kHz in either direction. The actual sign depends on the listing.",
      },
      {
        id: "T2A03",
        concept: "repeater offset",
        why: "A common seventy-centimeter split is 5 MHz. The two-meter 600 kHz split belongs to a different band.",
      },
      {
        id: "T2B01",
        concept: "receive path",
        why: "Reverse lets you monitor the input, where a nearby caller might be audible without the repeater.",
      },
    ],
    observations: [
      "I found a positive offset",
      "I found a negative offset",
      "I saw a frequency only",
      "I could not locate the setting",
    ],
  },
  {
    id: "access-tones",
    number: "13",
    predictions: [
      "Higher speaker volume",
      "A wider display",
      "The required access tone",
    ],
    answer: 2,
    takeaway: "Signal strength is only one kind of gate.",
    choices: [
      "The speaker stays muted",
      "The voice gets louder",
      "The receiver changes frequency",
    ],
    solution: 0,
    checks: [
      {
        id: "T2B13",
        concept: "squelch",
        why: "Squelch mutes receiver audio when no signal is present. Tone filtering adds another condition.",
      },
      {
        id: "T2B02",
        concept: "access tones",
        why: "CTCSS uses a continuous low-frequency tone alongside the voice to open a compatible receiver.",
      },
      {
        id: "T2B04",
        concept: "access tones",
        why: "The wrong offset can miss the input entirely. The wrong CTCSS tone or DCS code can also keep the input closed.",
      },
      {
        id: "T2B06",
        concept: "signaling",
        why: "Each DTMF key produces two audio tones at once. CTCSS uses one continuous tone.",
      },
    ],
    observations: [
      "I found receive filtering",
      "I found a transmit tone",
      "I found both settings",
      "I could not tell",
    ],
  },
  {
    id: "linked-repeaters",
    number: "14",
    predictions: [
      "Yes, the local signal proves it",
      "No, a network may have carried the voice",
      "Only if the speaker volume is high",
    ],
    answer: 1,
    takeaway: "A local signal can carry a distant voice.",
    choices: ["North only", "All three sites", "North and South"],
    solution: 2,
    checks: [
      {
        id: "T2B03",
        concept: "linked repeaters",
        why: "A linked network distributes a signal received at one site to the other connected repeaters.",
      },
      {
        id: "T2B14",
        concept: "talkgroups",
        why: "A DMR talkgroup identifies a conversation so listeners can select relevant traffic.",
      },
      {
        id: "T2B07",
        concept: "talkgroups",
        why: "The radio uses the group’s ID to select that conversation.",
      },
      {
        id: "T2B12",
        concept: "digital access",
        why: "The color code is a repeater access setting. A talkgroup identifies the conversation.",
      },
      {
        id: "T4B09",
        concept: "talkgroups",
        why: "A digital voice group is selected by its identification code. A frequency by itself does not select the group.",
      },
    ],
    observations: [
      "I heard a link announcement",
      "I found a talkgroup label",
      "I heard no mention of a link",
      "No signal",
    ],
  },
  {
    id: "net-check-in",
    number: "15",
    predictions: [
      "Listen for instructions",
      "Interrupt with a long introduction",
      "Call CQ over the conversation",
    ],
    answer: 0,
    takeaway: "Follow the net control station.",
    choices: [
      "Give a weather report",
      "Wait for the visitor invitation",
      "Report traffic anyway",
    ],
    solution: 1,
    checks: [
      {
        id: "T2C02",
        concept: "net control",
        why: "Net control opens the net and coordinates turns among the stations checking in.",
      },
      {
        id: "T2C07",
        concept: "net control",
        why: "For routine participation, wait for direction from net control. Emergency traffic takes priority.",
      },
      {
        id: "T2C05",
        concept: "traffic",
        why: "On a traffic net the term refers to formal messages being passed between stations.",
      },
      {
        id: "T2C03",
        concept: "phonetics",
        why: "A standard phonetic alphabet gives each letter a recognizable word, helping the listener copy unfamiliar spellings.",
      },
      {
        id: "T2C10",
        concept: "traffic",
        why: "The preamble supplies information for tracking a formal message. The text carries the message itself.",
      },
    ],
    observations: [
      "I heard the invitation",
      "I heard a directed exchange",
      "I tried the simulation",
      "No signal",
    ],
  },
];
