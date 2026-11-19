/* eslint-disable @typescript-eslint/no-require-imports */
const { chromium } = require('playwright');
const assert = require('assert');

const BASE = 'http://localhost:3000';
const TOL = 0.001;

function approx(actual, expected, msg) {
  const rel = expected === 0 ? Math.abs(actual) : Math.abs(actual - expected) / Math.abs(expected);
  assert(rel <= TOL, `${msg}: expected ${expected}, got ${actual} (rel=${rel})`);
}

async function waitHydrated(page, route) {
  await page.goto(`${BASE}${route}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForFunction(() => {
    const main = document.querySelector('main');
    if (!main) return false;
    const el = main.querySelector('input, select, button');
    return el && Object.keys(el).some((k) => k.startsWith('__reactProps$'));
  }, { timeout: 25000 });
}

async function getToolOwnText(page) {
  return page.evaluate(() => {
    const main = document.querySelector('main');
    if (!main) return '';
    const clone = main.cloneNode(true);
    clone.querySelectorAll('a[href="/toolbox"]').forEach((a) => {
      const card = a.closest('div.print\\:hidden') || a.closest('div.rounded-3xl');
      if (card) card.remove();
    });
    return clone.textContent || '';
  });
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

  // 1. thread-milling-calculator
  await waitHydrated(page, '/toolbox/thread-milling-calculator');
  let txt = await getToolOwnText(page);
  for (const banned of ['VDI 2230', 'ISO 898-1', 'ASME B1.1', 'ISO 273']) {
    assert(!txt.includes(banned), `thread-milling contains banned standard: ${banned}`);
  }
  assert(txt.includes('3183.1'), `thread-milling default RPM expected 3183.1 in:\n${txt}`);
  assert(txt.includes('179.05'), `thread-milling default fCenter expected 179.05`);
  assert(txt.includes('6.317'), `thread-milling default passTime expected 6.317`);
  await page.getByRole('button', { name: 'External (Boss)' }).click();
  const vcInput = page.locator('input[type="text"]').nth(3);
  await vcInput.fill('120');
  txt = await getToolOwnText(page);
  const rpmExt = parseFloat(txt.match(/Spindle Speed([\d.]+)\s*RPM/)?.[1] || '0');
  const fcExt = parseFloat(txt.match(/CNC Centerline Feed Rate([\d.]+)\s*mm\/min/)?.[1] || '0');
  const timeExt = parseFloat(txt.match(/Cycle Time \(1 Pitch Pass\)([\d.]+)\s*s/)?.[1] || '0');
  approx(rpmExt, (1000 * 120) / (Math.PI * 10), 'thread-milling ext RPM');
  approx(fcExt, ((1000 * 120) / (Math.PI * 10)) * 3 * 0.05 * (26 / 16), 'thread-milling ext fCenter');
  approx(timeExt, (Math.PI * 26 / (((1000 * 120) / (Math.PI * 10)) * 3 * 0.05 * (26 / 16))) * 60, 'thread-milling ext time');
  await page.getByRole('button', { name: 'Internal (Hole)' }).click();
  await page.locator('input[type="text"]').nth(2).fill('16');
  txt = await getToolOwnText(page);
  assert(txt.includes('cutter diameter dc must be smaller than thread major diameter D'), 'thread-milling dc>=D error expected');
  assert(!txt.includes('NaN'), 'thread-milling NaN check');
  console.log('[PASS] thread-milling-calculator');

  // 2. three-phase-power-calculator
  await waitHydrated(page, '/toolbox/three-phase-power-calculator');
  txt = await getToolOwnText(page);
  for (const banned of ['NFPA 70', 'IEC 60364', 'IEC 60909', 'IEEE Std 1584', 'IPC-2221', 'IPC-2152']) {
    assert(!txt.includes(banned), `three-phase-power contains banned standard: ${banned}`);
  }
  const pInDef = parseFloat(txt.match(/Electrical Input Power \(P_in\)([\d.]+)\s*kW/)?.[1] || '0');
  const sDef = parseFloat(txt.match(/Apparent Power \(S\)([\d.]+)\s*kVA/)?.[1] || '0');
  const pOutDef = parseFloat(txt.match(/Shaft Mechanical Output Power \(P_out = P_in × η\)([\d.]+)\s*kW/)?.[1] || '0');
  approx(sDef, (Math.sqrt(3) * 400 * 25) / 1000, '3phase default S');
  approx(pInDef, ((Math.sqrt(3) * 400 * 25) / 1000) * 0.85, '3phase default P_in');
  approx(pOutDef, ((Math.sqrt(3) * 400 * 25) / 1000) * 0.85 * 0.9, '3phase default P_out');
  await page.getByRole('button', { name: /Power → Amps/ }).click();
  txt = await getToolOwnText(page);
  const ampsP2A = parseFloat(txt.match(/Line Current \(I_L\)([\d.]+)\s*A/)?.[1] || '0');
  const sP2A = parseFloat(txt.match(/Apparent Power \(S\)([\d.]+)\s*kVA/)?.[1] || '0');
  approx(ampsP2A, 15000 / (Math.sqrt(3) * 400 * 0.85), '3phase P->A I_L');
  approx(sP2A, 15 / 0.85, '3phase P->A S');
  await page.locator('input[type="text"]').nth(2).fill('1.2');
  txt = await getToolOwnText(page);
  assert(txt.includes('Power factor must be in (0, 1]'), '3phase PF>1 error expected');
  assert(!txt.includes('NaN'), '3phase NaN check');
  console.log('[PASS] three-phase-power-calculator');

  // 3. tile-quantity-calculator
  await waitHydrated(page, '/toolbox/tile-quantity-calculator');
  txt = await getToolOwnText(page);
  for (const banned of ['ACI 318', 'EN 1992', 'IBC 2024', 'ASCE 7', 'ADA 2010']) {
    assert(!txt.includes(banned), `tile-quantity contains banned standard: ${banned}`);
  }
  assert(txt.includes('62tiles') || txt.includes('62 tiles'), `tile default expected 62 tiles in:\n${txt}`);
  assert(txt.includes('61.111'), 'tile exact count expected 61.111');
  await page.locator('input[type="text"]').nth(3).fill('10');
  txt = await getToolOwnText(page);
  const tilesGrout = parseInt(txt.match(/Tiles Needed \(Rounded Up\)(\d+)\s*tiles/)?.[1] || '0', 10);
  assert.strictEqual(tilesGrout, 60, `tile with 10mm grout expected 60 tiles, got ${tilesGrout}`);
  await page.locator('input[type="text"]').nth(0).fill('-5');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('Area and tile dimensions must be > 0'), 'tile negative guard');
  console.log('[PASS] tile-quantity-calculator');

  // 4. tolerance-stackup-calculator
  await waitHydrated(page, '/toolbox/tolerance-stackup-calculator');
  txt = await getToolOwnText(page);
  for (const banned of ['DIN 6935', 'ISO 1101', 'ISO 2768', 'ISO 286-1', 'ASME B4.1']) {
    assert(!txt.includes(banned), `tolerance-stackup contains banned standard: ${banned}`);
  }
  const nomDef = parseFloat(txt.match(/Nominal Gap([\d.-]+)\s*mm/)?.[1] || '0');
  const wcDef = parseFloat(txt.match(/Worst-Case \(±T_wc\)±([\d.]+)\s*mm/)?.[1] || '0');
  const rssDef = parseFloat(txt.match(/Statistical RSS \(±T_rss\)±([\d.]+)\s*mm/)?.[1] || '0');
  const modDef = parseFloat(txt.match(/Modified RSS \(min\(WC, Cf·RSS\)\)±([\d.]+)\s*mm/)?.[1] || '0');
  approx(nomDef, 60, 'stackup default nominal');
  approx(wcDef, 0.4, 'stackup default wc');
  approx(rssDef, Math.sqrt(0.06), 'stackup default rss');
  approx(modDef, 1.5 * Math.sqrt(0.06), 'stackup default mod');
  await page.getByRole('button', { name: 'Add' }).click();
  txt = await getToolOwnText(page);
  const nomAdd = parseFloat(txt.match(/Nominal Gap([\d.-]+)\s*mm/)?.[1] || '0');
  const rssAdd = parseFloat(txt.match(/Statistical RSS \(±T_rss\)±([\d.]+)\s*mm/)?.[1] || '0');
  approx(nomAdd, 70, 'stackup added nominal');
  approx(rssAdd, Math.sqrt(0.07), 'stackup added rss');
  await page.locator('input[placeholder="1.5"]').fill('0');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('Modified RSS factor Cf must be > 0'), 'stackup Cf<=0 error');
  console.log('[PASS] tolerance-stackup-calculator');

  // 5. tool-wear-calculator
  await waitHydrated(page, '/toolbox/tool-wear-calculator');
  txt = await getToolOwnText(page);
  for (const banned of ['NIST', 'ISO 80000', 'BIPM']) {
    assert(!txt.includes(banned), `tool-wear contains banned standard: ${banned}`);
  }
  const lifeDef = parseFloat(txt.match(/Taylor Tool Life \(T\)([\d.]+)\s*min/)?.[1] || '0');
  const wear30Def = parseFloat(txt.match(/Wear VB at t=30 min([\d.]+)\s*mm/)?.[1] || '0');
  const wearEndDef = parseFloat(txt.match(/Projected Wear at T([\d.]+)\s*mm/)?.[1] || '0');
  approx(lifeDef, 5.0625, 'tool-wear default life');
  approx(wear30Def, 0.08, 'tool-wear default VB@30');
  approx(wearEndDef, 0.0550625, 'tool-wear default VB@T');
  await page.locator('input[type="text"]').nth(0).fill('150');
  txt = await getToolOwnText(page);
  const life150 = parseFloat(txt.match(/Taylor Tool Life \(T\)([\d.]+)\s*min/)?.[1] || '0');
  approx(life150, 16, 'tool-wear v=150 life');
  await page.locator('input[type="text"]').nth(2).fill('0');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('must be > 0'), 'tool-wear n=0 guard');
  console.log('[PASS] tool-wear-calculator');

  assert.strictEqual(errors.length, 0, `Runtime errors: ${errors.join('; ')}`);
  await browser.close();
})().catch((err) => {
  console.error('[FAIL]', err);
  process.exit(1);
});
