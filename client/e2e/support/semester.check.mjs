// Run with: node --test e2e/support/semester.check.mjs
// Feeds the semester helpers fixed instants, including the ones where the runner's zone and Manila disagree about the
// date, against the bounds the app would have open at that instant, and checks every date the specs would send.
import assert from 'node:assert/strict';
import process from 'node:process';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

const helper = await import(process.env.HELPER ? pathToFileURL(process.env.HELPER).href : './semester.js');
// HELPER_LEGACY=1 drives the first version of the helper, which took the runner's clock instead of bounds.
const legacy = process.env.HELPER_LEGACY === '1';
const floor = helper.floorAtSemesterStart ?? ((date) => date);

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const SEM1 = (year) => ({ starts_on: `${year}-06-01`, ends_on: `${year}-12-31` });
const SEM2 = (year) => ({ starts_on: `${year}-01-01`, ends_on: `${year}-05-31` });

// The instant, and the bounds the seeder gives it on the Manila calendar.
const CASES = [
  ['2026-12-03T02:00Z', SEM1(2026)],
  ['2026-12-31T10:00Z', SEM1(2026)],
  ['2026-12-31T17:00Z', SEM2(2027)],
  ['2027-01-01T00:30+08:00', SEM2(2027)],
  ['2027-05-31T17:00Z', SEM1(2027)],
  ['2027-06-01T00:30+08:00', SEM1(2027)],
];

const first = (bounds) => new Date(`${bounds.starts_on}T00:00:00+08:00`);
const last = (bounds) => new Date(`${bounds.ends_on}T23:59:00+08:00`);
const third = (bounds, now) => (legacy ? now : bounds);

for (const [instant, bounds] of CASES) {
  test(`${instant}: every date a spec sends is inside ${bounds.starts_on} to ${bounds.ends_on}`, () => {
    const now = new Date(instant);
    const inside = (date, label) => {
      assert.ok(date >= first(bounds), `${label} ${date.toISOString()} is before the semester starts`);
      assert.ok(date <= last(bounds), `${label} ${date.toISOString()} is after the semester ends`);
    };

    // admin.spec.js eventWindow: a seeded event, the ongoing event and the completed one.
    for (const [startHours, durationHours] of [[24 * 20, 3], [-1, 20], [-24 * 3, 3]]) {
      const start = new Date(now.getTime() + startHours * HOUR);
      const { start: s, end: e } = helper.fitToSemester(start, new Date(start.getTime() + durationHours * HOUR), third(bounds, now));
      inside(s, `window(${startHours}, ${durationHours}) start`);
      inside(e, `window(${startHours}, ${durationHours}) end`);
      assert.ok(e > s, `window(${startHours}, ${durationHours}) ends after it starts`);
      if (startHours === -1) assert.ok(s <= now && now <= e, `the ongoing window contains now (${s.toISOString()} to ${e.toISOString()})`);
      if (startHours === -24 * 3) assert.ok(s <= now, 'the completed window has started');
    }

    // student.spec.js seedOpenElection and election-full-process.spec.js: voting opens an hour ago, closes in two days.
    const opens = floor(new Date(now.getTime() - HOUR), bounds);
    const closes = helper.capAtSemesterEnd(new Date(now.getTime() + 2 * DAY), third(bounds, now));
    inside(opens, 'voting opens');
    inside(closes, 'voting closes');
    assert.ok(opens <= now && closes > now, `voting is open now (${opens.toISOString()} to ${closes.toISOString()})`);
  });
}

// Not part of the first version, so they only run against the current helper.
if (!legacy) {
  for (const [instant, bounds] of CASES) {
    test(`${instant}: day offsets stay inside the semester and the fallback finds it`, () => {
      const now = new Date(instant);
      for (const offset of [-72, -3, 0, 6, 30, 200]) {
        const day = helper.semesterDay(offset, bounds, now);
        assert.ok(day >= bounds.starts_on && day <= bounds.ends_on, `day(${offset}) ${day} is outside the semester`);
      }
      assert.deepEqual(helper.manilaSemester(now), bounds);
    });
  }
}
