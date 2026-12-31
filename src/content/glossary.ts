// The first name is the display label. Other names are searchable inline aliases.
export const glossary: Record<
  string,
  { name: string; definition: string; aliases?: string[] }
> = {
  am: {
    name: "AM",
    aliases: ["amplitude modulation", "amplitude-modulated"],
    definition:
      "Amplitude modulation carries sound by varying the strength of a radio wave in step with the audio.",
  },
  antenna: {
    name: "Antenna",
    aliases: ["antennas"],
    definition:
      "The part of a station that converts electrical signals into radio waves and picks up radio waves on receive.",
  },
  aprs: {
    name: "APRS",
    definition:
      "Automatic Packet Reporting System. Stations exchange short reports such as locations, weather readings and messages.",
  },
  band: {
    name: "Band",
    aliases: ["bands"],
    definition:
      "A range of frequencies. The 2-meter amateur band gets its name from the approximate wavelength of its signals.",
  },
  bandwidth: {
    name: "Bandwidth",
    definition:
      "The span of frequencies occupied by a signal or passed by a filter, measured in hertz.",
  },
  carrier: {
    name: "Carrier",
    definition:
      "A radio wave that can be varied to carry information such as speech or data.",
  },
  coax: {
    name: "Coax",
    aliases: ["coaxial cable"],
    definition:
      "A cable with a center conductor surrounded by insulation and a conducting shield. It commonly connects a radio to an antenna.",
  },
  ctcss: {
    name: "CTCSS",
    definition:
      "Continuous Tone-Coded Squelch System. A low audio tone lets a receiver recognize signals it should pass to the speaker.",
  },
  cw: {
    name: "CW",
    definition:
      "Continuous wave. In amateur radio this usually means switching a carrier on and off to send Morse code.",
  },
  db: {
    name: "dB",
    aliases: ["decibel", "decibels"],
    definition:
      "A decibel compares two levels on a logarithmic scale. A gain of 3 dB roughly doubles power.",
  },
  diffraction: {
    name: "Diffraction",
    aliases: ["knife-edge diffraction"],
    definition:
      "The spreading of a wave around an edge. A signal passing a ridge can reach a receiver in the shadow behind it.",
  },
  dipole: {
    name: "Dipole",
    definition:
      "An antenna with two conducting arms. A common design has a feed point in the middle and a total length of about half a wavelength.",
  },
  doppler: {
    name: "Doppler shift",
    definition:
      "A change in the frequency you receive due to relative motion. A satellite sounds higher in frequency as it approaches and lower as it moves away.",
  },
  dtmf: {
    name: "DTMF",
    definition:
      "Dual-tone multi-frequency signaling. Each keypad button sends a pair of audio tones, often used for repeater commands.",
  },
  duplex: {
    name: "Duplex",
    definition:
      "Communication in both directions. Full duplex allows both stations to talk and listen at the same time.",
  },
  fm: {
    name: "FM",
    aliases: ["frequency modulation"],
    definition:
      "Frequency modulation. Your voice makes a radio wave’s frequency swing slightly above and below the tuned frequency. The receiver follows those changes to recover the sound.",
  },
  frequency: {
    name: "Frequency",
    aliases: ["frequencies"],
    definition:
      "How many cycles a wave completes each second. A signal at 146 MHz completes 146 million cycles per second.",
  },
  gain: {
    name: "Gain",
    definition:
      "An increase relative to a reference. Antenna gain describes how strongly an antenna concentrates energy in a particular direction.",
  },
  ghz: {
    name: "GHz",
    aliases: ["gigahertz"],
    definition:
      "Gigahertz. One GHz equals a billion cycles per second, or 1,000 MHz.",
  },
  hf: {
    name: "HF",
    aliases: ["high frequency"],
    definition:
      "High frequency covers 3 to 30 MHz. On these bands the ionosphere can return signals to Earth hundreds or thousands of miles away.",
  },
  hz: {
    name: "Hz",
    aliases: ["hertz"],
    definition: "Hertz measures frequency. One hertz is one cycle per second.",
  },
  impedance: {
    name: "Impedance",
    definition:
      "The opposition a circuit presents to alternating current, including resistance and reactance. It is measured in ohms.",
  },
  ionosphere: {
    name: "Ionosphere",
    aliases: ["ionospheric"],
    definition:
      "A region of the upper atmosphere where sunlight frees electrons from atoms and molecules. It can bend radio waves back toward Earth. Ionospheric means involving this region.",
  },
  khz: {
    name: "kHz",
    aliases: ["kilohertz"],
    definition: "Kilohertz. One kHz equals 1,000 cycles per second.",
  },
  lsb: {
    name: "LSB",
    aliases: ["lower sideband"],
    definition:
      "Lower sideband sends the part of a single-sideband signal below the carrier frequency.",
  },
  memory: {
    name: "Memory",
    aliases: ["memories", "memory channel", "memory channels"],
    definition:
      "A saved radio preset. Selecting memory 7 recalls a frequency and often other settings, such as the mode. Someone else’s memory 7 can hold a different station.",
  },
  mhz: {
    name: "MHz",
    aliases: ["megahertz"],
    definition:
      "Megahertz. One MHz equals one million cycles per second, or 1,000 kHz.",
  },
  mode: {
    name: "Mode",
    aliases: ["voice mode", "voice modes", "modes"],
    definition:
      "The method a radio uses to send or recover information. Frequency tells you where to tune. Mode tells the receiver how to turn the signal back into sound.",
  },
  modulation: {
    name: "Modulation",
    definition:
      "Changing a wave to carry information. For example, a voice can change the amplitude, frequency or phase of a carrier.",
  },
  offset: {
    name: "Offset",
    definition:
      "On a repeater, the difference between your radio’s transmit and receive frequencies.",
  },
  polarization: {
    name: "Polarization",
    definition:
      "The orientation of a radio wave’s electric field. Two upright handheld antennas usually share vertical polarization.",
  },
  propagation: {
    name: "Propagation",
    definition:
      "How a radio wave travels from one place to another. Terrain, frequency and conditions in the atmosphere can change its path.",
  },
  ptt: {
    name: "PTT",
    aliases: ["push-to-talk"],
    definition:
      "Push-to-talk. Holding this control usually switches a radio from receiving to transmitting.",
  },
  receiver: {
    name: "Receiver",
    aliases: ["receivers"],
    definition:
      "The equipment that selects an incoming radio signal and recovers its audio or data.",
  },
  repeater: {
    name: "Repeater",
    aliases: ["repeaters"],
    definition:
      "A station that receives a signal and retransmits it, usually on a different frequency. A high location can extend the range of handheld radios.",
  },
  rf: {
    name: "RF",
    aliases: ["radio frequency"],
    definition:
      "Radio frequency. This describes electrical signals and electromagnetic waves at frequencies used for radio communication.",
  },
  sideband: {
    name: "Sideband",
    aliases: ["sidebands"],
    definition:
      "A group of frequencies created when a signal carries information. In ordinary AM voice, the frequencies just above and just below the carrier each carry the whole voice.",
  },
  simplex: {
    name: "Simplex",
    definition:
      "In amateur voice operation, stations take turns transmitting and listening directly on the same frequency.",
  },
  skip: {
    name: "Skip",
    definition:
      "Long-distance reception when radio waves return to Earth from the ionosphere, sometimes passing over nearer listeners.",
  },
  squelch: {
    name: "Squelch",
    definition:
      "A receiver control that silences unwanted noise between signals. A high threshold can also silence weak stations.",
  },
  ssb: {
    name: "SSB",
    aliases: ["single sideband", "single-sideband"],
    definition:
      "Single sideband. In ordinary AM, two groups of frequencies carry the same speech. SSB sends just one of those groups, usually leaving out the steady radio wave called the carrier too. The whole voice fits in about 3 kHz.",
  },
  swr: {
    name: "SWR",
    aliases: ["standing wave ratio"],
    definition:
      "Standing wave ratio describes the impedance match between a line and its load. A reading of 1 to 1 means no reflected power.",
  },
  transceiver: {
    name: "Transceiver",
    aliases: ["transceivers"],
    definition: "A transmitter and receiver combined in one radio.",
  },
  uhf: {
    name: "UHF",
    aliases: ["ultra high frequency", "ultra-high frequency"],
    definition:
      "Ultra high frequency covers 300 MHz to 3 GHz. The 70-centimeter amateur band is in this range.",
  },
  usb: {
    name: "USB",
    aliases: ["upper sideband"],
    definition:
      "In a radio mode setting, USB means upper sideband. It sends the sideband above the carrier frequency. A USB computer port has a different meaning.",
  },
  vfo: {
    name: "VFO",
    definition:
      "Variable frequency oscillator. The VFO knob or mode lets you tune a radio directly instead of choosing a stored channel.",
  },
  vhf: {
    name: "VHF",
    aliases: ["very high frequency", "very-high frequency"],
    definition:
      "Very high frequency covers 30 to 300 MHz. The 2-meter amateur band is in this range and is often used for local voice contacts.",
  },
  vox: {
    name: "VOX",
    definition:
      "Voice-operated transmit. The radio switches to transmit when it detects audio, even without pressing the talk button.",
  },
  wavelength: {
    name: "Wavelength",
    aliases: ["wavelengths"],
    definition:
      "The distance between matching points on successive wave cycles. Higher frequencies have shorter wavelengths in the same medium.",
  },
};
