'use client';

import { useState } from 'react';
import { countLocalEvent } from '@/lib/local-events';
import { useLanguage } from './language-context';

export default function OutcomeFeedback({ kind }: { kind: 'food' | 'meal' }) {
  const { language } = useLanguage();
  const es = language === 'es';
  const [answer, setAnswer] = useState<'yes' | 'no' | null>(null);
  const [saved, setSaved] = useState(false);
  function respond(value: 'yes' | 'no') {
    setSaved(
      countLocalEvent(
        (kind + '_outcome_' + value) as
          | 'food_outcome_yes'
          | 'food_outcome_no'
          | 'meal_outcome_yes'
          | 'meal_outcome_no',
      ),
    );
    setAnswer(value);
  }
  return (
    <section className="local-feedback no-print">
      <h2>
        {kind === 'food'
          ? es
            ? '¿Encontraste ayuda alimentaria útil?'
            : 'Did you find useful food assistance?'
          : es
            ? '¿Encontraste una comida útil?'
            : 'Did you find a useful meal idea?'}
      </h2>
      <p>
        {es
          ? 'Opcional. Tu respuesta se cuenta solo en esta sesión del navegador.'
          : 'Optional. Your answer is counted only in this browser session.'}
      </p>
      {answer === null ? (
        <div className="location-actions">
          <button className="secondary" onClick={() => respond('yes')}>
            {es ? 'Sí' : 'Yes'}
          </button>
          <button className="secondary" onClick={() => respond('no')}>
            {es ? 'No' : 'No'}
          </button>
        </div>
      ) : (
        <p role="status">
          {saved
            ? es
              ? 'Gracias. Respuesta guardada en esta sesión.'
              : 'Thank you. Answer saved in this session.'
            : es
              ? 'No se pudo guardar la respuesta.'
              : 'Your answer could not be saved.'}
        </p>
      )}
    </section>
  );
}
