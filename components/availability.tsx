'use client';
import { useState } from 'react';
import type { Resource, Provenance } from '@/lib/resources';
import { callUrl, contactPage, publicSource } from '@/lib/public-contact.mjs';
import { useLanguage } from './language-context';

export function ReadableSource({ source }: { source: Provenance }) {
  const { language } = useLanguage();
  const link = publicSource(source, language === 'es');
  return (
    <>
      {source.source_name} ·{' '}
      <a
        className="underlined"
        href={link.href}
        target="_blank"
        rel="noreferrer"
      >
        {link.label} ↗
      </a>
    </>
  );
}

export function Availability({ resource: r }: { resource: Resource }) {
  const { language } = useLanguage();
  const es = language === 'es';
  const [item, setItem] = useState('');
  const call = callUrl(r.phone);
  const page = contactPage(r, es);
  const search =
    'https://www.google.com/search?q=' +
    encodeURIComponent(
      [r.name, r.address, r.city, 'MD', r.zip].filter(Boolean).join(' '),
    );
  return (
    <section>
      <h3>{es ? 'Consultar disponibilidad' : 'Check availability'}</h3>
      <p>
        {es
          ? 'No hay datos de existencias en tiempo real. Confirma antes de ir.'
          : 'This location does not share live inventory with FreshRoute. Confirm before you travel.'}
      </p>
      <p>
        <a
          className="underlined"
          href={page.href}
          target="_blank"
          rel="noreferrer"
        >
          {page.label} ↗
        </a>
      </p>
      {!call && (
        <p>
          <a
            className="underlined"
            href={search}
            target="_blank"
            rel="noreferrer"
          >
            {es
              ? 'Buscar el sitio o teléfono del lugar'
              : 'Look up this location’s website or phone'}{' '}
            ↗
          </a>
        </p>
      )}
      <label>
        {es ? '¿Qué necesitas? (opcional)' : 'What do you need? (optional)'}
        <input
          style={{
            display: 'block',
            width: '100%',
            padding: '0.65rem',
            border: '1px solid currentColor',
            borderRadius: 8,
            background: 'transparent',
          }}
          value={item}
          maxLength={80}
          onChange={(e) => setItem(e.target.value)}
          placeholder={es ? 'Por ejemplo, arroz' : 'For example, rice'}
        />
      </label>
      {item.trim() && (
        <p>
          <a
            className="underlined"
            target="_blank"
            rel="noreferrer"
            href={search + encodeURIComponent(' ' + item.trim())}
          >
            {es
              ? 'Buscar el artículo y el lugar en Google'
              : 'Search Google for this item and location'}{' '}
            ↗
          </a>
          <br />
          {es
            ? 'Los resultados no confirman existencias.'
            : 'Search results cannot confirm current stock.'}
        </p>
      )}
      <p style={{ overflowWrap: 'anywhere' }} aria-live="polite">
        {es ? 'Pregunta por teléfono' : 'Ask by phone'} · “
        {es
          ? '¿Tienen ' +
            (item.trim() || 'alimentos') +
            ' hoy? ¿Cuándo puedo pasar? ¿Necesito cita?'
          : 'Do you have ' +
            (item.trim() || 'food') +
            ' available today? When can I pick it up? Do I need an appointment?'}
        ”
      </p>
      {call ? (
        <a className="primary" href={call}>
          {es ? 'Llamar' : 'Call'} {r.phone}
        </a>
      ) : (
        <a className="secondary" href="tel:211">
          {es
            ? 'Llamar al 211 para otras opciones'
            : 'Call 211 for other options'}
        </a>
      )}
    </section>
  );
}
