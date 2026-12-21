const zone = 'America/New_York';
export function weekDays(now) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (k) => parts.find((p) => p.type === k).value;
  const start = Date.parse(
    get('year') + '-' + get('month') + '-' + get('day') + 'T12:00:00Z',
  );
  return Array.from({ length: 7 }, (_, i) =>
    new Date(start + i * 86400000).toISOString().slice(0, 10),
  );
}
export function publishedTimes(snapshot, id, now) {
  const age = now - Date.parse(snapshot?.imported_at);
  if (snapshot?.stale || !(age >= 0 && age <= 7200000)) return [];
  const schedule = snapshot.resources.find((r) => r.id === id)?.schedule;
  if (schedule?.status !== 'published' || !Array.isArray(schedule.events))
    return [];
  const days = weekDays(now);
  const reviewed = Date.parse(days[0]) - Date.parse(schedule.reviewedAt);
  if (
    !(reviewed >= 0 && reviewed < 30 * 86400000) ||
    !Array.isArray(schedule.closures)
  )
    return [];
  return schedule.events
    .filter(
      (e) =>
        e &&
        typeof e.start === 'string' &&
        typeof e.end === 'string' &&
        Date.parse(e.start) > now &&
        Date.parse(e.end) > Date.parse(e.start) &&
        days.includes(weekDays(Date.parse(e.start))[0]) &&
        !schedule.closures.some(
          ([from, to]) =>
            from <= weekDays(Date.parse(e.start))[0] &&
            to >= weekDays(Date.parse(e.start))[0],
        ),
    )
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
}
