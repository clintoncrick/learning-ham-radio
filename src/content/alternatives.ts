import t0 from "./feedback/T0.json" with { type: "json" };
import t1 from "./feedback/T1.json" with { type: "json" };
import t2 from "./feedback/T2.json" with { type: "json" };
import t3 from "./feedback/T3.json" with { type: "json" };
import t4 from "./feedback/T4.json" with { type: "json" };
import t5 from "./feedback/T5.json" with { type: "json" };
import t6 from "./feedback/T6.json" with { type: "json" };
import t7 from "./feedback/T7.json" with { type: "json" };
import t8 from "./feedback/T8.json" with { type: "json" };
import t9 from "./feedback/T9.json" with { type: "json" };

// Each entry explains the three distractors in the pinned NCVEC revision.
export const alternatives: Partial<Record<string, Record<string, string>>> = {
  ...t0,
  ...t1,
  ...t2,
  ...t3,
  ...t4,
  ...t5,
  ...t6,
  ...t7,
  ...t8,
  ...t9,
  T4B02: {
    B: "These encoders send tones. A tone can help open a repeater after you tune to it.",
    C: "Automatic frequency control corrects small tuning errors. You still have to select the station.",
    D: "Only the keypad and VFO knob in this list let you choose a frequency directly.",
  },
  T4B03: {
    B: "Volume controls audio that has already passed the squelch. A louder setting cannot open a closed gate.",
    C: "Look for the squelch threshold or monitor button. There is no standard anti-squelch setting to find.",
    D: "A stricter noise filter can hide a weak caller. Open the squelch and listen through the hiss.",
  },
  T4B04: {
    A: "A voice shifting up in pitch is a clue to mistuned single sideband. FM recovers speech from changes in frequency.",
    B: "Tuning below an FM station does not simply lower the speaker’s voice. The voice can sound rough in either direction.",
    C: "Part of the signal can fall outside the receiver filter. Turning up the volume will leave that distortion in place.",
  },
  T4B05: {
    A: "Deviation measures how far the signal swings from its center frequency. A scanner looks for occupied channels.",
    B: "Scanning changes what you hear. It cannot control interference that other receivers hear.",
    D: "An antenna analyzer can sweep for resonance. A receiver scanning channels listens for signals already on the air.",
  },
  T7A02: {
    B: "An antenna tuner can transform the impedance the radio sees. A transceiver can work with a separate tuner.",
    C: "A Morse decoder can turn received code into text. A radio can be a transceiver even if it has no decoder.",
    D: "A transverter shifts signals between bands. Your handheld can transmit and receive on a single band without one.",
  },
  T7A01: {
    A: "RF gain controls amplification. The weakest signal you can detect also depends on the noise in the receiver.",
    C: "Selectivity matters when two nearby stations compete. Here the test is whether you can detect even one faint station.",
    D: "Harmonic distortion measures extra frequency components that change the shape of a signal.",
  },
  T7A04: {
    A: "The word ‘discriminate’ is a hint about separating signals. The receiver specification to look for is selectivity.",
    B: "A sensitive receiver may hear both stations very well and still struggle to separate them.",
    D: "Harmonic distortion describes unwanted multiples of a signal frequency. A nearby station can interfere even with a perfectly linear receiver.",
  },
  T7A11: {
    B: "Automatic frequency control keeps a receiver centered after tuning. The VFO supplies the adjustable frequency used for tuning.",
    C: "A beat frequency oscillator makes a CW signal audible as a tone. The VFO lets you select which signal to hear.",
    D: "SSB generation and recovery require modulation and demodulation stages. The VFO provides a tuning signal for the radio.",
  },
  T7A05: {
    A: "A reactance modulator can vary an oscillator’s frequency as you speak. The oscillator produces the repeating signal.",
    B: "A phase modulator changes the phase of a carrier that already exists.",
    C: "A low-pass filter lets lower frequencies through and reduces higher ones. It needs a signal at its input.",
  },
  T7A03: {
    A: "A phase splitter makes copies with different phases. Their frequency stays the same.",
    C: "A signal inverter reverses polarity. A 1 kHz tone still repeats 1,000 times per second after inversion.",
    D: "An ideal amplifier increases signal strength while preserving the original frequency.",
  },
  T4B07: {
    A: "A programming cable may carry the code plug to the radio. The file can still be saved after you unplug the cable.",
    C: "The programming software edits the code plug. Two radios running the same software can have different channel lists.",
    D: "A codec handles the voice itself. The code plug contains settings such as which talkgroup a channel uses.",
  },
  T3B05: {
    A: "At the same speed, twice as many cycles must fit in the same distance. Each cycle is half as long.",
    C: "A 2-meter signal and a 70-centimeter signal travel at nearly the same speed in air but have different wavelengths.",
    D: "A longer path fits more cycles of the same wave. Moving the receiver farther away does not retune the transmitter.",
  },
  T3B06: {
    A: "Multiplying makes wavelength grow as frequency goes up. Try doubling the frequency and check that the wavelength halves.",
    B: "Using hertz calls for 300 million meters per second divided by the frequency. The shortcut 300 assumes MHz.",
    C: "The fraction is upside down. At 150 MHz this gives 0.5, while a wave travels about 2 meters per cycle.",
  },
  T3B07: {
    B: "A label like ‘2 meters’ has a physical meaning. It tells you approximately how far the wave travels in one cycle.",
    C: "Two people can store different frequencies in memory channel 3. The band name stays the same across radios.",
    D: "A channel number can identify a preset within a band, so the choices do not all identify bands.",
  },
  T3B11: {
    A: "This is half the free-space speed. Check it against 150 MHz, where each of 150 million cycles covers about two meters.",
    C: "The number looks familiar, but the units have changed. Light travels roughly 671 million miles per hour.",
    D: "In miles, light covers about 186,000 every second. Multiply by 3,600 seconds to get the much larger hourly distance.",
  },
  T3A01: {
    A: "Humidity along the path changes very little when you step sideways. The distance to a nearby reflector can change by a large part of a wavelength.",
    B: "A nearby VHF repeater can fade behind a building even when the signal never reaches the ionosphere.",
    D: "Doppler shift depends on motion. You can stand still at two nearby spots and hear very different strengths.",
  },
  T3A06: {
    A: "Alternating speakers take turns. Picket fencing can happen during one continuous transmission.",
    C: "A vertical antenna may use ground radials. Picket fencing describes a sound you hear when moving.",
    D: "Fixed interference appears at particular places on the dial. Picket fencing can flutter while you stay on one frequency.",
  },
  T3A08: {
    A: "Faraday rotation changes polarization. Describing it as a frequency shift mixes up two wave properties.",
    B: "Lightning can add bursts of noise. Fading can occur even in quiet conditions as paths through the ionosphere change.",
    C: "Intermodulation creates extra signals when signals mix in a nonlinear device. Here the same station arrives by several paths.",
  },
  T3A10: {
    A: "Faster symbols are shorter, so a delayed copy may overlap even more of the next symbol.",
    B: "Slowing down can help, but the delay between arrivals matters. Counting the paths alone gives no required rate.",
    C: "FM still experiences cancellation when copies arrive out of phase. A deep fade can corrupt the data.",
  },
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
