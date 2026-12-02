// The server refuses an event or an election whose dates leave the active academic semester, so a journey that
// files one "30 days from now" fails on the first day the date crosses a semester end. The seeded semester follows
// AcademicSemesterSeeder: June to December is semester 1, January to May is semester 2. These helpers keep a date
// inside it, mirroring that rule, with a day to spare so the runner's and the app's time zones cannot disagree.

const DAY = 86_400_000;

// The seeded active semester's first and last day, as local midnights.
export function semesterBounds(now = new Date()) {
  const year = now.getFullYear();
  return now.getMonth() >= 5
    ? { first: new Date(year, 5, 1), last: new Date(year, 11, 31) }
    : { first: new Date(year, 0, 1), last: new Date(year, 4, 31) };
}

// Shifts a window (or a single date, when end is omitted) so it lies a day inside the semester; a window already inside
// it comes back unchanged.
export function fitToSemester(start, end = start, now = new Date()) {
  const { first, last } = semesterBounds(now);
  const lowest = first.getTime() + DAY;
  const highest = last.getTime() - DAY + (DAY - 60_000);
  let shift = 0;
  if (end.getTime() > highest) shift = highest - end.getTime();
  if (start.getTime() + shift < lowest) shift = lowest - start.getTime();
  return { start: new Date(start.getTime() + shift), end: new Date(end.getTime() + shift) };
}

// Pulls a date that must stay in the future back to the semester's last day at noon, in either time zone.
export function capAtSemesterEnd(date, now = new Date()) {
  const cap = semesterBounds(now).last.getTime() + DAY / 2;
  return new Date(Math.min(date.getTime(), cap));
}
