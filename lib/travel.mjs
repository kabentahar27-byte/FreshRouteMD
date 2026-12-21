import { directionsUrl, filterResources } from './data-utils.mjs';
export const travelModes = [
  ['unspecified', 'Not specified', 'Sin especificar'],
  ['walking', 'Walking', 'A pie'],
  ['bicycling', 'Bicycle', 'Bicicleta'],
  ['transit', 'Public transportation', 'Transporte público'],
  ['driving', 'Car or ride', 'Automóvil o transporte de otra persona'],
];
export function travelDirections(resource, mode) {
  const raw = directionsUrl(resource);
  if (!raw) return null;
  const u = new URL(raw);
  if (travelModes.some((m) => m[0] === mode) && mode !== 'unspecified')
    u.searchParams.set('travelmode', mode);
  return u.href;
}
export function relevantResources(rows, filters, excluded = []) {
  const category = filters.category;
  const paidTypes = [
    'SNAP-Authorized Retailer',
    'Grocery Store',
    'Farmers Market',
  ];
  const grouped =
    category === 'Free food assistance' || category === 'Paid retailers';
  const candidates = grouped
    ? rows.filter((resource) => {
        const hasPaidType = resource.resource_types.some((type) =>
          paidTypes.includes(type),
        );
        const hasAssistanceType = resource.resource_types.some(
          (type) => !paidTypes.includes(type),
        );
        return category === 'Paid retailers' ? hasPaidType : hasAssistanceType;
      })
    : rows;
  return filterResources(
    candidates,
    grouped ? { ...filters, category: 'All resources' } : filters,
  ).filter((r) => !excluded.includes(r.id));
}
