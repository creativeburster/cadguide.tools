/* eslint-disable @typescript-eslint/no-require-imports */
const { chromium } = require('playwright');
const assert = require('assert');

const BASE = 'http://localhost:3000';
const TOL = 0.0015;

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
      const card = a.closest('div.print\\:hidden') || a.closest('div.rounded-3xl') || a.closest('section');
      if (card) card.remove();
    });
    clone.querySelectorAll('a[href^="/toolbox/"]').forEach((a) => {
      const card = a.closest('div.grid') || a;
      if (card && card !== clone) card.remove();
    });
    return clone.textContent || '';
  });
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

  // ==================== BATCH 77 (5 tools) ====================

  // 1. weld-strength-calculator
  await waitHydrated(page, '/toolbox/weld-strength-calculator');
  let txt = await getToolOwnText(page);
  for (const banned of ['GB 50017', 'AISC', 'AWS D1']) {
    assert(!txt.includes(banned), `weld-strength contains banned standard: ${banned}`);
  }
  assert.strictEqual(await page.locator('input[type="number"], input[type="range"]').count(), 0, 'weld-strength 0 number/range inputs');
  // Default: hf=8 mm, L=150 mm (craters deducted -> Le=134), fw=145 MPa, P=50 kN
  // a = 8 / sqrt(2) = 5.656854 mm; P_allow = 5.656854 * 134 * 145 / 1000 = 109.91267 kN; util = 50 / 109.91267 * 100 = 45.49%
  const wAllow = parseFloat(await page.getByTestId('result-allowable-load').innerText());
  const wThroat = parseFloat(await page.getByTestId('result-throat').innerText());
  const wUtil = parseFloat(await page.getByTestId('result-utilization').innerText());
  const expThroat = 8 * Math.SQRT1_2;
  const expAllow = (expThroat * 134 * 145) / 1000;
  approx(wThroat, expThroat, 'weld-strength default throat');
  approx(wAllow, expAllow, 'weld-strength default allowable load');
  approx(wUtil, (50 / expAllow) * 100, 'weld-strength default utilization');
  // Crater length error guard: L=10 <= 2*hf=16 -> must show validation error & no fake capacity
  await page.getByTestId('input-weld-length').fill('10');
  assert((await page.getByTestId('validation-error').innerText()).includes('must be > 0'), 'weld-strength L<=2hf guard');
  assert(!(await getToolOwnText(page)).includes('NaN'), 'weld-strength no NaN');
  console.log('[PASS] weld-strength-calculator');

  // 2. welding-heat-input-calculator
  await waitHydrated(page, '/toolbox/welding-heat-input-calculator');
  // Default: V=25, I=200, v=300 mm/min, k=0.8 -> Gross E = 25*200*60/(300*1000)=1.000 kJ/mm (1000 J/mm), Net Q = 0.800 kJ/mm
  approx(parseFloat(await page.getByTestId('result-net-heat').innerText()), 0.8, 'welding-heat default net kJ/mm');
  approx(parseFloat(await page.getByTestId('result-gross-kj').innerText()), 1.0, 'welding-heat default gross kJ/mm');
  approx(parseFloat(await page.getByTestId('result-gross-j').innerText()), 1000.0, 'welding-heat default gross J/mm');
  await page.getByTestId('input-whi-3').fill('0.6'); // GTAW k=0.6 -> Net=0.600, Gross still 1.000
  approx(parseFloat(await page.getByTestId('result-net-heat').innerText()), 0.6, 'welding-heat k=0.6 net');
  approx(parseFloat(await page.getByTestId('result-gross-kj').innerText()), 1.0, 'welding-heat k=0.6 gross unchanged');
  await page.getByTestId('input-whi-2').fill('0');
  assert(!(await getToolOwnText(page)).includes('NaN'), 'welding-heat v=0 no NaN');
  console.log('[PASS] welding-heat-input-calculator');

  // 3. welding-wire-consumption-calculator
  await waitHydrated(page, '/toolbox/welding-wire-consumption-calculator');
  // Default: L=10m, A=50mm2, rho=7.85 g/cm3, waste=15%, cost=$5/kg -> net=3.925 kg, total=4.51375 kg, cost=$22.56875
  approx(parseFloat(await page.getByTestId('result-net-metal').innerText()), 3.925, 'wire-consumption net kg');
  approx(parseFloat(await page.getByTestId('result-wire-weight').innerText()), 4.51375, 'wire-consumption total kg');
  approx(parseFloat(await page.getByTestId('result-wire-cost').innerText()), 22.56875, 'wire-consumption cost $');
  await page.getByTestId('input-wwc-0').fill('');
  assert(!(await getToolOwnText(page)).includes('NaN'), 'wire-consumption empty input no NaN');
  console.log('[PASS] welding-wire-consumption-calculator');

  // 4. wind-load-calculator
  await waitHydrated(page, '/toolbox/wind-load-calculator');
  txt = await getToolOwnText(page);
  assert(!txt.includes('ASCE 7'), 'wind-load must not cite unverified ASCE 7');
  // Default: V=40, Kz=1, Kzt=1, Kd=0.85, G=0.85, Cp=0.8 -> qz = 0.613*0.85*1600 = 833.68 Pa, p = 833.68*0.85*0.8 = 566.9024 Pa
  approx(parseFloat(await page.getByTestId('result-qz').innerText()), 833.68, 'wind-load default qz');
  approx(parseFloat(await page.getByTestId('result-p-pa').innerText()), 566.9024, 'wind-load default p Pa');
  await page.getByTestId('input-wind-0').fill('50');
  approx(parseFloat(await page.getByTestId('result-qz').innerText()), 0.613 * 0.85 * 2500, 'wind-load V=50 qz');
  await page.getByTestId('input-wind-1').fill('0');
  assert(!(await getToolOwnText(page)).includes('NaN'), 'wind-load Kz=0 no NaN');
  console.log('[PASS] wind-load-calculator');

  // 5. window-floor-ratio-calculator
  await waitHydrated(page, '/toolbox/window-floor-ratio-calculator');
  txt = await getToolOwnText(page);
  assert(!txt.includes('IBC'), 'window-floor-ratio must not cite unverified IBC');
  assert.strictEqual(await page.locator('input[type="number"], input[type="range"]').count(), 0, 'wfr 0 number/range inputs');
  // Default: floor=28, glass=4.2, target=8% -> WFR = 15.00%, target=2.24 m2, margin=+1.96 m2
  approx(parseFloat(await page.getByTestId('result-wfr-pct').innerText()), 15.0, 'wfr default %');
  approx(parseFloat(await page.getByTestId('result-target-glazing').innerText()), 2.24, 'wfr default target m2');
  approx(parseFloat(await page.getByTestId('result-margin-m2').innerText()), 1.96, 'wfr default margin m2');
  await page.getByTestId('input-wfr-0').fill('');
  assert((await page.getByTestId('result-wfr-pct').innerText()).trim() === '—', 'wfr empty floor shows — (no fake fallback 28)');
  assert(!(await getToolOwnText(page)).includes('NaN'), 'wfr empty input no NaN');
  console.log('[PASS] window-floor-ratio-calculator');

  // ==================== BATCH 78 (Final 3 tools) ====================

  // 6. wire-gauge-awg-calculator
  await waitHydrated(page, '/toolbox/wire-gauge-awg-calculator');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NEC Table 310.16'), 'wire-gauge-awg must not cite unverified NEC Table 310.16');
  // Default: AWG 12 (n=12), Copper (rho=0.017241)
  const expD12 = 0.127 * Math.pow(92, (36 - 12) / 39);
  const expA12 = (Math.PI * expD12 * expD12) / 4;
  const expOhmKm12 = (0.017241 / expA12) * 1000;
  const expOhm1000ft12 = expOhmKm12 * 0.3048;
  approx(parseFloat(await page.getByTestId('result-diameter-mm').innerText()), expD12, 'awg 12 diameter mm');
  approx(parseFloat(await page.getByTestId('result-area-mm2').innerText()), expA12, 'awg 12 area mm2');
  approx(parseFloat(await page.getByTestId('result-ohm-km').innerText()), expOhmKm12, 'awg 12 ohm/km');
  approx(parseFloat(await page.getByTestId('result-ohm-1000ft').innerText()), expOhm1000ft12, 'awg 12 ohm/1000ft');
  await page.getByTestId('btn-mat-aluminum').click();
  approx(parseFloat(await page.getByTestId('result-ohm-km').innerText()), (0.028264 / expA12) * 1000, 'awg 12 aluminum ohm/km');
  console.log('[PASS] wire-gauge-awg-calculator');

  // 7. wood-beam-calculator
  await waitHydrated(page, '/toolbox/wood-beam-calculator');
  // Default: b=50mm, d=200mm, Fb=10MPa, E=11GPa, w=3kN/m
  const b = 0.05, d = 0.2, Fb = 10e6, E = 11e9, w = 3000;
  const S = (b * d * d) / 6;
  const I = (b * d * d * d) / 12;
  const M = Fb * S;
  const Lstr = Math.sqrt((8 * M) / w);
  const deflMm = ((5 * w * Math.pow(Lstr, 4)) / (384 * E * I)) * 1000;
  const L360 = Math.cbrt((384 * E * I) / (5 * 360 * w));
  approx(parseFloat(await page.getByTestId('result-moment').innerText()), M, 'wood-beam default M');
  approx(parseFloat(await page.getByTestId('result-max-span').innerText()), Lstr, 'wood-beam default L_strength');
  approx(parseFloat(await page.getByTestId('result-deflection').innerText()), deflMm, 'wood-beam default deflection');
  approx(parseFloat(await page.getByTestId('result-span-l360').innerText()), L360, 'wood-beam default L/360 span');
  await page.getByTestId('input-wb-4').fill('0');
  assert(!(await getToolOwnText(page)).includes('NaN'), 'wood-beam w=0 no NaN');
  console.log('[PASS] wood-beam-calculator');

  // 8. worm-gear-calculator
  await waitHydrated(page, '/toolbox/worm-gear-calculator');
  // Default: z1=2, z2=40, n1=1500, T1=10, gamma=10 deg, mu=0.05, alpha_n=20 deg
  const tanG = Math.tan((10 * Math.PI) / 180);
  const cosA = Math.cos((20 * Math.PI) / 180);
  const expEta = (tanG * (cosA - 0.05 * tanG)) / (cosA * tanG + 0.05);
  approx(parseFloat(await page.getByTestId('result-ratio').innerText()), 20.0, 'worm-gear ratio');
  approx(parseFloat(await page.getByTestId('result-output-rpm').innerText()), 75.0, 'worm-gear output rpm');
  approx(parseFloat(await page.getByTestId('result-efficiency').innerText()), expEta * 100, 'worm-gear exact mesh efficiency %');
  approx(parseFloat(await page.getByTestId('result-output-torque').innerText()), 10 * 20 * expEta, 'worm-gear output torque');
  // Self-locking branch: gamma=2.5 deg (tan 2.5 = 0.04366 <= 0.05 / cos20 = 0.05321)
  await page.getByTestId('input-wg-4').fill('2.5');
  assert(/self-locking/i.test(await page.getByTestId('badge-self-lock').innerText()), 'worm-gear self-locking badge at gamma=2.5 deg');
  await page.getByTestId('input-wg-0').fill('0');
  assert(!(await getToolOwnText(page)).includes('NaN'), 'worm-gear z1=0 no NaN');
  console.log('[PASS] worm-gear-calculator');

  assert.strictEqual(errors.length, 0, `Runtime errors: ${errors.join('; ')}`);
  await browser.close();
})().catch((err) => {
  console.error('[FAIL]', err);
  process.exit(1);
});
