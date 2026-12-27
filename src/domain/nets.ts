export const club = "https://www.qsl.net/k8lod/";
export const stream = "https://www.broadcastify.com/listen/feed/40699";
export const zone = "America/Detroit";
export const leads = [5, 10, 15, 30, 60];
export const nets = [
  {
    id: "hara",
    name: "HARA Sunday Night Net",
    weekday: 0,
    hour: 19,
    frequency: "147.270 MHz FM",
    source: club,
    tip: "Listen for net control calling for check-ins. Count how many stations you hear and notice when they pause.",
  },
  {
    id: "friday",
    name: "Friday 10-meter net",
    weekday: 5,
    hour: 19,
    frequency: "28.396 MHz USB",
    source: club,
    tip: "Use upper sideband. Tune slowly until voices sound natural. Listen for the towns people mention.",
  },
  {
    id: "up",
    name: "Upper Peninsula Net",
    weekday: null,
    hour: 17,
    frequency: "3.920 MHz LSB",
    source: "https://mi-arpsc.org/net/UPN/",
    tip: "Use lower sideband. Try 3.921 MHz if the main frequency is quiet. Listen for stations with messages to pass.",
  },
  {
    id: "winter-2027",
    name: "HARA winter meetings",
    weekday: 6,
    hour: 15,
    dates: ["2027-01-02", "2027-02-06", "2027-03-06"],
    frequency: "In person · Negaunee",
    source: club,
    tip: "Marquette County Emergency Operations Center, 58 Forest Drive. Check the club notice before traveling. Winter dates are January 2, February 6 and March 6.",
  },
] as const;
export type Net = (typeof nets)[number];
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
// All scheduled starts are in the evening, outside the DST transition hour.
function wall(ms: number) {
  const p = Object.fromEntries(
    eastern.formatToParts(ms).map(({ type, value }) => [type, Number(value)]),
  );
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
}
export function nextNet(net: Net, now: number) {
  if ("dates" in net)
    return (
      net.dates
        .map((day) => Date.parse(day + "T15:00:00-05:00"))
        .find((start) => start + 1800000 > now) ?? Infinity
    );
  const date = new Date(wall(now));
  if (net.weekday !== null)
    date.setUTCDate(
      date.getUTCDate() + ((net.weekday - date.getUTCDay() + 7) % 7),
    );
  date.setUTCHours(net.hour, 0, 0, 0);
  // A 30-minute listening window is a suggestion, never a live signal claim.
  if (date.getTime() + 1800000 <= wall(now))
    date.setUTCDate(date.getUTCDate() + (net.weekday === null ? 1 : 7));
  const target = date.getTime();
  return target + (target - wall(target));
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
    ...("dates" in net ? ["LOCATION:58 Forest Drive\\, Negaunee MI"] : []),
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
