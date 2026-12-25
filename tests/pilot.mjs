import assert from 'node:assert/strict';
import rows from '../data/baltimore-pilot.json' with { type: 'json' };
import { applyPilot } from '../scripts/pilot-import.mjs';
import { currentSchedule, validateSchedule } from '../lib/pilot-schedule.mjs';
import { travelDirections } from '../lib/travel.mjs';
import { quality, validateResource } from '../lib/data-utils.mjs';

const resources = [];
applyPilot(resources, rows);
assert.equal(resources.length, rows.length);
for (const r of resources) {
  validateResource(r);
  for (const mode of ['walking', 'transit', 'driving']) {
    const url = travelDirections(r, mode);
    if (r.address === null) {
      assert.equal(url, null);
      assert.equal(r.coordinates, null);
      continue;
    }
    const params = new URL(url).searchParams;
    assert.equal(params.get('travelmode'), mode);
    assert.equal(
      params.get('destination'),
      [r.address, r.city, 'MD', r.zip].join(', '),
    );
    assert(!params.has('origin'));
  }
}
assert.throws(() => applyPilot([], [rows[0], rows[0]]), /duplicate/);
const time = Date.parse('2026-12-24T12:00:00-05:00');
const event = {
  start: '2026-12-24T10:00-05:00',
  end: '2026-12-24T12:00-05:00',
};
const schedule = {
  status: 'published',
  reviewedAt: '2026-12-20',
  sourceUrl: 'https://example.org/',
  events: [event],
  closures: [],
};
const row = { hours: 'Test hours', schedule };
validateSchedule(schedule, time);
for (const patch of [
  { reviewedAt: '2026-12-25' },
  { reviewedAt: '2026-02-30' },
  { sourceUrl: 'javascript:x' },
  { events: [event, event] },
  { events: [{ ...event, end: event.start }] },
  { events: [{ ...event, start: '2026-12-24T10:00-04:00' }] },
  { events: [{ ...event, start: '2026-12-24T10:00' }] },
  { closures: [['2026-12-23', '2026-12-25']] },
  { closures: [['2026-02-30', '2026-03-01']] },
])
  assert.throws(() => validateSchedule({ ...schedule, ...patch }, time));
assert.equal(currentSchedule(row, false, time - 1).schedule.events.length, 1);
assert.equal(currentSchedule(row, false, time).schedule.events.length, 0);
assert.equal(currentSchedule(row, true, time - 1).schedule.events.length, 0);
assert.equal(
  quality(currentSchedule(row, true, time)),
  'Verification recommended',
);
assert.equal(
  currentSchedule(row, false, Date.parse('2027-01-19T04:59Z')).schedule.status,
  'published',
);
assert.equal(
  currentSchedule(row, false, Date.parse('2027-01-19T05:00Z')).schedule.status,
  'last-known',
);
assert.equal(
  currentSchedule({ ...row, hours: null }, false, time).schedule.status,
  'last-known',
);
const closure = {
  ...row,
  schedule: {
    ...schedule,
    events: [],
    closures: [['2026-12-24', '2026-12-25']],
  },
};
assert.match(currentSchedule(closure, false, time).hours, /Closed/);
assert.doesNotMatch(currentSchedule(closure, false, time).hours, /Test hours/);
assert.match(
  currentSchedule(closure, false, Date.parse('2026-12-26T05:00Z')).hours,
  /Test hours/,
);
console.log(
  'Pilot schema, directions, holiday exceptions, stale and event expiry passed.',
);
