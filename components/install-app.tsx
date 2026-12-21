'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from './language-context';

type InstallPrompt = Event & { prompt: () => Promise<unknown>; userChoice: Promise<{ outcome: string }> };

export default function InstallApp() {
  const es = useLanguage().language === 'es';
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    const handlePrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    };
    const handleInstall = () => { setInstalled(true); setPrompt(null); };
    setInstalled(matchMedia('(display-mode: standalone)').matches);
    window.addEventListener('beforeinstallprompt', handlePrompt);
    window.addEventListener('appinstalled', handleInstall);
    return () => {
      window.removeEventListener('beforeinstallprompt', handlePrompt);
      window.removeEventListener('appinstalled', handleInstall);
    };
  }, []);
  async function install() {
    if (!prompt) return;
    try {
      await prompt.prompt();
      const result = await prompt.userChoice;
      if (result.outcome === 'accepted') setInstalled(true);
    } finally { setPrompt(null); }
  }
  if (installed) return null;
  return (
    <details className="advanced-filters">
      <summary>{es ? 'Instala FreshRoute en tu teléfono' : 'Install FreshRoute on your phone'}</summary>
      {prompt && <button type="button" className="primary" onClick={install}>{es ? 'Instalar FreshRoute' : 'Install FreshRoute'}</button>}
      <p className="supporting">{es ? 'iPhone: abre el menú Compartir y elige Añadir a pantalla de inicio. Android: abre el menú del navegador y elige Instalar aplicación o Añadir a pantalla de inicio.' : 'iPhone: open the Share menu and choose Add to Home Screen. Android: open the browser menu and choose Install app or Add to Home screen.'}</p>
      <p className="supporting">{es ? 'Necesitas internet para consultar información alimentaria actualizada.' : 'You need internet access to check current food information.'}</p>
    </details>
  );
}
