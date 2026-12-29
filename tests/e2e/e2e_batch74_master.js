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

  // 1. vibration-isolation-calculator
  await waitHydrated(page, '/toolbox/vibration-isolation-calculator');
  let txt = await getToolOwnText(page);
  for (const banned of ['BPVC', 'EN 13906', 'ASTM E8', 'ISO 6892', 'FKM']) {
    assert(!txt.includes(banned), `vibration contains banned standard: ${banned}`);
  }
  const tDef = parseFloat(txt.match(/Transmissibility \(T\)([\d.]+)/)?.[1] || '0');
  const isoDef = parseFloat(txt.match(/Isolation Efficiency([\d.]+)\s*%/)?.[1] || '0');
  const r = 6, z = 0.05;
  const expT = Math.sqrt(1 + Math.pow(2 * z * r, 2)) / Math.sqrt(Math.pow(1 - r * r, 2) + Math.pow(2 * z * r, 2));
  approx(tDef, expT, 'vibration default T (with numerator damping term)');
  approx(isoDef, (1 - expT) * 100, 'vibration default iso%');
  await page.locator('input[type="text"]').nth(0).fill('5');
  txt = await getToolOwnText(page);
  assert(txt.includes('AMPLIFICATION REGIME'), 'vibration resonance r=1 should warn amplification');
  await page.locator('input[type="text"]').nth(1).fill('0');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('must be > 0'), 'vibration fn=0 guard');
  console.log('[PASS] vibration-isolation-calculator');

  // 2. viewport-scale-factor-converter
  await waitHydrated(page, '/toolbox/viewport-scale-factor-converter');
  txt = await getToolOwnText(page);
  for (const banned of ['ISO 16739', 'ISO/ASTM 52900', 'AIA CAD', 'ISO 19650']) {
    assert(!txt.includes(banned), `viewport contains banned standard: ${banned}`);
  }
  assert(txt.includes('10XP'), 'viewport default 1:100 m->mm expected 10XP');
  assert((await page.locator('a[href*="GUID-66E7DB72-B2A7-4166-9970-9E19CC06F739.htm"]').count()) >= 1, 'viewport must link Autodesk 2026 ZOOM doc');
  const numOrRangeCount = await page.locator('input[type="number"], input[type="range"]').count();
  assert.strictEqual(numOrRangeCount, 0, `viewport must have 0 number/range inputs, found ${numOrRangeCount}`);
  await page.getByRole('button', { name: 'Custom' }).click();
  await page.locator('input[aria-label="Custom print scale denominator"]').fill('75');
  txt = await getToolOwnText(page);
  assert(txt.includes('1000/75XP'), 'viewport custom 1:75 expected 1000/75XP');
  // Clipboard rejection test: must NOT show Copied Command!
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('Clipboard permission denied')) },
    });
  });
  await page.getByRole('button', { name: /Copy Zoom macro/i }).click();
  await page.waitForTimeout(150);
  txt = await getToolOwnText(page);
  assert(!txt.includes('Copied Command!'), 'viewport must NOT show Copied Command! when clipboard.writeText rejects');
  console.log('[PASS] viewport-scale-factor-converter');

  // 3. viscosity-unit-converter
  await waitHydrated(page, '/toolbox/viscosity-unit-converter');
  txt = await getToolOwnText(page);
  for (const banned of ['NIST', 'ISO 80000', 'BIPM']) {
    assert(!txt.includes(banned), `viscosity contains banned standard: ${banned}`);
  }
  const viscDef = parseFloat(txt.match(/Converted Viscosity \(Pa·s\)([\d.]+)\s*Pa·s/)?.[1] || '0');
  approx(viscDef, 0.001, 'viscosity default 1 cP -> Pa.s');
  await page.locator('input[type="text"]').nth(0).fill('100');
  await page.locator('input[type="text"]').nth(1).fill('850');
  await page.locator('select[aria-label="From viscosity unit"]').selectOption('cp');
  await page.locator('select[aria-label="To viscosity unit"]').selectOption('cst');
  txt = await getToolOwnText(page);
  const viscCst = parseFloat(txt.match(/Converted Viscosity \(cSt\)([\d.]+)\s*cSt/)?.[1] || '0');
  approx(viscCst, (0.1 / 850) * 1e6, 'viscosity 100 cP at 850 kg/m3 -> cSt');
  await page.locator('input[type="text"]').nth(1).fill('0');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('Density ρ must be > 0'), 'viscosity rho=0 guard');
  console.log('[PASS] viscosity-unit-converter');

  // 4. voltage-drop-calculator
  await waitHydrated(page, '/toolbox/voltage-drop-calculator');
  txt = await getToolOwnText(page);
  for (const banned of ['NFPA 70', 'IEC 60364', 'IEC 60909', 'IEEE Std 1584', 'IPC-2221', 'IPC-2152']) {
    assert(!txt.includes(banned), `voltage-drop contains banned standard: ${banned}`);
  }
  const vdDef = parseFloat(txt.match(/Voltage Drop \(ΔV\)([\d.]+)\s*V/)?.[1] || '0');
  const pctDef = parseFloat(txt.match(/Voltage Drop Percentage([\d.]+)\s*%/)?.[1] || '0');
  approx(vdDef, (2 * 15 * 30 * 5.21) / 1000, 'voltage-drop single phase Vd');
  approx(pctDef, (((2 * 15 * 30 * 5.21) / 1000) / 230) * 100, 'voltage-drop single phase %');
  await page.getByRole('button', { name: /Three-Phase/i }).click();
  await page.locator('input[type="text"]').nth(3).fill('400');
  txt = await getToolOwnText(page);
  const vd3 = parseFloat(txt.match(/Voltage Drop \(ΔV\)([\d.]+)\s*V/)?.[1] || '0');
  const pct3 = parseFloat(txt.match(/Voltage Drop Percentage([\d.]+)\s*%/)?.[1] || '0');
  approx(vd3, (Math.sqrt(3) * 15 * 30 * 5.21) / 1000, 'voltage-drop 3-phase Vd');
  approx(pct3, (((Math.sqrt(3) * 15 * 30 * 5.21) / 1000) / 400) * 100, 'voltage-drop 3-phase %');
  await page.locator('input[type="text"]').nth(3).fill('0');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('System voltage V must be > 0'), 'voltage-drop V=0 guard');
  console.log('[PASS] voltage-drop-calculator');

  // 5. volume-unit-converter
  await waitHydrated(page, '/toolbox/volume-unit-converter');
  txt = await getToolOwnText(page);
  for (const banned of ['NIST', 'ISO 80000', 'BIPM']) {
    assert(!txt.includes(banned), `volume contains banned standard: ${banned}`);
  }
  const volDef = parseFloat(txt.match(/Converted Volume \(US gal\)([\d.]+)\s*US gal/)?.[1] || '0');
  approx(volDef, 1 / 0.003785411784, 'volume default 1 m3 -> US gal');
  await page.locator('input[type="text"]').first().fill('1000000');
  await page.locator('select[aria-label="From volume unit"]').selectOption('mm3');
  await page.locator('select[aria-label="To volume unit"]').selectOption('l');
  txt = await getToolOwnText(page);
  const volMm3 = parseFloat(txt.match(/Converted Volume \(L\)([\d.]+)\s*L/)?.[1] || '0');
  approx(volMm3, 1.0, 'volume 1,000,000 mm3 -> L');
  await page.locator('input[type="text"]').first().fill('bad');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN'), 'volume NaN guard');
  console.log('[PASS] volume-unit-converter');

  assert.strictEqual(errors.length, 0, `Runtime errors: ${errors.join('; ')}`);
  await browser.close();
})().catch((err) => {
  console.error('[FAIL]', err);
  process.exit(1);
});
