// The server refuses an event or an election whose dates leave the active academic semester, so a journey that
// files one "30 days from now" fails on the first day the date crosses a semester end. These helpers keep a date
// inside the semester the app actually has open. The app keeps Manila time (APP_TIMEZONE Asia/Manila) whatever
// zone the runner is in, so every bound here is a Manila wall-clock instant: the first day at 00:00 and the last
// day at 23:59.

const DAY = 86_400_000;
const MANILA = 8 * 3_600_000;

// The semester AcademicSemesterSeeder opens, worked out on the Manila calendar (June to December is semester 1,
// January to May is semester 2). Only the fallback for a database with no active semester.
export function manilaSemester(now = new Date()) {
  const manila = new Date(now.getTime() + MANILA);
  const year = manila.getUTCFullYear();
  return manila.getUTCMonth() >= 5
    ? { starts_on: `${year}-06-01`, ends_on: `${year}-12-31` }
    : { starts_on: `${year}-01-01`, ends_on: `${year}-05-31` };
}

// The bounds of the active semester, read from the API with a spec's authenticated client.
export async function activeSemester(api, now = new Date()) {
  const res = await api.get('/academic-periods/active');
  const semester = res.ok ? res.body : null;
  if (semester?.starts_on && semester?.ends_on) {
    return { starts_on: String(semester.starts_on).slice(0, 10), ends_on: String(semester.ends_on).slice(0, 10) };
  }
  return manilaSemester(now);
}

// The first and last instants of a semester, as dates.
export function semesterInstants({ starts_on: startsOn, ends_on: endsOn }) {
  return { first: new Date(`${startsOn}T00:00:00+08:00`), last: new Date(`${endsOn}T23:59:00+08:00`) };
}

// A date on the Manila calendar as YYYY-MM-DD.
export function manilaDay(date) {
  return new Date(date.getTime() + MANILA).toISOString().slice(0, 10);
}

// A date as a Manila wall-clock stamp, the form the event API takes.
export function manilaStamp(date) {
  return `${new Date(date.getTime() + MANILA).toISOString().slice(0, 16)}:00`;
}

// A calendar day offsetDays from today, kept inside the semester.
export function semesterDay(offsetDays, bounds, now = new Date()) {
  const day = manilaDay(new Date(now.getTime() + offsetDays * DAY));
  return day < bounds.starts_on ? bounds.starts_on : day > bounds.ends_on ? bounds.ends_on : day;
}

// Pulls a date that must stay in the future back to the semester's last minute.
export function capAtSemesterEnd(date, bounds) {
  return new Date(Math.min(date.getTime(), semesterInstants(bounds).last.getTime()));
}

// Lifts a date that must already have happened up to the semester's first minute.
export function floorAtSemesterStart(date, bounds) {
  return new Date(Math.max(date.getTime(), semesterInstants(bounds).first.getTime()));
}

// Fits a window inside the semester. An end that sticks out is clamped to the bound, so a window around now stays
// around now; a window that lies wholly outside is moved to the nearest edge, keeping its length.
export function fitToSemester(start, end, bounds) {
  const { first, last } = semesterInstants(bounds);
  const length = end.getTime() - start.getTime();
  if (end.getTime() < first.getTime()) return { start: first, end: new Date(Math.min(first.getTime() + length, last.getTime())) };
  if (start.getTime() > last.getTime()) return { start: new Date(Math.max(last.getTime() - length, first.getTime())), end: last };
  return {
    start: new Date(Math.max(start.getTime(), first.getTime())),
    end: new Date(Math.min(end.getTime(), last.getTime())),
  };
}
