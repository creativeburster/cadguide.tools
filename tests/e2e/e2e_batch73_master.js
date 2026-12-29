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

  // 1. turning-speeds-feeds-calculator
  await waitHydrated(page, '/toolbox/turning-speeds-feeds-calculator');
  let txt = await getToolOwnText(page);
  for (const banned of ['AISI', 'GG25', 'DIN 6935', 'ISO 2768', 'ISO 286', 'ASME Y14.5']) {
    assert(!txt.includes(banned), `turning contains banned text: ${banned}`);
  }
  const rpmDef = parseFloat(txt.match(/Spindle Speed([\d.]+)\s*RPM/)?.[1] || '0');
  const feedDef = parseFloat(txt.match(/Feed Rate([\d.]+)\s*mm\/min/)?.[1] || '0');
  const mrrDef = parseFloat(txt.match(/Material Removal Rate \(MRR\)([\d.]+)\s*cm³\/min/)?.[1] || '0');
  const timeDef = parseFloat(txt.match(/Cutting Time([\d.]+)\s*s/)?.[1] || '0');
  approx(rpmDef, (180 * 1000) / (Math.PI * 50), 'turning default RPM');
  approx(feedDef, ((180 * 1000) / (Math.PI * 50)) * 0.15, 'turning default feed');
  approx(mrrDef, 180 * 2 * 0.15, 'turning default MRR');
  approx(timeDef, (100 / (((180 * 1000) / (Math.PI * 50)) * 0.15)) * 60, 'turning default time');
  await page.locator('input[type="text"]').nth(0).fill('240');
  txt = await getToolOwnText(page);
  const rpm240 = parseFloat(txt.match(/Spindle Speed([\d.]+)\s*RPM/)?.[1] || '0');
  approx(rpm240, (240 * 1000) / (Math.PI * 50), 'turning Vc=240 RPM');
  await page.locator('input[type="text"]').nth(2).fill('0');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('must be > 0'), 'turning D=0 guard');
  console.log('[PASS] turning-speeds-feeds-calculator');

  // 2. v-belt-length-calculator
  await waitHydrated(page, '/toolbox/v-belt-length-calculator');
  txt = await getToolOwnText(page);
  for (const banned of ['ISO 6336', 'AGMA', 'ISO 4183', 'RMA IP-20', 'ISO 606', 'ASME B29.1', 'ISO 3408']) {
    assert(!txt.includes(banned), `v-belt contains banned standard: ${banned}`);
  }
  const lenDef = parseFloat(txt.match(/Belt Pitch Length([\d.]+)\s*mm/)?.[1] || '0');
  const wrapDef = parseFloat(txt.match(/Small Pulley Wrap Angle([\d.]+)\s*deg/)?.[1] || '0');
  approx(lenDef, 2 * 500 + (Math.PI * 300) / 2 + Math.pow(100, 2) / (4 * 500), 'v-belt default length');
  approx(wrapDef, 180 - (2 * Math.asin(100 / 1000) * 180) / Math.PI, 'v-belt default wrap');
  await page.locator('input[type="text"]').nth(0).fill('40');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('geometrically overlap'), 'v-belt asin domain guard');
  console.log('[PASS] v-belt-length-calculator');

  // 3. valve-cv-calculator
  await waitHydrated(page, '/toolbox/valve-cv-calculator');
  txt = await getToolOwnText(page);
  for (const banned of ['ISA-75', 'ISA 75', 'Crane Technical', 'ASME B31.3', 'HI 9.6.1', 'ISO 4413']) {
    assert(!txt.includes(banned), `valve-cv contains banned standard: ${banned}`);
  }
  const cvDef = parseFloat(txt.match(/Required Flow Coefficient \(Cv\)([\d.]+)/)?.[1] || '0');
  const kvDef = parseFloat(txt.match(/Metric Flow Factor \(Kv\)([\d.]+)/)?.[1] || '0');
  const PSI_PER_BAR = 14.503773773020923;
  const GPM_PER_M3H = 1000 / 3.785411784 / 60;
  const expectedCv = 100 * Math.sqrt(1 / (2 * PSI_PER_BAR));
  const expectedKv = expectedCv / (GPM_PER_M3H / Math.sqrt(PSI_PER_BAR));
  approx(cvDef, expectedCv, 'valve-cv default Cv (100 GPM, dP=2 bar)');
  approx(kvDef, expectedKv, 'valve-cv default Kv');
  await page.locator('select[aria-label="Pressure unit"]').selectOption('psi');
  await page.locator('input[type="text"]').nth(2).fill('60');
  await page.locator('input[type="text"]').nth(3).fill('44');
  txt = await getToolOwnText(page);
  const cvPsi = parseFloat(txt.match(/Required Flow Coefficient \(Cv\)([\d.]+)/)?.[1] || '0');
  approx(cvPsi, 25, 'valve-cv psi mode Cv (100 GPM, dP=16 psi)');
  await page.locator('input[type="text"]').nth(3).fill('60');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('strictly greater than outlet pressure P₂'), 'valve-cv P1<=P2 guard');
  console.log('[PASS] valve-cv-calculator');

  // 4. venturi-flow-calculator
  await waitHydrated(page, '/toolbox/venturi-flow-calculator');
  txt = await getToolOwnText(page);
  for (const banned of ['Crane Technical', 'ASME B31.3', 'HI 9.6.1', 'ISO 4413', 'ISO 4414']) {
    assert(!txt.includes(banned), `venturi contains banned standard: ${banned}`);
  }
  const qDef = parseFloat(txt.match(/Volumetric Flow Rate \(Q\)([\d.]+)\s*L\/s/)?.[1] || '0');
  const v2Def = parseFloat(txt.match(/Throat Velocity \(v₂\)([\d.]+)\s*m\/s/)?.[1] || '0');
  const A2 = (Math.PI * 0.05 * 0.05) / 4;
  const expQ = 0.98 * A2 * Math.sqrt((2 * 20000) / (1000 * (1 - Math.pow(0.5, 4))));
  approx(qDef, expQ * 1000, 'venturi default Q');
  approx(v2Def, expQ / A2, 'venturi default v2');
  await page.locator('input[type="text"]').nth(1).fill('100');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('Throat diameter D₂ must be strictly smaller than D₁'), 'venturi D2>=D1 guard');
  console.log('[PASS] venturi-flow-calculator');

  // 5. vertical-curve-calculator
  await waitHydrated(page, '/toolbox/vertical-curve-calculator');
  txt = await getToolOwnText(page);
  for (const banned of ['AASHTO', 'Eurocode', 'FHWA', 'ASTM D']) {
    assert(!txt.includes(banned), `vertical-curve contains banned standard: ${banned}`);
  }
  const lDef = parseFloat(txt.match(/Parabolic Curve Length \(L = K·A\)([\d.]+)\s*m/)?.[1] || '0');
  const eDef = parseFloat(txt.match(/Midpoint Vertical Offset \(E\)([\d.]+)\s*m/)?.[1] || '0');
  const xTurnDef = parseFloat(txt.match(/Turning Point Distance \(x_turn\)([\d.]+)\s*m/)?.[1] || '0');
  approx(lDef, 130, 'vertical-curve default L');
  approx(eDef, (5 * 130) / 800, 'vertical-curve default E');
  approx(xTurnDef, (3 / 5) * 130, 'vertical-curve default x_turn');
  await page.locator('input[type="text"]').nth(2).fill('35');
  txt = await getToolOwnText(page);
  const l35 = parseFloat(txt.match(/Parabolic Curve Length \(L = K·A\)([\d.]+)\s*m/)?.[1] || '0');
  approx(l35, 175, 'vertical-curve K=35 L');
  await page.locator('input[type="text"]').nth(2).fill('0');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('Rate of curvature K must be > 0'), 'vertical-curve K=0 guard');
  console.log('[PASS] vertical-curve-calculator');

  assert.strictEqual(errors.length, 0, `Runtime errors: ${errors.join('; ')}`);
  await browser.close();
})().catch((err) => {
  console.error('[FAIL]', err);
  process.exit(1);
});
