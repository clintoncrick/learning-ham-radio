// Each entry explains the three distractors in the pinned NCVEC revision.
export const alternatives: Partial<Record<string, Record<string, string>>> = {
  T1A01: {
    A: "Personal contacts are common. The stated purpose here concerns developing skills.",
    B: "Contesting is one activity within the service rather than a stated basis for it.",
    D: "The first two describe possible uses, so the combined answer fails.",
  },
  T1A02: {
    A: "ARRL is a membership organization and advocate. It has no FCC enforcement authority.",
    B: "Homeland Security coordinates emergency activities. Amateur licensing sits with the FCC.",
    D: "Working with other organizations does not give them joint regulatory authority.",
  },
  T1A08: {
    A: "The amateur community recognizes a coordinator locally. The FCC does not appoint the proposed manager.",
    C: "An FCC field office handles regulatory matters. It does not plan local repeater pairs.",
    D: "The ITU coordinates spectrum internationally at a much broader scale.",
  },
  T1A09: {
    A: "The FCC establishes rules but leaves local coordinator selection to eligible operators.",
    B: "A coordinating organization can provide support. The selection authority rests with local or regional operators.",
    D: "Field offices do not select the local coordinator.",
  },
  T1A11: {
    A: "International contacts can be allowed on VHF and above subject to the applicable rules.",
    C: "Third-party rules depend on the parties and circumstances. A digital mode alone does not prohibit the traffic.",
    D: "The other two activities can be lawful, so only the interference choice is categorically prohibited here.",
  },
  T2B08: {
    B: "Moving both groups might waste two more channels. They can first agree on a workable schedule.",
    C: "Arriving first does not confer ownership of a shared frequency.",
    D: "A tone can mute the other group’s audio. Both signals still compete at the receiver.",
  },
  T2C01: {
    A: "RACES is itself defined in Part 97.",
    B: "An agency assignment does not remove amateur operating obligations.",
    C: "Volunteer service through ARES still uses licensed amateur stations under Part 97.",
  },
  T2C04: {
    A: "RACES is part of the amateur service. It does not merge amateur and citizens band privileges.",
    B: "Its defining purpose is civil defense communications, even when participants also enjoy experimentation.",
    C: "A sprint is a contest format. RACES describes a communications service.",
  },
  T2C06: {
    B: "Military membership is unnecessary for ARES volunteers.",
    C: "ARES registers licensed volunteers. A beginner licensing class serves a different purpose.",
    D: "Civil defense certification belongs to RACES. The two rosters are separate.",
  },
  T2C12: {
    A: "ARES registration is voluntary and organized through ARRL.",
    C: "MARS is associated with the military auxiliary system, a different program.",
    D: "SKYWARN focuses on weather spotting. Its training is distinct from civil defense enrollment.",
  },
  T1A10: {
    A: "A local recommendation cannot substitute for the civil defense organization’s certification.",
    B: "An operator may belong to both programs. ARES membership by itself does not meet this condition.",
    D: "The amateur license is only one requirement for this role.",
  },
  T3A11: {
    A: "The stratosphere lies beneath the ionized regions responsible for this effect.",
    B: "The troposphere can guide VHF and UHF in a duct. Long-distance HF skywave usually returns from much higher ionized layers.",
    D: "This label does not identify the ionized propagation region in the question.",
  },
  T3C04: {
    A: "Backscatter describes energy scattered back toward its source. These occasional strong distant openings point to an ionized layer.",
    C: "Absorption removes energy and tends to weaken reception.",
    D: "Gray-line effects follow the boundary between daylight and darkness. That timing is absent here.",
  },
  T3C06: {
    B: "The D region mainly absorbs lower-frequency signals during daylight.",
    C: "F2 paths can extend to lower VHF under favorable conditions. Regular regional UHF paths suggest a lower atmospheric layer.",
    D: "Faraday rotation changes polarization and cannot by itself account for the extended path.",
  },
  T3C08: {
    A: "Lightning produces bursts of radio noise. A duct needs a sustained refractive gradient.",
    B: "Solar activity strongly affects the ionosphere. A duct forms in the lower atmosphere.",
    C: "Strong vertical circulation alone does not identify the stable layers associated with ducting.",
  },
  T3C09: {
    B: "After sunset the F region generally loses ionization and ten-meter paths become less likely.",
    C: "Daylight helps, but low solar activity makes the higher usable frequencies less likely.",
    D: "Both darkness and low solar activity work against a high usable frequency.",
  },
  T3C10: {
    B: "The 23-centimeter band is well above ordinary F-region return frequencies.",
    C: "Both bands are higher in frequency than six meters and are poor candidates for normal F-region paths.",
    D: "The higher-frequency alternatives are beyond the expected F-region range.",
  },
  T7A06: {
    A: "A high-pass filter attenuates lower frequencies without translating the frequencies it passes.",
    B: "A low-pass filter suppresses higher frequencies without moving a signal to a new band.",
    D: "Changing phase alone does not provide two-way radio band conversion.",
  },
  T8B02: {
    A: "Command functions use their own control arrangements. Extra user power competes for transponder capacity.",
    C: "The shared radio link can be overwhelmed without overloading a spacecraft battery.",
    D: "The immediate issue is other stations losing use of the shared link. Rebooting is a separate control function.",
  },
  T8B12: {
    A: "Telemetry normally reports spacecraft status. It need not measure an individual user’s uplink.",
    B: "A clear signal can still be far too strong relative to other users.",
    D: "Other operators may also be using excessive power. The beacon offers a consistent reference.",
  },
  T4A08: {
    A: "Braid from a cable is flexible, but its woven strands and joints can degrade. A broad solid strap is preferred here.",
    B: "Copper cladding helps conduction, but a narrow wire lacks the geometry of a wide strap.",
    C: "Twisting helps balance a signal pair. Bonding calls for a low-impedance path between equipment.",
  },
  T0B01: {
    A: "A drip loop helps keep water out of a cable entry. Adding a loop to a surge path increases inductance.",
    B: "Right angles introduce sharp changes in direction that should be avoided.",
    D: "The loop and right-angle recommendations both conflict with a direct surge path.",
  },
  T0B08: {
    A: "One short rod does not provide the bonded multi-leg electrode system in the exam example.",
    B: "A choke is designed to impede RF current. It cannot replace a grounding electrode system.",
    C: "A pipe alone is an unreliable substitute for a designed and bonded tower grounding system.",
  },
  T0B10: {
    A: "Insulation alone does not determine how a surge follows the conductor. The routing matters.",
    B: "A precise right angle is still a sharp bend that adds inductance.",
    D: "Separating grounds can create dangerous potential differences. The installation needs appropriate bonding.",
  },
};
