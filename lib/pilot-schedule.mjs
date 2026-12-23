const eastern = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/New_York',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
export const localDay = (now) => eastern.format(now).slice(0, 10);
const validDay = (d) =>
  typeof d === 'string' &&
  /^\d{4}-\d\d-\d\d$/.test(d) &&
  Number.isFinite(Date.parse(d)) &&
  new Date(d).toISOString().slice(0, 10) === d;
const validTime = (s) =>
  typeof s === 'string' &&
  /^\d{4}-\d\d-\d\dT\d\d:\d\d-0[45]:00$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  eastern.format(Date.parse(s)).replace(' ', 'T') === s.slice(0, 16);

export function validateSchedule(s, now = Date.now()) {
  if (
    !validDay(s.reviewedAt) ||
    s.reviewedAt > localDay(now) ||
    !['published', 'last-known'].includes(s.status) ||
    !Array.isArray(s.events) ||
    !Array.isArray(s.closures) ||
    (s.reopens !== undefined && !validDay(s.reopens)) ||
    typeof s.sourceUrl !== 'string' ||
    !s.sourceUrl.startsWith('https://') ||
    !URL.canParse(s.sourceUrl)
  )
    throw Error('Invalid schedule or review date');
  for (const range of s.closures) {
    if (
      !Array.isArray(range) ||
      range.length !== 2 ||
      !range.every(validDay) ||
      range[0] > range[1]
    )
      throw Error('Invalid closure');
  }
  const closed = (day) =>
    s.closures.some(([from, to]) => from <= day && day <= to);
  if (s.reopens && closed(s.reopens)) throw Error('Reopening during closure');
  let lastEnd = -Infinity;
  for (const { start, end } of s.events) {
    if (
      !validTime(start) ||
      !validTime(end) ||
      start.slice(0, 10) !== end.slice(0, 10) ||
      Date.parse(start) < lastEnd ||
      Date.parse(end) <= Date.parse(start) ||
      closed(start.slice(0, 10))
    )
      throw Error('Invalid, overlapping or closed distribution window');
    lastEnd = Date.parse(end);
  }
  return s;
}

// The government refresh clock cannot renew a provider review.
export function currentSchedule(row, stale = false, now = Date.now()) {
  if (!row.schedule) {
    if (
      !stale ||
      (!row.hours && !row.conflicts?.some((c) => c.field === 'hours'))
    )
      return row;
    return {
      ...row,
      hours: null,
      conflicts: (row.conflicts ?? []).filter((c) => c.field !== 'hours'),
    };
  }
  const s = row.schedule;
  const today = localDay(now);
  const expiredOnly =
    !row.hours && !s.events.some((e) => Date.parse(e.end) > now);
  const old =
    expiredOnly ||
    stale ||
    s.status === 'last-known' ||
    s.reviewedAt > today ||
    Date.parse(today) - Date.parse(s.reviewedAt) >= 30 * 86400000;
  const closures = s.closures.filter(([, to]) => to >= today);
  const active = closures.some(([from]) => from <= today);
  const reopens = s.reopens >= today ? s.reopens : undefined;
  const events = old ? [] : s.events.filter((e) => Date.parse(e.end) > now);
  const notice = closures
    .map(([a, b]) => 'Closed ' + a + ' through ' + b + '.')
    .join(' ');
  const hours = old
    ? (active ? notice + ' ' : '') +
      'Last-known listing. Check the provider page or call before travel.'
    : [
        notice,
        reopens ? 'Reopening notice: ' + reopens + '.' : '',
        !active && row.hours ? 'Published: ' + row.hours + '.' : '',
        'Call first.',
      ]
        .filter(Boolean)
        .join(' ');
  return {
    ...row,
    conflicts:
      old || active
        ? (row.conflicts?.filter((c) => c.field !== 'hours') ?? [])
        : row.conflicts,
    hours,
    schedule: {
      ...s,
      closures,
      reopens,
      events,
      status: old ? 'last-known' : 'published',
    },
  };
}
