export const week4 = [
  {
    id: "service-purpose",
    number: "16",
    predictions: ["A local coordinator", "A radio dealer", "The first caller"],
    answer: 0,
    takeaway: "Local operators coordinate shared channels.",
    choices: [
      "Agree on different times",
      "More power",
      "Transmit a steady tone",
    ],
    solution: 0,
    checks: [
      {
        id: "T1A01",
        concept: "service purpose",
        why: "Training gives operators skills they can use in experiments and public service.",
      },
      {
        id: "T1A02",
        concept: "service purpose",
        why: "Congress delegates US amateur regulation and enforcement to the Federal Communications Commission.",
      },
      {
        id: "T1A08",
        concept: "service purpose",
        why: "Coordinators recommend pairs using nearby coverage and interference patterns.",
      },
      {
        id: "T1A09",
        concept: "service purpose",
        why: "The affected local operators recognize their coordinator. A manufacturer has no assignment authority.",
      },
      {
        id: "T1A11",
        concept: "service purpose",
        why: "Deliberately disrupting someone else’s signal undermines shared use.",
      },
      {
        id: "T2B08",
        concept: "service purpose",
        why: "Equal access calls for a negotiated solution when schedules collide.",
      },
      {
        id: "T2C01",
        concept: "service purpose",
        why: "Emergency provisions are themselves part of Part 97, so the rules still apply.",
      },
      {
        id: "T2C04",
        concept: "service purpose",
        why: "RACES supports civil defense under specific FCC rules.",
      },
      {
        id: "T2C06",
        concept: "service purpose",
        why: "ARES volunteers register their availability and equipment for emergency service.",
      },
      {
        id: "T2C12",
        concept: "service purpose",
        why: "RACES participation requires civil defense certification beyond holding a license.",
      },
      {
        id: "T1A10",
        concept: "service purpose",
        why: "The civil defense organization verifies current enrollment for RACES.",
      },
    ],
  },
  {
    id: "license-grant",
    number: "17",
    predictions: [
      "The FCC database grant",
      "The test receipt",
      "A club roster",
    ],
    answer: 0,
    takeaway: "Check for the grant in ULS.",
    choices: [
      "Operating at low power",
      "Applying for renewal",
      "Operating on weekends",
    ],
    solution: 1,
    checks: [
      {
        id: "T1A04",
        concept: "license grant",
        why: "The FCC emails a download link. Keep a working email address on file.",
      },
      {
        id: "T1A05",
        concept: "license grant",
        why: "The FCC database is the authoritative record even if a printed copy is missing.",
      },
      {
        id: "T1C01",
        concept: "license grant",
        why: "Older grants may persist, but new exams lead to Technician, General or Amateur Extra.",
      },
      {
        id: "T1C02",
        concept: "license grant",
        why: "Vanity selection is open to licensees subject to eligibility for the requested call format.",
      },
      {
        id: "T1C04",
        concept: "license grant",
        why: "Unreachable licensees can face suspension or revocation. Update your address when moving.",
      },
      {
        id: "T1C05",
        concept: "license grant",
        why: "KF plus a digit and three letters illustrates a two-by-three Group D call.",
      },
      {
        id: "T1C07",
        concept: "license grant",
        why: "Counting back 90 days from expiration gives the first normal renewal date.",
      },
      {
        id: "T1C08",
        concept: "license grant",
        why: "A decade is the ordinary license term. Check the exact expiration on the grant.",
      },
      {
        id: "T1C09",
        concept: "license grant",
        why: "Two years after expiration is the grace window for renewal.",
      },
      {
        id: "T1C10",
        concept: "license grant",
        why: "Passing proves competence. The first grant in ULS establishes operating authority.",
      },
      {
        id: "T1C11",
        concept: "license grant",
        why: "An expired grant gives no operating privilege during the grace period.",
      },
    ],
  },
  {
    id: "station-control",
    number: "18",
    predictions: ["The owner’s", "The Technician’s", "The antenna installer’s"],
    answer: 1,
    takeaway: "The control operator’s privileges set the limit.",
    choices: ["No control", "Automatic control", "Remote control"],
    solution: 2,
    checks: [
      {
        id: "T1E01",
        concept: "station control",
        why: "Even automatic stations must have a designated control operator.",
      },
      {
        id: "T1E02",
        concept: "station control",
        why: "The uplink is the transmitting side, so the operator must have privileges there.",
      },
      {
        id: "T1E03",
        concept: "station control",
        why: "The station licensee chooses who will exercise control.",
      },
      {
        id: "T1E04",
        concept: "station control",
        why: "Station hardware may cover many bands. The designated operator’s class limits actual use.",
      },
      {
        id: "T1E05",
        concept: "station control",
        why: "Locate the person performing the control function to find the control point.",
      },
      {
        id: "T1E06",
        concept: "station control",
        why: "Borrowing a higher-class station does not transfer its operator’s privileges.",
      },
      {
        id: "T1E07",
        concept: "station control",
        why: "Both people have duties when the licensee assigns control to someone else.",
      },
      {
        id: "T1E08",
        concept: "station control",
        why: "Repeater circuitry can respond to an incoming signal automatically.",
      },
      {
        id: "T1E09",
        concept: "station control",
        why: "Remote operation is a control method available across station types.",
      },
      {
        id: "T1E10",
        concept: "station control",
        why: "Internet commands carry the operator’s decisions to the distant equipment.",
      },
      {
        id: "T1E11",
        concept: "station control",
        why: "Designation carries responsibility for the station’s transmissions and compliance.",
      },
    ],
  },
  {
    id: "station-id",
    number: "19",
    predictions: ["Only after ten minutes", "At the end", "The next day"],
    answer: 1,
    takeaway: "Identify even at the end of a short exchange.",
    choices: ["Minute 9 alone", "Minute 13 alone", "Minutes 9 and 13"],
    solution: 2,
    checks: [
      {
        id: "T1A03",
        concept: "station id",
        why: "Standard phonetics help listeners distinguish similar letters during voice identification.",
      },
      {
        id: "T1F01",
        concept: "station id",
        why: "The FCC can request inspection of station equipment and records at any time.",
      },
      {
        id: "T1F02",
        concept: "station id",
        why: "The ten-minute limit and the end-of-contact rule both apply.",
      },
      {
        id: "T1F03",
        concept: "station id",
        why: "Tactical identifiers help a net but leave the legal call-sign schedule unchanged.",
      },
      {
        id: "T1F04",
        concept: "station id",
        why: "Voice identification uses English even during a conversation in another language.",
      },
      {
        id: "T1F05",
        concept: "station id",
        why: "A short CW or voice call sign can identify an image transmission.",
      },
      {
        id: "T1F06",
        concept: "station id",
        why: "A self-assigned indicator can be separated with a slash or a spoken equivalent.",
      },
      {
        id: "T1F11",
        concept: "station id",
        why: "A club station grant requires an organization with at least four members.",
      },
      {
        id: "T2A04",
        concept: "station id",
        why: "Naming the intended station first helps the right listener recognize the call.",
      },
      {
        id: "T2A05",
        concept: "station id",
        why: "Answering a CQ identifies the caller being answered and then the responding station.",
      },
    ],
  },
  {
    id: "review-operating",
    number: "20",
    predictions: ["146.340 MHz", "146.940 MHz", "147.540 MHz"],
    answer: 1,
    takeaway: "Listen on the output and wait for your turn.",
    choices: ["Interrupt now", "Wait for a routine opening", "Call CQ"],
    solution: 1,
    checks: [
      {
        id: "T1F09",
        concept: "review operating",
        why: "Receiving and retransmitting on another channel at the same time is the repeater’s job.",
      },
      {
        id: "T1F10",
        concept: "review operating",
        why: "An automatic relay leaves responsibility for improper content with the originating control operator.",
      },
      {
        id: "T2A06",
        concept: "review operating",
        why: "A short repeated CQ attracts attention, then the caller identifies so someone can answer.",
      },
      {
        id: "T2A09",
        concept: "review operating",
        why: "A call sign followed by listening announces availability without directing a call.",
      },
      {
        id: "T2B10",
        concept: "review operating",
        why: "QRM describes interference from other signals. QRN refers to natural noise.",
      },
      {
        id: "T2B11",
        concept: "review operating",
        why: "QSY signals a move to another frequency, so note the destination before tuning.",
      },
      {
        id: "T2C11",
        concept: "review operating",
        why: "Comparing the message word count helps catch omissions in a relay.",
      },
      {
        id: "T2C09",
        concept: "review operating",
        why: "Immediate danger to life or property when normal channels fail is a narrow exception to ordinary limits.",
      },
    ],
  },
];
