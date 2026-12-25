import { normalizedAddress, validateResource } from '../lib/data-utils.mjs';
import { validateSchedule, currentSchedule } from '../lib/pilot-schedule.mjs';

export function applyPilot(records, rows, now = Date.now()) {
  const seen = new Set(),
    addresses = new Set();
  let added = 0;
  for (const input of rows) {
    const {
      id,
      name,
      address,
      city,
      zip,
      phone,
      cost,
      hours,
      eligibility,
      notes,
      sources,
      reviewedAt,
      events,
      closures,
      reopens,
    } = input;
    const key = normalizedAddress(address);
    if (
      ![id, name, city, phone, notes].every(
        (x) => typeof x === 'string' && x.trim(),
      ) ||
      !/^\d{5}$/.test(zip) ||
      !/^\d{3}-\d{3}-\d{4}$/.test(phone) ||
      (address !== null && (typeof address !== 'string' || !key)) ||
      seen.has(id) ||
      (key && addresses.has(key)) ||
      !Array.isArray(sources) ||
      !sources.length ||
      !sources.every(
        (u) =>
          typeof u === 'string' && u.startsWith('https://') && URL.canParse(u),
      )
    )
      throw Error('Invalid or duplicate pilot location ' + id);
    seen.add(id);
    if (key) addresses.add(key);
    const schedule = validateSchedule(
      {
        status: hours || events?.length ? 'published' : 'last-known',
        sourceUrl: sources[0],
        reviewedAt,
        events,
        closures,
        reopens,
      },
      now,
    );
    const existing = records.find((r) => r.id === id);
    if (existing && existing.category !== 'Food Pantry')
      throw Error('Pilot identity conflict ' + id);
    const sameAddress =
      existing &&
      key &&
      normalizedAddress(existing.address) === key &&
      existing.zip === zip;
    const category = 'Food Pantry';
    const provenance = sources.map((source_url) => ({
      source_name: name,
      source_url,
      source_record_id: id,
      source_type: 'provider-page',
      date_imported: new Date(now).toISOString(),
      date_last_verified: reviewedAt,
      verification_scope:
        'Public provider materials reviewed together. Call to confirm service and holiday exceptions.',
      source_updated_at: null,
      resource_type: category,
    }));
    const row = {
      id,
      name,
      address,
      city,
      zip,
      phone,
      cost,
      hours,
      eligibility,
      notes,
      category,
      serviceMode: 'in-person',
      description:
        'Provider listing. Confirm requirements and availability before traveling.',
      resource_types: [category],
      services: [],
      coordinates: sameAddress ? existing.coordinates : null,
      coordinateQuality: sameAddress ? existing.coordinateQuality : null,
      provenance: [...provenance, ...(existing?.provenance ?? [])],
      conflicts: [],
      schedule,
    };
    // Preserve canonical IDs and source history, never backfill missing details from older county hours.
    for (const field of ['address', 'hours', 'phone', 'eligibility']) {
      if (existing?.[field] && existing[field] !== row[field])
        row.conflicts.push({
          field,
          alternate: existing[field],
          source_name: existing.provenance[0].source_name,
        });
    }
    row.schedule = currentSchedule(row, false, now).schedule;
    if (row.schedule.status === 'last-known') row.hours = null;
    validateResource(row);
    if (existing) Object.assign(existing, row);
    else {
      records.push(row);
      added++;
    }
  }
  return {
    locations: rows.length,
    added,
    source_links: rows.reduce((n, r) => n + r.sources.length, 0),
  };
}
