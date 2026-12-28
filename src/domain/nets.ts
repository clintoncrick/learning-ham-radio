export const club = "https://www.qsl.net/k8lod/";
export const stream = "https://www.broadcastify.com/listen/feed/40699";
export const zone = "America/Detroit";
export const leads = [5, 10, 15, 30, 60];
const schoolcraft = "https://www.scararadio.org/";
const keweenaw = "https://kcra-mi.net/";
export const delta = "https://k8pl.org/call-nets/";
export const receiverMap = "https://www.receiverbook.de/map";
export const linked = [
  ["Marquette", "147.270"],
  ["Marquette hub", "443.450"],
  ["Ely Township", "146.820"],
  ["Gwinn", "146.640"],
  ["Wetmore", "145.410"],
  ["Grand Marais", "147.195"],
] as const;
export type Net = {
  id: string;
  name: string;
  hour: number;
  minute?: number;
  frequency: string;
  source: string;
  tip: string;
  area: "Marquette" | "Central U.P." | "Copper Country" | "Upper Peninsula";
} & (
  | { kind: "FM" | "HF"; weekday: number | null; approximate?: boolean }
  | { kind: "Meeting"; dates: string[]; location: string }
);
export const nets: Net[] = [
  {
    id: "hara",
    area: "Marquette",
    kind: "FM",
    name: "HARA Sunday Night Net",
    weekday: 0,
    hour: 19,
    frequency: "147.270 MHz FM",
    source: club,
    tip: "Listen for net control calling for check-ins. Count how many stations you hear and notice when they pause.",
  },
  {
    id: "friday",
    area: "Marquette",
    kind: "HF",
    name: "Friday 10-meter net",
    weekday: 5,
    hour: 19,
    frequency: "28.396 MHz USB",
    source: club,
    tip: "Use upper sideband. Tune slowly until voices sound natural. Listen for the towns people mention.",
  },
  {
    id: "up",
    area: "Upper Peninsula",
    kind: "HF",
    name: "Upper Peninsula Net",
    weekday: null,
    hour: 17,
    frequency: "3.920 MHz LSB",
    source: "https://mi-arpsc.org/net/UPN/",
    tip: "Use lower sideband. Try 3.921 MHz if the main frequency is quiet. Listen for stations with messages to pass.",
  },
  {
    id: "winter-2027",
    area: "Marquette",
    kind: "Meeting",
    location: "58 Forest Drive, Negaunee MI",
    name: "HARA winter meetings",
    hour: 15,
    dates: ["2027-01-02", "2027-02-06", "2027-03-06"],
    frequency: "In person · Negaunee",
    source: club,
    tip: "Marquette County Emergency Operations Center, 58 Forest Drive. Check the club notice before traveling. Winter dates are January 2, February 6 and March 6.",
  },
  {
    id: "scara",
    name: "Schoolcraft County club net",
    area: "Central U.P.",
    kind: "FM",
    weekday: 2,
    hour: 19,
    frequency: "146.700 MHz FM",
    source: schoolcraft,
    tip: "Around Manistique, listen for club news. Notice how the operator running the net invites each station to speak.",
  },
  {
    id: "district-8",
    name: "District 8 HF net",
    area: "Central U.P.",
    kind: "HF",
    weekday: 2,
    hour: 19,
    minute: 30,
    frequency: "3.900 MHz LSB",
    source: schoolcraft,
    tip: "Try 3.910 MHz LSB too. Compare how the stations sound with the earlier Schoolcraft FM net.",
  },
  {
    id: "cupan",
    name: "Central Upper Peninsula ARES Net",
    area: "Central U.P.",
    kind: "FM",
    weekday: 4,
    hour: 19,
    frequency: "146.700 MHz FM",
    source: schoolcraft,
    tip: "Use the same frequency as Tuesday’s Schoolcraft net. Listen for how operators organize emergency preparedness practice.",
  },
  {
    id: "delta",
    name: "Delta County ARES Net",
    area: "Central U.P.",
    kind: "FM",
    weekday: 0,
    hour: 19,
    frequency: "147.150 MHz FM",
    source: delta,
    tip: "Near Escanaba, try this local net at the same time as Marquette’s Sunday net. The Marquette feed covers a different repeater.",
  },
  {
    id: "houghton",
    name: "Houghton County ARES Net",
    area: "Copper Country",
    kind: "FM",
    weekday: 3,
    hour: 20,
    frequency: "146.880 MHz FM",
    source: "https://ccraa.net/",
    tip: "Listen for the opening announcement and the order of check-ins. Stay tuned for directions about the next county net.",
  },
  {
    id: "ontonagon",
    name: "Ontonagon County ARES Net",
    area: "Copper Country",
    kind: "FM",
    weekday: 3,
    hour: 20,
    minute: 30,
    approximate: true,
    frequency: "146.670 MHz FM",
    source: "https://ccraa.net/",
    tip: "The club lists an approximate 8:30–8:45 PM Eastern start. Alerts use the beginning of that window.",
  },
  {
    id: "keweenaw",
    name: "Keweenaw ARES and Skywarn",
    area: "Copper Country",
    kind: "FM",
    weekday: 5,
    hour: 21,
    frequency: "147.315 MHz FM",
    source: keweenaw,
    tip: "Listen to the Calumet repeater. The weather spotter net follows ARES on the same channel.",
  },
  {
    id: "rag-chew",
    name: "Copper Country Saturday Rag Chew",
    area: "Copper Country",
    kind: "HF",
    weekday: 6,
    hour: 9,
    frequency: "3.812 MHz LSB",
    source: keweenaw,
    tip: "A rag chew is a casual conversation. Listen for how operators pass the conversation to the next person.",
  },
];
export function recurrence(net: Net) {
  if (net.kind === "Meeting") return "Winter dates";
  return net.weekday === null
    ? "Daily"
    : [
        "Sundays",
        "Mondays",
        "Tuesdays",
        "Wednesdays",
        "Thursdays",
        "Fridays",
        "Saturdays",
      ][net.weekday];
}
const eastern = new Intl.DateTimeFormat("en-US", {
  timeZone: zone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
// Represent Marquette wall time on a UTC calendar for weekday arithmetic.
// These daytime and evening starts fall outside the DST transition hour.
function wall(ms: number) {
  const p = Object.fromEntries(
    eastern.formatToParts(ms).map(({ type, value }) => [type, Number(value)]),
  );
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
}
function instant(target: number) {
  const estimate = target + (target - wall(target));
  return estimate + (target - wall(estimate));
}
export function nextNet(net: Net, now: number) {
  if (net.kind === "Meeting")
    return (
      net.dates
        .map((day) =>
          instant(
            Date.parse(day + "T00:00:00Z") +
              (net.hour * 60 + (net.minute ?? 0)) * 60000,
          ),
        )
        .find((start) => start + 1800000 > now) ?? Infinity
    );
  const date = new Date(wall(now));
  if (net.weekday !== null)
    date.setUTCDate(
      date.getUTCDate() + ((net.weekday - date.getUTCDay() + 7) % 7),
    );
  date.setUTCHours(net.hour, net.minute ?? 0, 0, 0);
  // A 30-minute listening window is a suggestion, never a live signal claim.
  if (date.getTime() + 1800000 <= wall(now))
    date.setUTCDate(date.getUTCDate() + (net.weekday === null ? 1 : 7));
  return instant(date.getTime());
}
export function calendar(net: Net, start: number, lead = 10) {
  const utc = (ms: number) =>
    new Date(ms).toISOString().replace(/[-:]/g, "").replace(".000Z", "Z");
  const link = net.id === "hara" ? stream : net.source;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Learning Ham Radio//Local//EN",
    "BEGIN:VEVENT",
    "UID:" + net.id + "-" + utc(start) + "@learning-ham-radio",
    "DTSTAMP:" + utc(Date.now()),
    "DTSTART:" + utc(start),
    "DTEND:" + utc(start + 1800000),
    "SUMMARY:" + net.name,
    "DESCRIPTION:" + net.frequency + "\\n" + link,
    ...(net.kind === "Meeting"
      ? ["LOCATION:" + net.location.replaceAll(",", "\\,")]
      : []),
    "URL:" + link,
    "BEGIN:VALARM",
    "TRIGGER:-PT" + lead + "M",
    "ACTION:DISPLAY",
    "DESCRIPTION:" + net.name,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  return (
    "data:text/calendar;charset=utf-8," +
    encodeURIComponent(
      lines
        .map((line) => line.replace(/(.{74})(?=.)/g, "$1\r\n "))
        .join("\r\n"),
    )
  );
}
