// Run following build:pages with the same FRESHROUTE_BASE_PATH and browser module.
import assert from 'node:assert/strict';
import { preview } from 'vite';

const { chromium } = await import(process.env.MEAL_BROWSER_MODULE || 'playwright-core');
const server = await preview({ configFile: 'vite.pages.config.ts', preview: { host: '127.0.0.1', port: 4288 } });
let browser;
try {
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const base = new URL(server.resolvedUrls.local[0]);
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => console.log('Failed request', request.url(), request.failure()?.errorText));
  page.on('console', message => { if (message.type() === 'error') console.log('Browser error', message.text()); });
  await page.goto(base.href);
  await page.waitForSelector('main h1');
  await page.locator('.resource-card').first().waitFor();
  assert.equal(await page.getByLabel('Resource type').inputValue(), 'Free food assistance');
  await page.locator('.forest-search input').fill('21204');
  await page.locator('.forest-search button[type=submit]').click();
  try {
    await page.locator('.results-heading').getByText(/21204/).waitFor({ timeout: 5000 });
  } catch (error) {
    console.log('Results heading:', await page.locator('.results-heading').innerText());
    console.log('Search form:', await page.locator('.forest-search').innerText());
    throw error;
  }
  await page.locator('.resource-card').first().waitFor();
  assert.ok(await page.locator('.resource-card').count());
  const manifestUrl = await page.locator('link[rel="manifest"]').getAttribute('href');
  assert.equal(manifestUrl, new URL('manifest.webmanifest', base).pathname);
  const manifestResponse = await page.request.get(new URL(manifestUrl, base).href);
  assert.ok(manifestResponse.ok());
  const manifest = await manifestResponse.json();
  assert.equal(manifest.name, 'FreshRoute MD');
  assert.equal(manifest.display, 'standalone');
  assert.equal(new URL(manifest.start_url, new URL(manifestUrl, base)).href, base.href);
  for (const icon of manifest.icons) {
    const response = await page.request.get(new URL(icon.src, base).href);
    assert.ok(response.ok());
    assert.equal(response.headers()['content-type'], 'image/png');
  }
  const install = page.getByText('Install FreshRoute on your phone', { exact: true });
  await install.click();
  await page.getByText(/iPhone: open the Share menu/).waitFor();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const cdp = await context.newCDPSession(page);
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
  // Playwright creates an isolated incognito context. Outside that context no
  // manifest, icon, scope, or app eligibility error should remain.
  assert.deepEqual(installabilityErrors.filter(error => error.errorId !== 'in-incognito'), []);
  await cdp.detach();
  const cached = await page.evaluate(async () => {
    const keys = await caches.keys();
    const requests = await Promise.all(keys.map(async key => (await (await caches.open(key)).keys()).map(request => request.url)));
    return requests.flat();
  });
  assert.ok(cached.some(url => url.endsWith('/index.html')));
  assert.ok(!cached.some(url => url.includes('/data/')));
  const mealLink = page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Make a Meal' });
  assert.equal(await mealLink.getAttribute('href'), new URL('meals', base).pathname);
  await mealLink.click();
  await page.getByText('What do you have?', { exact: true }).waitFor();
  await page.reload();
  await page.getByText('What do you have?', { exact: true }).waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await context.setOffline(true);
  await page.goto(new URL('meals/', base).href);
  try {
    await page.getByText('What do you have?', { exact: true }).waitFor({ timeout: 6000 });
  } catch (error) {
    console.log('Offline route:', page.url(), await page.locator('body').innerText(), errors);
    throw error;
  }
  await page.goto(new URL('find-food/', base).href);
  await page.waitForSelector('main h1');
  const directoryResponse = await page.evaluate(async basePath => {
    try { return (await fetch(new URL('data/resources.json', basePath), { cache: 'no-store' })).ok; }
    catch { return false; }
  }, base.href);
  assert.equal(directoryResponse, false);
  assert.deepEqual(errors, []);
  await context.close();
  console.log(`Passed app installation, base URLs, direct loads and offline safety at ${base.pathname}`);
} finally {
  await browser?.close();
  await server.close();
}
