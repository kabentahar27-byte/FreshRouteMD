import rows from '../data/baltimore-pilot.json' with { type: 'json' };
import { foodFallbacks } from '../lib/food-fallbacks.mjs';

import { localDay } from '../lib/pilot-schedule.mjs';
const today = Date.parse(localDay(Date.now()));
for (const row of rows) {
  const age = (today - Date.parse(row.reviewedAt)) / 86400000;
  if (!Number.isFinite(age) || age < 0 || age >= 30) {
    console.error('REVIEW', row.name, row.reviewedAt);
    process.exitCode = 1;
  }
}
const urls = new Set([
  ...rows.flatMap((r) => r.sources),
  ...Object.values(foodFallbacks),
]);
// Check for meaningful schedule text even on a 200 response (e.g. bot pages).
const markers = {
  'ymaryland.org/communityhealth/freshmart': ['parkville', '5:30pm', '7:30pm'],
  'communitycrisiscenterinc.org': ['saturday', '410-526-7111'],
  'journeychurchag.com': ['appointment', '9am-1pm'],
  'rumcweb.org': ['8:30 am', '10:30 am'],
  'shmstr.org': ['2903 dunleer', '1727 lynch'],
  'sweshelps.org': ['11:30', 'shelbourne'],
  'www.ccbcmd.edu/Student-Life': ['8:30', '4:30', 'dundalk'],
  'www.actcserves.org': ['116 w', 'groceries'],
  'www.canconnects.org/food-pantry': ['10:45', '2:45'],
  'bncfoodbank.org/food-bank': ['443-791-9364', 'wednesday', 'registered'],
  'deafshalomzone.org/about-us': ['food door', 'friday', 'sunday'],
  'deafshalomzone.org/contact-us': ['food door', 'friday', 'community meal'],
  'holy-nativity.com/outreach': ['holy nativity food pantry', 'tuesdays', '410'],
  'christusvictoronline.org': ['668-8089', 'harford road'],
};
async function check(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(25000) });
    if (!res.ok || !res.url.startsWith('https:'))
      throw Error('HTTP ' + res.status);
    if (url.endsWith('.png')) {
      if (!res.headers.get('content-type')?.startsWith('image/'))
        throw Error('Missing graphic');
      await res.body.cancel();
    } else {
      const body = (await res.text())
        .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;|\s+/g, ' ')
        .replace(/\s+/g, ' ')
        .toLowerCase();
      const terms =
        Object.entries(markers).find(([key]) => url.includes(key))?.[1] ?? [];
      if (
        body.trim().length < 150 ||
        /just a moment\.\.\.|verify you are human/.test(body) ||
        terms.some((t) => !body.includes(t))
      )
        throw Error('Review content or schedule change');
    }
    console.log('OK', url);
  } catch (e) {
    console.error('REVIEW', url, e.cause?.code ?? e.message);
    process.exitCode = 1;
  }
}
const queue = [...urls];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (queue.length) await check(queue.shift());
  }),
);
