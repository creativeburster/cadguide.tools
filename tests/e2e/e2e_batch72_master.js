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

  // 1. torque-unit-converter
  await waitHydrated(page, '/toolbox/torque-unit-converter');
  let txt = await getToolOwnText(page);
  for (const banned of ['NIST', 'ISO 80000', 'BIPM']) {
    assert(!txt.includes(banned), `torque contains banned standard: ${banned}`);
  }
  const torqueDef = parseFloat(txt.match(/Converted Torque \(lbf·ft\)([\d.]+)\s*lbf·ft/)?.[1] || '0');
  approx(torqueDef, 100 / 1.3558179483314004, 'torque default 100 Nm -> lbfft');
  await page.locator('select[aria-label="From torque unit"]').selectOption('lbfin');
  await page.locator('select[aria-label="To torque unit"]').selectOption('nm');
  txt = await getToolOwnText(page);
  const torqueIn = parseFloat(txt.match(/Converted Torque \(N·m\)([\d.]+)\s*N·m/)?.[1] || '0');
  approx(torqueIn, 100 * 0.1129848290276167, 'torque 100 lbf.in -> Nm');
  await page.locator('input[type="text"]').first().fill('bad');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN'), 'torque NaN guard');
  console.log('[PASS] torque-unit-converter');

  // 2. torsion-bar-calculator
  await waitHydrated(page, '/toolbox/torsion-bar-calculator');
  txt = await getToolOwnText(page);
  for (const banned of ['B106.1M', 'DIN 6885', 'ISO 773', 'ISO 1940']) {
    assert(!txt.includes(banned), `torsion-bar contains banned standard: ${banned}`);
  }
  const tauDef = parseFloat(txt.match(/Max Shear Stress \(τ_max\)([\d.]+)\s*MPa/)?.[1] || '0');
  const thetaDef = parseFloat(txt.match(/Angle of Twist \(θ\)([\d.]+)\s*deg/)?.[1] || '0');
  const J0 = (Math.PI * Math.pow(0.05, 4)) / 32;
  approx(tauDef, (1000 * 0.025) / J0 / 1e6, 'torsion default tau');
  approx(thetaDef, ((1000 * 1) / (79e9 * J0)) * (180 / Math.PI), 'torsion default theta');
  await page.locator('input[type="text"]').nth(2).fill('30');
  txt = await getToolOwnText(page);
  const tauHol = parseFloat(txt.match(/Max Shear Stress \(τ_max\)([\d.]+)\s*MPa/)?.[1] || '0');
  const Jhol = (Math.PI * (Math.pow(0.05, 4) - Math.pow(0.03, 4))) / 32;
  approx(tauHol, (1000 * 0.025) / Jhol / 1e6, 'torsion hollow tau');
  await page.locator('input[type="text"]').nth(2).fill('50');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('strictly < outer diameter'), 'torsion d>=D guard');
  console.log('[PASS] torsion-bar-calculator');

  // 3. traffic-flow-calculator
  await waitHydrated(page, '/toolbox/traffic-flow-calculator');
  txt = await getToolOwnText(page);
  for (const banned of ['HCM', 'Highway Capacity Manual', 'Eurocode', 'FHWA', 'ASTM D', 'AASHTO']) {
    assert(!txt.includes(banned), `traffic-flow contains banned standard: ${banned}`);
  }
  const vpDef = parseFloat(txt.match(/Equivalent Passenger-Car Flow Rate \(v_p\)([\d.]+)\s*pc\/h\/ln/)?.[1] || '0');
  const kDef = parseFloat(txt.match(/Traffic Density \(k = v_p \/ FFS\)([\d.]+)\s*pc\/km\/ln/)?.[1] || '0');
  const vcDef = parseFloat(txt.match(/Volume-to-Capacity \(v\/c\)([\d.]+)/)?.[1] || '0');
  approx(vpDef, 3200 / (0.92 * 2 * 0.95), 'traffic default v_p');
  approx(kDef, 3200 / (0.92 * 2 * 0.95) / 100, 'traffic default density');
  approx(vcDef, 3200 / (0.92 * 2 * 0.95) / 2200, 'traffic default v/c');
  await page.locator('input[type="text"]').nth(4).fill('0.80');
  txt = await getToolOwnText(page);
  const vpMod = parseFloat(txt.match(/Equivalent Passenger-Car Flow Rate \(v_p\)([\d.]+)\s*pc\/h\/ln/)?.[1] || '0');
  approx(vpMod, 3200 / (0.92 * 2 * 0.8), 'traffic f_HV=0.80 v_p');
  await page.locator('input[type="text"]').nth(1).fill('0');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('Require V >= 0'), 'traffic PHF=0 guard');
  console.log('[PASS] traffic-flow-calculator');

  // 4. transformer-calculator
  await waitHydrated(page, '/toolbox/transformer-calculator');
  txt = await getToolOwnText(page);
  for (const banned of ['NFPA 70', 'IEC 60364', 'IEC 60909', 'IEEE Std 1584', 'IPC-2221', 'IPC-2152']) {
    assert(!txt.includes(banned), `transformer contains banned standard: ${banned}`);
  }
  const i1Def = parseFloat(txt.match(/Rated Primary Current \(I₁\)([\d.]+)\s*A/)?.[1] || '0');
  const i2Def = parseFloat(txt.match(/Rated Secondary Current \(I₂\)([\d.]+)\s*A/)?.[1] || '0');
  const etaDef = parseFloat(txt.match(/Efficiency at Load Fraction \(η\)([\d.]+)\s*%/)?.[1] || '0');
  approx(i1Def, 250000 / (Math.sqrt(3) * 11000), 'transformer default I1');
  approx(i2Def, 250000 / (Math.sqrt(3) * 400), 'transformer default I2');
  approx(etaDef, (170 / (170 + 0.5 + 0.64 * 3.0)) * 100, 'transformer default eta');
  await page.getByRole('button', { name: '1-Phase' }).click();
  await page.locator('input[type="text"]').nth(3).fill('50');
  txt = await getToolOwnText(page);
  const i2Single = parseFloat(txt.match(/Rated Secondary Current \(I₂\)([\d.]+)\s*A/)?.[1] || '0');
  const eta50 = parseFloat(txt.match(/Efficiency at Load Fraction \(η\)([\d.]+)\s*%/)?.[1] || '0');
  approx(i2Single, 250000 / 400, 'transformer 1-phase I2');
  approx(eta50, ((0.5 * 250 * 0.85) / (0.5 * 250 * 0.85 + 0.5 + 0.25 * 3.0)) * 100, 'transformer 50% load eta');
  await page.locator('input[type="text"]').nth(0).fill('0');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('Require voltages & kVA > 0'), 'transformer V1=0 guard');
  console.log('[PASS] transformer-calculator');

  // 5. true-position-calculator
  await waitHydrated(page, '/toolbox/true-position-calculator');
  txt = await getToolOwnText(page);
  for (const banned of ['ISO 286', 'ASME B4.1', 'ISO 1101', 'DIN 6935', 'ISO 2768']) {
    assert(!txt.includes(banned), `true-position contains banned standard: ${banned}`);
  }
  const tpDef = parseFloat(txt.match(/True Position Deviation([\d.]+)\s*mm Ø/)?.[1] || '0');
  approx(tpDef, 2 * Math.sqrt(0.15 * 0.15 + 0.1 * 0.1), 'true-position default TP');
  await page.locator('input[type="checkbox"]').check();
  txt = await getToolOwnText(page);
  assert(txt.includes('+0.200 mm'), `true-position hole MMC bonus expected +0.200 mm in:\n${txt}`);
  await page.getByRole('button', { name: 'External (Pin)' }).click();
  await page.locator('input[type="text"]').nth(4).fill('9.8');
  txt = await getToolOwnText(page);
  assert(txt.includes('+0.200 mm') && txt.includes('Ø0.700 mm'), 'true-position pin MMC bonus expected +0.200 mm and Ø0.700 mm');
  await page.locator('input[type="text"]').nth(4).fill('10.2');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('violates MMC material limit'), 'true-position pin > MMC fail guard');
  console.log('[PASS] true-position-calculator');

  assert.strictEqual(errors.length, 0, `Runtime errors: ${errors.join('; ')}`);
  await browser.close();
})().catch((err) => {
  console.error('[FAIL]', err);
  process.exit(1);
});
