export const week10 = [
  {
    id: "packet-route",
    number: "46",
    predictions: ["More volume", "A repeat", "A new antenna"],
    answer: 1,
    takeaway: "Ask for another copy.",
    choices: ["1", "3", "2"],
    solution: 2,
    checks: [
      {
        id: "T8D08",
        concept: "packet route",
        why: "Address information directs the packet and an integrity check supports retransmission when needed.",
      },
      {
        id: "T8D11",
        concept: "packet route",
        why: "ARQ recovers from a detected error by obtaining another copy.",
      },
      {
        id: "T8D12",
        concept: "packet route",
        why: "Amateur mesh links can use adapted commercial wireless networking hardware.",
      },
      {
        id: "T2C08",
        concept: "packet route",
        why: "Winlink moves email-style messages over radio links and connected gateways.",
      },
      {
        id: "T8A02",
        concept: "packet route",
        why: "VHF packet tones commonly travel through FM or phase-modulated radio equipment.",
      },
      {
        id: "T4A10",
        concept: "packet route",
        why: "A hotspot bridges a nearby digital radio to a wider voice or data network.",
      },
      {
        id: "T8C06",
        concept: "packet route",
        why: "Paired DTMF tones carry commands to an Internet Radio Linking Project node.",
      },
      {
        id: "T8C07",
        concept: "packet route",
        why: "Voice over IP divides encoded sound into packets delivered over a data network.",
      },
      {
        id: "T8C08",
        concept: "packet route",
        why: "IRLP links radio systems across the internet so distant repeaters can exchange audio.",
      },
      {
        id: "T8C09",
        concept: "packet route",
        why: "EchoLink provides a software route between computers and participating amateur stations.",
      },
      {
        id: "T8C10",
        concept: "packet route",
        why: "EchoLink validates a registered call and license before permitting amateur network access.",
      },
      {
        id: "T8C11",
        concept: "packet route",
        why: "A gateway passes information between different communication networks.",
      },
      {
        id: "T1D07",
        concept: "packet route",
        why: "A dedicated point-to-point link between a repeater and its control point illustrates auxiliary service.",
      },
    ],
  },
  {
    id: "stored-energy",
    number: "47",
    predictions: ["Filter capacitors", "The label", "The tuning scale"],
    answer: 0,
    takeaway: "A capacitor can retain charge.",
    choices: [
      "Stop using the device and get it checked",
      "Bridge the fuse",
      "Fit a larger fuse",
    ],
    solution: 0,
    checks: [
      {
        id: "T0A01",
        concept: "stored energy",
        why: "A short path across a battery can draw extreme current and rapidly heat metal.",
      },
      {
        id: "T0A02",
        concept: "stored energy",
        why: "Current through tissue can cause heating, involuntary muscle action and disruption of heart rhythm.",
      },
      {
        id: "T0A03",
        concept: "stored energy",
        why: "Black conventionally marks the hot conductor in the US cable described. Color alone cannot establish safety.",
      },
      {
        id: "T0A04",
        concept: "stored energy",
        why: "A fuse opens a circuit when excessive current persists.",
      },
      {
        id: "T0A05",
        concept: "stored energy",
        why: "A higher rating may let the wiring exceed its safe temperature before opening.",
      },
      {
        id: "T0A06",
        concept: "stored energy",
        why: "Protective grounding, appropriate disconnects and ground-fault protection address different shock risks.",
      },
      {
        id: "T0A08",
        concept: "stored energy",
        why: "In the specified single hot circuit, interrupting the hot conductor removes the energized supply path.",
      },
      {
        id: "T0A10",
        concept: "stored energy",
        why: "Rapid charging can generate heat and gas faster than a battery can safely dissipate them.",
      },
      {
        id: "T0A11",
        concept: "stored energy",
        why: "Filter capacitors can retain dangerous voltage after unplugging.",
      },
      {
        id: "T0A12",
        concept: "stored energy",
        why: "The meter and probes must both be rated for the voltage and measurement environment.",
      },
      {
        id: "T6A10",
        concept: "stored energy",
        why: "Rechargeable chemistries require compatible chargers and appropriate limits for each type.",
      },
      {
        id: "T6A11",
        concept: "stored energy",
        why: "Ordinary carbon-zinc cells are primary cells. Attempting to recharge them can cause leakage or rupture.",
      },
    ],
  },
  {
    id: "site-safety",
    number: "48",
    predictions: [
      "Reject that site",
      "Use a spotter alone",
      "Install only on calm days",
    ],
    answer: 0,
    takeaway: "Reject a site with a hazardous fall zone.",
    choices: [
      "Use thinner wire",
      "Choose a different site",
      "Wait for dry weather",
    ],
    solution: 1,
    checks: [
      {
        id: "T0B02",
        concept: "site safety",
        why: "Trained climbers require approved fall protection and continuous attachment. This course includes no climbing.",
      },
      {
        id: "T0B03",
        concept: "site safety",
        why: "A lone climber lacks immediate help in an emergency. Never climb alone.",
      },
      {
        id: "T0B04",
        concept: "site safety",
        why: "Overhead conductors can be fatal even during the initial lifting of an antenna.",
      },
      {
        id: "T0B05",
        concept: "site safety",
        why: "A safety wire prevents a turnbuckle from unwinding under vibration.",
      },
      {
        id: "T0B06",
        concept: "site safety",
        why: "The exam calls for at least ten feet even after a fall. Actual requirements may be greater. Consult the utility.",
      },
      {
        id: "T0B07",
        concept: "site safety",
        why: "A telescoping tower can collapse unexpectedly. Retraction or mechanical locks address that specific risk for professionals.",
      },
      {
        id: "T0B09",
        concept: "site safety",
        why: "Sharing a utility pole can bring an antenna or its wiring into contact with high voltage.",
      },
      {
        id: "T0B11",
        concept: "site safety",
        why: "Local electrical codes govern installation requirements. Obtain qualified local guidance.",
      },
      {
        id: "T0A07",
        concept: "site safety",
        why: "The entry panel provides a common grounding location for feed-line surge protection.",
      },
      {
        id: "T0A09",
        concept: "site safety",
        why: "Bonding reduces dangerous voltage differences between separate grounding points.",
      },
    ],
  },
  {
    id: "rf-exposure",
    number: "49",
    predictions: ["It halves", "It doubles", "It stays fixed"],
    answer: 0,
    takeaway: "Half the time means half the average at fixed power.",
    choices: ["15 W", "20 W", "5 W"],
    solution: 2,
    checks: [
      {
        id: "T0C01",
        concept: "rf exposure",
        why: "Individual RF photons lack the energy required to ionize atoms.",
      },
      {
        id: "T0C02",
        concept: "rf exposure",
        why: "Of these choices 50 MHz falls in the region with the most restrictive exposure limit.",
      },
      {
        id: "T0C03",
        concept: "rf exposure",
        why: "Under the stated averaging assumptions, half the on-time permits twice the on-time power density for the same average.",
      },
      {
        id: "T0C04",
        concept: "rf exposure",
        why: "Frequency, power, radiation direction and distance all influence exposure at a particular location.",
      },
      {
        id: "T0C05",
        concept: "rf exposure",
        why: "Human absorption efficiency varies with frequency, so one limit cannot describe every band.",
      },
      {
        id: "T0C06",
        concept: "rf exposure",
        why: "Appropriate calculations, computer models and calibrated field measurements are ways to evaluate compliance.",
      },
      {
        id: "T0C07",
        concept: "rf exposure",
        why: "RF current at an antenna contact point can produce concentrated heating and burns.",
      },
      {
        id: "T0C08",
        concept: "rf exposure",
        why: "Moving an antenna away from occupied areas can reduce exposure. Recalculate for the new placement.",
      },
      {
        id: "T0C09",
        concept: "rf exposure",
        why: "Equipment or antenna changes may alter the field distribution and invalidate an earlier evaluation.",
      },
      {
        id: "T0C10",
        concept: "rf exposure",
        why: "The transmitting fraction changes time-averaged exposure even with constant peak power.",
      },
      {
        id: "T0C11",
        concept: "rf exposure",
        why: "Divide time transmitting by the total interval and express the result as a percentage.",
      },
      {
        id: "T0C12",
        concept: "rf exposure",
        why: "RF energy can heat tissue without having enough photon energy to directly ionize it.",
      },
      {
        id: "T0C13",
        concept: "rf exposure",
        why: "The station licensee must ensure compliance for people who may be exposed.",
      },
    ],
  },
  {
    id: "review-field",
    number: "50",
    predictions: [
      "Review the site and link",
      "Order more power",
      "Skip the safety review",
    ],
    answer: 0,
    takeaway: "Review hazards before adding power.",
    choices: ["A loose battery", "Satellite Doppler", "Tropospheric ducting"],
    solution: 2,
    checks: [
      {
        id: "T3A11",
        concept: "review field",
        why: "Ionized regions of the upper atmosphere can return radio energy toward Earth.",
      },
      {
        id: "T3C04",
        concept: "review field",
        why: "Concentrated patches of ionization in the E region can briefly support distant VHF reception.",
      },
      {
        id: "T3C06",
        concept: "review field",
        why: "A tropospheric duct can guide VHF and UHF energy over hundreds of miles.",
      },
      {
        id: "T3C08",
        concept: "review field",
        why: "A temperature inversion can create a refractive layer that traps radio energy.",
      },
      {
        id: "T3C09",
        concept: "review field",
        why: "Daylight and strong solar activity increase F-region ionization and favor ten-meter paths.",
      },
      {
        id: "T3C10",
        concept: "review field",
        why: "Near the solar maximum F-region propagation can extend to ten and even six meters.",
      },
      {
        id: "T7A06",
        concept: "review field",
        why: "A transverter shifts both receive and transmit signals between the radio’s band and another band.",
      },
      {
        id: "T8B02",
        concept: "review field",
        why: "Excessive uplink power can monopolize a shared transponder and suppress weaker users.",
      },
      {
        id: "T8B12",
        concept: "review field",
        why: "A linear satellite’s beacon is a useful reference for keeping downlink strength modest.",
      },
      {
        id: "T4A08",
        concept: "review field",
        why: "Wide flat strap can have lower RF inductance than a round bonding lead.",
      },
      {
        id: "T0B01",
        concept: "review field",
        why: "Short direct connections reduce inductive voltage rises during a surge.",
      },
      {
        id: "T0B08",
        concept: "review field",
        why: "The exam example bonds individual leg electrodes into a single system. Actual tower grounding requires a code-compliant design.",
      },
      {
        id: "T0B10",
        concept: "review field",
        why: "Sharp bends add unwanted inductance to a lightning grounding path.",
      },
    ],
  },
];
