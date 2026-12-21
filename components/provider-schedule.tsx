'use client';

import type { Resource } from '@/lib/resources';
import { useLanguage } from './language-context';

// Additive provider schedule supplied by the data workstream. Older snapshots
// lack this field and continue to render their existing source information.
type ScheduledResource = Resource & {
  schedule?: {
    status: 'published' | 'last-known';
    reviewedAt: string;
    sourceUrl: string;
    events: { start: string; end: string }[];
    closures?: [string, string][];
    reopens?: string;
  };
};

export default function ProviderSchedule({
  resource,
  stale,
}: {
  resource: ScheduledResource;
  stale: boolean;
}) {
  const { language } = useLanguage();
  const es = language === 'es';
  const schedule = resource.schedule;
  if (!schedule) return null;
  const date = new Intl.DateTimeFormat(es ? 'es-US' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
  const eastern = new Intl.DateTimeFormat(es ? 'es-US' : 'en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/New_York',
  });
  const today = new Intl.DateTimeFormat('sv-SE', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'America/New_York',
  }).format(new Date());
  const closures = (schedule.closures || []).filter(([, end]) => end >= today);
  const reopens =
    schedule.reopens && schedule.reopens >= today ? schedule.reopens : null;
  const published = !stale && schedule.status === 'published';
  const next = published
    ? schedule.events.find((event) => Date.parse(event.end) > Date.now())
    : undefined;
  return (
    <div className="provider-schedule">
      <p>
        <strong>
          {next
            ? es
              ? 'Distribución publicada'
              : 'Published distribution'
            : published
              ? es
                ? 'Horario publicado'
                : 'Published schedule'
              : es
                ? 'Último horario conocido'
                : 'Last-known schedule'}
        </strong>
        {next && (
          <>
            {' '}
            · {eastern.formatRange(
              new Date(next.start),
              new Date(next.end),
            )} ET
          </>
        )}
      </p>
      {closures.map(([start, end]) => (
        <p className="notice warning" key={start + end}>
          <strong>{es ? 'Cierre anunciado' : 'Reported closure'}</strong> ·{' '}
          {start === end
            ? date.format(new Date(start))
            : date.formatRange(new Date(start), new Date(end))}
          . {es ? 'Confirma con el proveedor.' : 'Confirm with the provider.'}
        </p>
      ))}
      {reopens && (
        <p className="supporting">
          {es ? 'Aviso de reapertura' : 'Reopening notice'} ·{' '}
          {date.format(new Date(reopens))}
        </p>
      )}
      <p className="supporting">
        {es ? 'Revisado' : 'Reviewed'}{' '}
        {date.format(new Date(schedule.reviewedAt))} ·{' '}
        <a href={schedule.sourceUrl} target="_blank" rel="noreferrer">
          {es ? 'Horario del proveedor' : 'Provider schedule'} ↗
        </a>
        {' · '}
        {es ? 'Confirma antes de ir.' : 'Confirm before visiting.'}
      </p>
    </div>
  );
}
