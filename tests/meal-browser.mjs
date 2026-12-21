// Run after build:pages with playwright-core available and Edge installed.
import { preview } from 'vite';
import assert from 'node:assert/strict';
import { weekDays } from '../lib/food-week.mjs';
import { PLAN_KEY } from '../lib/plan-model.mjs';
const { chromium } = await import(
  process.env.MEAL_BROWSER_MODULE || 'playwright-core'
);
const server = await preview({
  configFile: 'vite.pages.config.ts',
  preview: { host: '127.0.0.1', port: 4287 },
});
let browser;
try {
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const base = server.resolvedUrls.local[0];
  for (const width of [390, 1280]) {
    // The schedule fixture uses request interception. The PWA is exercised
    // separately in pages-pwa.mjs, with service workers enabled.
    const page = await browser.newPage({ viewport: { width, height: 850 }, serviceWorkers: 'block' });
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.setDefaultTimeout(5000);
    const go = async (path) => {
      await page.goto(base + path + '/');
      await page.waitForSelector('main h1');
    };
    const fits = async () =>
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        page.url(),
      );
    await go('meals');
    await page.locator('.ingredient-options input').first().check();
    await page.locator('.ingredient-options input').nth(1).check();
    await page.locator('.ingredient-setup select').selectOption('microwave');
    await fits();
    await page.getByRole('button', { name: /^Show recipes/ }).click();
    await page.locator('.recipe-row button').first().click();
    const dialog = page.locator('dialog');
    assert.equal(await dialog.locator('select').inputValue(), 'microwave');
    assert.ok(await dialog.locator('.primary').isDisabled());
    await dialog.locator('input[type=checkbox]').check();
    await dialog.locator('.primary').click();
    await page.locator('.local-feedback button').first().click();
    assert.equal(
      await page.evaluate(() =>
        sessionStorage.getItem('freshroute-event-meal_outcome_yes'),
      ),
      '1',
    );
    for (const event of ['recipe_open', 'recipe_save'])
      assert.equal(
        await page.evaluate(
          (name) => sessionStorage.getItem('freshroute-event-' + name),
          event,
        ),
        '1',
      );
    const iso = new Date().toISOString();
    const row = {
      id: 'test',
      name: 'Demo Pickup',
      serviceMode: 'in-person',
      category: 'Food Pantry',
      resource_types: ['Food Pantry'],
      services: [],
      conflicts: [],
      description: '',
      city: 'Baltimore',
      zip: '',
      notes: '',
      address: 'Test',
      hours: null,
      eligibility: null,
      cost: null,
      phone: null,
      coordinates: null,
      provenance: [
        {
          source_name: 'Test',
          source_url: 'https://example.org/',
          source_type: 'provider',
          resource_type: 'Food Pantry',
          date_imported: iso,
          date_last_verified: weekDays(Date.now())[0],
          verification_scope: 'Synthetic schedule used only in browser test',
        },
      ],
      savedAt: iso,
      checks: [],
    };
    await page.evaluate(
      ([key, r]) => {
        const p = JSON.parse(localStorage.getItem(key));
        p.resources = [r];
        localStorage.setItem(key, JSON.stringify(p));
      },
      [PLAN_KEY, row],
    );
    const today = weekDays(Date.now())[0],
      tomorrow = weekDays(Date.now())[1];
    const offset = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      timeZoneName: 'longOffset',
    })
      .formatToParts(Date.parse(tomorrow + 'T16:00:00Z'))
      .find((x) => x.type === 'timeZoneName')
      .value.slice(3);
    await page.route('**/data/resources.json', (route) =>
      route.fulfill({
        json: {
          schema_version: 2,
          stale: false,
          imported_at: iso,
          resources: [
            {
              ...row,
              schedule: {
                status: 'published',
                closures: [],
                reviewedAt: today,
                sourceUrl: 'https://example.org/',
                events: [
                  {
                    start: tomorrow + 'T10:00' + offset,
                    end: tomorrow + 'T11:00' + offset,
                  },
                ],
              },
            },
          ],
        },
      }),
    );
    await go('plan');
    await page.getByText('Published times, call first').waitFor();
    const week = page
      .locator('section')
      .filter({ hasText: 'Next seven days' })
      .last();
    await week.locator('select').first().selectOption({ index: 2 });
    await week.locator('select').last().selectOption({ index: 3 });
    await page.reload();
    await page.getByText(/You confirmed pickup at Demo/).waitFor();
    await fits();
    await page.emulateMedia({ media: 'print' });
    assert.ok(await page.getByText(/You confirmed pickup at Demo/).isVisible());
    assert.ok(await week.locator('select').first().isHidden());
    assert.ok((await page.pdf()).length > 1000);
    await page.emulateMedia({ media: 'screen' });
    await go('learn');
    await page
      .locator('#freshroute-language')
      .selectOption('es', { force: true });
    await page
      .getByText('Salud y beneficios', { exact: true })
      .first()
      .waitFor();
    assert.equal(await page.locator('main a[href^="https"]').count(), 11);
    await fits();
    await go('meals');
    await page.getByText('¿Qué tienes?').waitFor();
    await page.locator('.ingredient-setup select').selectOption('no-cook');
    await fits();
    assert.deepEqual(errors, []);
    console.log('Passed', width);
    await page.close();
  }
} finally {
  await browser?.close();
  await server.close();
}
