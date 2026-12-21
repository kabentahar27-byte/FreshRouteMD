import { phoneKey } from './data-utils.mjs';

export function callUrl(phone) {
  const digits = phoneKey(phone);
  return /^\d{10}$/.test(digits) ? 'tel:' + digits : null;
}

export function publicSource(p, es = false) {
  const url = new URL(p.source_url);
  if (
    /\/arcgis\/rest\//i.test(url.pathname) ||
    url.hostname.endsWith('.arcgis.com')
  ) {
    return p.resource_type === 'SNAP-Authorized Retailer'
      ? {
          href: 'https://dhs.maryland.gov/supplemental-nutrition-assistance-program/',
          label: es
            ? 'Información de SNAP en Maryland'
            : 'Maryland SNAP information',
        }
      : {
          href: 'https://mdfoodbank.org/find-food/',
          label: es
            ? 'Buscar otros lugares en Maryland Food Bank'
            : 'Find other locations at Maryland Food Bank',
        };
  }
  return {
    href: p.source_url,
    label:
      url.hostname === 'mdfoodbank.org'
        ? 'Maryland Food Bank'
        : es
          ? 'Sitio oficial'
          : 'Official website',
  };
}

export function contactPage(r, es = false) {
  if (
    r.zip === '21234' &&
    /^8801 harford/i.test(r.address || '') &&
    /ursula/i.test(r.name)
  )
    return {
      href: 'https://www.stursulaparish.org/food-pantry.html',
      label: es ? 'Página de la despensa' : 'Pantry website',
    };
  return publicSource(r.provenance[0], es);
}
