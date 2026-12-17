/** Minutes `timeZone` is ahead of UTC at `date`. */
export function zoneOffsetMinutes(date: Date, timeZone: string) {
  const part = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" })
    .formatToParts(date)
    .find((x) => x.type === "timeZoneName")?.value;
  const m = part?.match(/([+-])(\d+):?(\d+)?/);
  return m ? (m[1] === "-" ? -1 : 1) * (+m[2] * 60 + +(m[3] || 0)) : 0;
}

/** The instant of `hh:mm` on `day`'s calendar date, in `timeZone`. */
export function zonedSlot(day: Date, hhmm: string, timeZone: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const utc = Date.UTC(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
  return new Date(utc - zoneOffsetMinutes(new Date(utc), timeZone) * 60000);
}

/** The next `count` weekdays, starting tomorrow. */
export function nextWeekdays(count: number) {
  const days: Date[] = [];
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  while (days.length < count) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() % 6) days.push(new Date(d));
  }
  return days;
}
