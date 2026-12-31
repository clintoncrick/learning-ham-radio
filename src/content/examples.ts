// Optional, ungraded transfer practice keyed by stable lesson ID.
export const examples: Record<string, { prompt: string; solution: string }> = {
  "silent-radio": {
    prompt:
      "The signal meter alternates between 2 and 5. You can hear only the 5s. What changes if you double the volume?",
    solution:
      "The loud fragments get louder. The missing 2s are stopped before the volume control. Lowering a squelch threshold of 4 to 1 would admit both levels and possibly some noise.",
  },
  "receive-path": {
    prompt:
      "A receiver shows a strong signal. Plugging in headphones brings back clear speech. Which part of the path would you check next?",
    solution:
      "The antenna, tuner and detector delivered intelligible audio to the headphones. Look downstream at speaker selection, the headphone jack and the speaker. Start with the external controls.",
  },
  "tuning-memory": {
    prompt:
      "Two memories both display 146.940 MHz. Only one plays a station. Can they still have different settings?",
    solution:
      "Yes. A receive tone filter stored in one memory could keep its speaker quiet. Compare mode and receive squelch settings as well as frequency before changing either memory.",
  },
  wavelength: {
    prompt:
      "How many cycles of a 150 MHz wave fit in six meters of free space?",
    solution:
      "The wavelength is about 300 divided by 150, or two meters. Six divided by two gives three cycles. At 300 MHz, six cycles would fit.",
  },
  fading: {
    prompt:
      "A weak station clears up when the receiver moves half a meter. Did the distant operator have to change power?",
    solution:
      "No. Direct and reflected waves can cancel at one spot and reinforce at another. On two meters that short move is about a quarter wavelength.",
  },
  polarization: {
    prompt:
      "Two vertical antennas work well across a park. One is turned horizontal. Why might reception weaken?",
    solution:
      "The direct wave’s electric field now lines up poorly with the receiving element. Reflections can change polarization, so the size of the effect depends on the path.",
  },
  "radio-horizon": {
    prompt:
      "Which might improve reception behind a hill more, a louder speaker or a receiver already located at a higher, clear site?",
    solution:
      "The higher site may have a less obstructed path. More speaker gain amplifies whatever survived the hill, including noise. Compare locations on a map.",
  },
  connections: {
    prompt:
      "On a station diagram a microphone, coaxial cable and loudspeaker all have plugs. Which carries radio-frequency energy to the antenna?",
    solution:
      "Trace the antenna connector to the coax. The microphone and speaker carry audio at opposite ends of the signal chain. A plug that fits does not establish electrical compatibility.",
  },
  "voice-modes": {
    prompt:
      "Two radios are tuned to the same local FM repeater. One is set to FM and the other to SSB. Which should give you clear speech, and why?",
    solution:
      "The radio set to FM follows the small frequency changes that carry the voice. The SSB receiver expects speech in one sideband instead. Matching the frequency gets you to the right spot. Matching the mode lets you hear the words.",
  },
  filters: {
    prompt:
      "Speech is clear until a nearby signal starts. A narrower filter helps, but the voice sounds dull. What did you trade?",
    solution:
      "The narrower passband rejects more of the neighbor while trimming part of the desired speech spectrum. Choose enough width for intelligibility.",
  },
  simplex: {
    prompt:
      "A local pair can hear each other directly. What would a simplex diagram show that a repeater diagram would not?",
    solution:
      "One frequency written on both arrows between the stations. They take turns. In the repeater diagram each station sends on the input and listens to the output.",
  },
  "repeater-path": {
    prompt:
      "A fictional repeater lists 147.180 MHz with a positive 600 kHz offset. Which frequency does its receiver monitor?",
    solution:
      "Convert 600 kHz to 0.600 MHz. Add it to 147.180 for an input of 147.780 MHz. The listener still hears the repeater on 147.180.",
  },
  "access-tones": {
    prompt:
      "A listing gives a 100 Hz input tone. Should a listener automatically require the same tone on receive?",
    solution:
      "No. The listing tells you what the repeater expects on its input. It might send a different tone on its output or none at all. A mismatched receive filter can hide speech.",
  },
  "linked-repeaters": {
    prompt:
      "A distant voice arrives with the same strong signal reading as the local host. Is the distant station necessarily nearby?",
    solution:
      "The meter measures the last radio hop. A network may have carried that voice to the local repeater, so the meter cannot reveal the original speaker’s distance.",
  },
  "net-check-in": {
    prompt:
      "Net control asks for a count of words in a message. Does the preamble count toward the check?",
    solution:
      "Count the words or word equivalents in the message text. Keep the preamble separate. A different count at the destination is a reason to check the copy.",
  },
  "service-purpose": {
    prompt:
      "An ARES volunteer has a valid license and a radio. What else would you verify before assigning RACES control duties?",
    solution:
      "Look for certification of current enrollment by a civil defense organization. ARES registration records volunteer capability. The separate civil defense enrollment establishes the additional RACES qualification.",
  },
  "license-grant": {
    prompt:
      "Someone passes a first exam Friday and the grant appears in ULS Monday. Which date establishes independent operating authority?",
    solution:
      "Monday. The exam result documents the pass. The FCC grant establishes authority. A delayed email does not change the database entry.",
  },
  "station-control": {
    prompt:
      "The station owner has an Extra license. A visiting Technician is the designated control operator. Can the visitor use an Extra-only segment on that basis?",
    solution:
      "No. Check the designated operator’s privileges first. The owner and visitor share responsibility, but the higher license does not transfer to the visitor.",
  },
  "station-id": {
    prompt:
      "A station gives its call at 14:00, again at 14:09 and ends at 14:12. Does the last three-minute stretch need an ID?",
    solution:
      "Yes. Give the assigned call again at the end. The interval limit and the end-of-contact requirement are separate checks.",
  },
  "review-operating": {
    prompt:
      "You hear a directed net on 146.940 MHz. The listing shows minus 600 kHz and a tone. Which facts matter for listening now?",
    solution:
      "Stay on the output, 146.940. The input is 146.340 and the access tone is for the incoming path. Listen for the invitation that covers your group before rehearsing a check-in.",
  },
  "band-edges": {
    prompt:
      "A paper example puts a 2.8 kHz upper sideband on a 28.498 MHz dial. How far beyond 28.500 does it reach?",
    solution:
      "Add 0.0028 MHz to get 28.5008 MHz. That is 0.8 kHz beyond the limit. Leave extra margin for drift and frequency error.",
  },
  "message-purpose": {
    prompt:
      "A club member offers a used personal antenna once. A dealer offers stock every Friday. Why do those cases differ?",
    solution:
      "The first may fit the occasional amateur equipment sale provision. The recurring commercial offer has a business purpose. Giving a call sign does not change that purpose.",
  },
  "charge-flow": {
    prompt:
      "A battery powers a lamp. The switch opens. Does the battery voltage have to vanish when the lamp goes dark?",
    solution:
      "No. Opening the only path stops the load current. The potential difference can remain across the battery terminals.",
  },
  "metric-scale": {
    prompt:
      "A display reads 0.075 A. A second display reads 75 mA. Which device draws more?",
    solution:
      "They match. Multiply amperes by 1000 to get milliamperes. Divide 75 by 1000 to check the conversion in reverse.",
  },
  "power-ratios": {
    prompt:
      "A feed line loses 3 dB and a second component loses 3 dB. What remains from 20 watts?",
    solution:
      "Add the losses to get 6 dB. Two approximate halvings take 20 watts to 10 and then to 5. The loss is a ratio, so the same path would leave about 1 watt from 4.",
  },
  "ohms-law": {
    prompt:
      "A fictional 12 V load draws 250 mA. What resistance does that suggest?",
    solution:
      "Convert 250 mA to 0.25 A. Divide 12 V by 0.25 A to get 48 ohms. Check the units and multiply 48 by 0.25 to recover 12 V.",
  },
  "circuit-paths": {
    prompt:
      "Two parallel branches draw 0.3 A and 0.2 A from 6 V. What must the source supply?",
    solution:
      "Each branch has 6 V across it. At the junction the currents add to 0.5 A. The source supplies 6 times 0.5, or 3 watts.",
  },
  "dc-power": {
    prompt:
      "A receiver draws 0.4 A for three hours and 0.8 A for one hour. How much charge did it use?",
    solution:
      "Calculate each interval separately. The first uses 1.2 ampere-hours and the second 0.8. Together that is 2 ampere-hours, before adding any reserve.",
  },
  "ac-impedance": {
    prompt:
      "Frequency doubles. An ideal coil and capacitor each started with 40 ohms of reactance magnitude. What happens?",
    solution:
      "The coil rises to 80 ohms and the capacitor falls to 20. Their opposite responses let a circuit select frequencies.",
  },
  "passive-parts": {
    prompt:
      "A potentiometer has 10,000 ohms end to end. Its slider sits at the electrical midpoint. What resistance is there to each end?",
    solution:
      "The two parts each measure 5,000 ohms in an isolated ideal example. The end-to-end resistance stays fixed while moving the slider changes the split.",
  },
  semiconductors: {
    prompt:
      "An amplifier accepts 1 milliwatt and delivers 10 milliwatts. Where did the other 9 milliwatts come from?",
    solution:
      "The supply provided the extra energy. A transistor controls the energy flow. A tenfold power increase corresponds to 10 dB of gain.",
  },
  "schematic-reading": {
    prompt:
      "Two lines cross without a junction dot on a drawing that uses dots for connections. Can current change paths there?",
    solution:
      "No. Under that drawing convention the lines cross without contact. Check the symbol key first, then follow each path independently.",
  },
  "figure-one": {
    prompt:
      "Cover component 1 in T-1. Can you trace the supply and lamp path without passing through it?",
    solution:
      "Yes. Trace 4 through 3 and the conducting path of 2 to the return. Component 1 belongs to the separate base-control path.",
  },
  "figure-pair": {
    prompt:
      "Compare the arrows at T-2 component 8 and T-3 component 2. Do they mean the same thing?",
    solution:
      "The pair leaving the diode in T-2 represents emitted light. The arrow crossing the capacitor in T-3 means its value can be adjusted.",
  },
  "meter-placement": {
    prompt:
      "A sketch shows an ammeter directly across a battery. What is the flaw?",
    solution:
      "A current input has very low resistance and could short the source. On paper, break the branch and put the ammeter in series. Leave real equipment disconnected.",
  },
  "antenna-length": {
    prompt:
      "At 100 MHz, what are the free-space half-wave and quarter-wave lengths?",
    solution:
      "Divide 300 by 100 to get three meters. Half is 1.5 meters and a quarter is 0.75 meter. These are starting estimates before physical effects.",
  },
  "antenna-pattern": {
    prompt:
      "A dipole runs north to south. Which way would you expect stronger reception of a distant horizontal signal, east or along the wire?",
    solution:
      "East is broadside to the dipole. An ideal half-wave pattern is weak off the ends. Surroundings can distort the real pattern.",
  },
  "line-loss": {
    prompt:
      "A cable specification says 6 dB loss per 100 feet at your frequency. Estimate loss for 50 feet.",
    solution:
      "For the same line and frequency, halve the length and the loss in dB halves to 3 dB. About half the input power reaches a matched load.",
  },
  "standing-waves": {
    prompt:
      "A dummy load and an antenna both show 1 to 1. Does that prove equal radiation?",
    solution:
      "Both look matched at the measurement point. The dummy load deliberately turns energy into heat. A match tells you how much reflects, not how much radiates.",
  },
  "review-station": {
    prompt:
      "A known load looks good at the radio but poor at the far end of the line. Which section changed?",
    solution:
      "The second test adds the line and its connectors. Check those in the service report before blaming the antenna, which was absent from both tests.",
  },
  interference: {
    prompt:
      "A TV breaks up during local transmissions. Its neighbor on a separate feed stays clear. What evidence would help next?",
    solution:
      "Compare the two feed systems and note exact times and affected channels. One faulty shield is plausible. The comparison alone cannot rule out unwanted transmitter emissions.",
  },
  "audio-chain": {
    prompt:
      "Speech sounds clean until the loudest words. Why might another amplifier make no improvement?",
    solution:
      "Clipping or excess deviation may already have changed the waveform. More RF gain cannot reconstruct lost speech. Compare microphone level and distance first.",
  },
  "satellite-pass": {
    prompt:
      "A beacon starts above its published frequency, passes through it and ends below. What does that suggest?",
    solution:
      "The satellite approaches, passes closest and recedes. Frequency follows radial velocity. A rotating antenna would more directly explain changes in strength.",
  },
  "operating-games": {
    prompt:
      "An observer at grid point (1, 4) looks east. Another at (6, 1) looks north. Where do the bearings cross?",
    solution:
      "East keeps the second coordinate at 4. North keeps the first at 6. Their crossing is (6, 4). A third bearing helps check for reflections.",
  },
  "digital-signals": {
    prompt:
      "A team needs two voice conversations on one DMR channel. How can both fit?",
    solution:
      "The system assigns alternating time slots. Each stream uses different brief intervals on the same carrier. Both users experience a continuing conversation.",
  },
  "packet-route": {
    prompt:
      "A packet has the correct destination and a failed checksum. Can the destination alone prove the contents arrived intact?",
    solution:
      "No. The address identifies the recipient. The checksum tests integrity. On an ARQ link the receiver can request another copy.",
  },
  "stored-energy": {
    prompt:
      "Someone suggests a larger fuse because the original keeps opening. What information does each trip provide?",
    solution:
      "The protection is interrupting a possible overload. A larger fuse can leave the wiring unprotected. Stop using the device and seek qualified service.",
  },
  "site-safety": {
    prompt:
      "A drawing puts a 30-foot mast 35 feet from a power line. Would that satisfy the exam’s ten-foot fall clearance even ignoring antenna extensions?",
    solution:
      "No. The simplified drawing leaves only five feet after a fall toward the line. Reject the site. Real clearance requirements and fall paths need professional evaluation.",
  },
  "rf-exposure": {
    prompt:
      "Two constant carriers each average 5 W. One runs 20 W for a quarter of the interval and one runs continuously at 5 W. Are both sites automatically compliant?",
    solution:
      "Equal averages settle only the arithmetic. Frequency, antenna pattern, distance, accessible locations and applicable averaging rules still matter. Each installation needs its own evaluation.",
  },
  "review-field": {
    prompt:
      "A signal drifts steadily during a predicted satellite pass. Another appears nightly during a temperature inversion. Would you investigate the same path for both?",
    solution:
      "Compare the first with orbital Doppler predictions. The second suggests a tropospheric duct. Log frequency, direction and time before deciding whether any equipment change is warranted.",
  },
};
