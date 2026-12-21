'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePlan } from './plan-context';
import { useLanguage } from './language-context';
import { recipes } from '@/lib/recipes.mjs';
import {
  resourceProvider,
  type DirectorySnapshot,
} from '@/lib/resource-provider';
import { weekDays, publishedTimes } from '@/lib/food-week.mjs';
export default function FoodWeek() {
  const { plan, setPlan } = usePlan(),
    es = useLanguage().language === 'es';
  const [now, setNow] = useState(Date.now);
  const [snapshot, setSnapshot] = useState<DirectorySnapshot>();
  const needed = plan.resources.length > 0;
  useEffect(() => {
    const controller = new AbortController();
    function refresh() {
      setNow(Date.now());
      if (needed)
        resourceProvider
          .list(controller.signal)
          .then(setSnapshot)
          .catch(() => setSnapshot(undefined));
    }
    refresh();
    const timer = setInterval(() => setNow(Date.now()), 60000);
    window.addEventListener('focus', refresh);
    return () => {
      controller.abort();
      clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [needed]);
  const days = weekDays(now);
  const format = new Intl.DateTimeFormat(es ? 'es-US' : 'en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'America/New_York',
  });
  const time = new Intl.DateTimeFormat(es ? 'es-US' : 'en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/New_York',
  });
  const label = (day: string) => format.format(Date.parse(day + 'T12:00:00Z'));
  const options = days.map((d) => (
    <option key={d} value={d}>
      {label(d)}
    </option>
  ));
  const name = (id: string) =>
    recipes.find((r) => r.id === id)!.name[es ? 'es' : 'en'];
  return (
    <section className="calm-panel workflow-section">
      <h2>{es ? 'Próximos siete días' : 'Next seven days'}</h2>
      <p>
        {es
          ? 'Hora de Maryland. Solo tú confirmas las fechas de recogida. Verifica el horario antes de salir.'
          : 'Maryland time. Only you confirm pickup dates. Check hours before leaving.'}
      </p>
      <div className="no-print">
        <div className="location-actions">
          <Link className="secondary" href="/meals">
            {es ? 'Guardar recetas' : 'Save recipes'}
          </Link>
          <Link className="secondary" href="/find-food">
            {es ? 'Guardar lugares' : 'Save locations'}
          </Link>
        </div>
        {plan.meals.map((m) => (
          <label className="stack-label" key={m.recipeId}>
            {name(m.recipeId)}
            <select
              value={days.includes(m.day ?? '') ? m.day : ''}
              onChange={(e) => {
                const day = e.target.value;
                setPlan((p) => ({
                  ...p,
                  meals: p.meals.map((x) =>
                    x.recipeId === m.recipeId ? { ...x, day } : x,
                  ),
                }));
              }}
            >
              <option value="">{es ? 'Sin fecha' : 'Unscheduled'}</option>
              {options}
            </select>
          </label>
        ))}
        {plan.resources
          .filter((r) => r.serviceMode === 'in-person')
          .map((r) => {
            const events = publishedTimes(snapshot, r.id, now);
            return (
              <div key={r.id}>
                <h3>{r.name}</h3>
                <p>
                  {events.length
                    ? es
                      ? 'Horario publicado, llama primero'
                      : 'Published times, call first'
                    : es
                      ? 'Sin horario actualizado. Contacta al proveedor.'
                      : 'No current times available. Contact the provider.'}
                </p>
                {events.map((event: { start: string; end: string }) => (
                  <p key={event.start}>
                    {format.format(Date.parse(event.start))} ·{' '}
                    {time.format(Date.parse(event.start))} –{' '}
                    {time.format(Date.parse(event.end))}
                  </p>
                ))}
                <label className="stack-label">
                  {es
                    ? 'Confirmé la recogida con el proveedor'
                    : 'I confirmed pickup with the provider'}
                  <select
                    value={
                      days.includes(r.confirmedPickup ?? '')
                        ? r.confirmedPickup
                        : ''
                    }
                    onChange={(e) => {
                      const confirmedPickup = e.target.value;
                      setPlan((p) => ({
                        ...p,
                        resources: p.resources.map((x) =>
                          x.id === r.id ? { ...x, confirmedPickup } : x,
                        ),
                      }));
                    }}
                  >
                    <option value="">
                      {es ? 'Sin confirmar' : 'Unconfirmed'}
                    </option>
                    {options}
                  </select>
                </label>
              </div>
            );
          })}
      </div>
      {days.map((day) => (
        <p key={day}>
          <strong>{label(day)}</strong> ·{' '}
          {[
            ...plan.resources
              .filter(
                (r) =>
                  r.serviceMode === 'in-person' && r.confirmedPickup === day,
              )
              .map(
                (r) =>
                  (es
                    ? 'Recogida confirmada por ti en '
                    : 'You confirmed pickup at ') + r.name,
              ),
            ...plan.meals
              .filter((m) => m.day === day)
              .map((m) => name(m.recipeId) + ' × ' + m.servings),
          ].join(' · ') || '__________'}
        </p>
      ))}
    </section>
  );
}
