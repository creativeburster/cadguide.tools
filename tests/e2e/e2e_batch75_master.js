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

  // 1. von-mises-stress-calculator
  await waitHydrated(page, '/toolbox/von-mises-stress-calculator');
  let txt = await getToolOwnText(page);
  for (const banned of ['BPVC', 'EN 13906', 'ASTM E8', 'ISO 6892', 'FKM']) {
    assert(!txt.includes(banned), `von-mises contains banned standard: ${banned}`);
  }
  const svmDef = parseFloat(txt.match(/Von Mises Equivalent Stress([\d.]+)\s*MPa/)?.[1] || '0');
  const sfDef = parseFloat(txt.match(/Safety Factor \(Sy \/ σ_vm\)([\d.]+)/)?.[1] || '0');
  approx(svmDef, Math.sqrt(0.5 * (2500 + 2500 + 10000)), 'von-mises default principal stress');
  approx(sfDef, 250 / Math.sqrt(7500), 'von-mises default SF');
  await page.getByRole('button', { name: /Plane Stress/i }).click();
  txt = await getToolOwnText(page);
  const svmPlane = parseFloat(txt.match(/Von Mises Equivalent Stress([\d.]+)\s*MPa/)?.[1] || '0');
  approx(svmPlane, Math.sqrt(10000 - 5000 + 2500 + 3 * 900), 'von-mises plane stress');
  await page.getByRole('button', { name: /Principal Stresses/i }).click();
  await page.locator('input[type="text"]').nth(1).fill('100');
  await page.locator('input[type="text"]').nth(2).fill('100');
  txt = await getToolOwnText(page);
  assert(!txt.includes('Infinity') && !txt.includes('NaN'), 'von-mises zero-stress must not output Infinity/NaN');
  console.log('[PASS] von-mises-stress-calculator');

  // 2. wall-finish-quantity-calculator
  await waitHydrated(page, '/toolbox/wall-finish-quantity-calculator');
  txt = await getToolOwnText(page);
  for (const banned of ['NIST', 'ISO 80000', 'BIPM']) {
    assert(!txt.includes(banned), `wall-finish contains banned standard: ${banned}`);
  }
  const netDef = parseFloat(txt.match(/Net Wall Area([\d.]+)\s*m²/)?.[1] || '0');
  const qtyDef = parseFloat(txt.match(/Material Area \(incl\. Waste\)([\d.]+)\s*m²/)?.[1] || '0');
  const paintDef = parseFloat(txt.match(/Paint Required \(2 coats\)([\d.]+)\s*L/)?.[1] || '0');
  approx(netDef, 25, 'wall-finish default net area');
  approx(qtyDef, 27.5, 'wall-finish default qty area');
  approx(paintDef, 5.5, 'wall-finish default paint 2 coats');
  await page.locator('input[type="text"]').nth(2).fill('28');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('exceed gross wall area'), 'wall-finish openings > gross guard');
  console.log('[PASS] wall-finish-quantity-calculator');

  // 3. wall-insulation-u-value-calculator
  await waitHydrated(page, '/toolbox/wall-insulation-u-value-calculator');
  txt = await getToolOwnText(page);
  for (const banned of ['ASHRAE', 'IECC', 'ISO 6946', 'SMACNA']) {
    assert(!txt.includes(banned), `wall-insulation contains banned standard: ${banned}`);
  }
  const rCavDef = 1 / (0.15 / 1.1 + 0.85 / 3.3);
  const rTotDef = 0.13 + 0.08 + rCavDef + 1.8 + 0.04;
  const uDef = 1 / rTotDef;
  const uGot = parseFloat(txt.match(/Overall Thermal Transmittance \(U-Value\)([\d.]+)\s*W\/m²·K/)?.[1] || '0');
  const rGot = parseFloat(txt.match(/Total Thermal Resistance \(R_total\)([\d.]+)\s*m²·K\/W/)?.[1] || '0');
  approx(uGot, uDef, 'wall-insulation default U-value');
  approx(rGot, rTotDef, 'wall-insulation default R_total');
  await page.locator('input[type="text"]').nth(4).fill('25');
  txt = await getToolOwnText(page);
  const rCav25 = 1 / (0.25 / 1.1 + 0.75 / 3.3);
  const rTot25 = 0.13 + 0.08 + rCav25 + 1.8 + 0.04;
  const uGot25 = parseFloat(txt.match(/Overall Thermal Transmittance \(U-Value\)([\d.]+)\s*W\/m²·K/)?.[1] || '0');
  approx(uGot25, 1 / rTot25, 'wall-insulation 25% framing U-value');
  await page.locator('input[type="text"]').nth(2).fill('0');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('must be > 0'), 'wall-insulation R=0 guard');
  console.log('[PASS] wall-insulation-u-value-calculator');

  // 4. water-flow-pipe-calculator
  await waitHydrated(page, '/toolbox/water-flow-pipe-calculator');
  txt = await getToolOwnText(page);
  for (const banned of ['Crane Technical', 'ASME B31.3', 'HI 9.6.1', 'ISO 4413']) {
    assert(!txt.includes(banned), `water-flow-pipe contains banned standard: ${banned}`);
  }
  const vPipe = parseFloat(txt.match(/Flow Velocity \(v\)([\d.]+)\s*m\/s/)?.[1] || '0');
  const fPipe = parseFloat(txt.match(/Darcy Friction Factor \(f\)([\d.]+)/)?.[1] || '0');
  const hTotPipe = parseFloat(txt.match(/Total Head Loss \(h_total\)([\d.]+)\s*m/)?.[1] || '0');
  const dPPipe = parseFloat(txt.match(/Total Pressure Drop \(ΔP\)([\d.]+)\s*kPa/)?.[1] || '0');
  approx(vPipe, 0.01 / (Math.PI * 0.01 / 4), 'water-flow-pipe default v');
  approx(fPipe, 0.019511, 'water-flow-pipe Colebrook-White f');
  approx(hTotPipe, 1.6954, 'water-flow-pipe default h_total');
  approx(dPPipe, 16.6260, 'water-flow-pipe default dP');
  await page.getByRole('button', { name: /Flow from Head/i }).click();
  txt = await getToolOwnText(page);
  const qFromH = parseFloat(txt.match(/Solved Flow Rate \(Q\)([\d.]+)\s*L\/s/)?.[1] || '0');
  assert(qFromH > 10 && qFromH < 30, `water-flow-pipe head->flow expected reasonable L/s, got ${qFromH}`);
  await page.locator('input[type="text"]').nth(1).fill('0');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('must be > 0'), 'water-flow-pipe D=0 guard');
  console.log('[PASS] water-flow-pipe-calculator');

  // 5. water-hammer-calculator
  await waitHydrated(page, '/toolbox/water-hammer-calculator');
  txt = await getToolOwnText(page);
  for (const banned of ['Crane Technical', 'ASME B31.3', 'HI 9.6.1', 'ISO 4413']) {
    assert(!txt.includes(banned), `water-hammer contains banned standard: ${banned}`);
  }
  const aDef = parseFloat(txt.match(/Acoustic Wave Speed \(a\)([\d.]+)\s*m\/s/)?.[1] || '0');
  const dpDef = parseFloat(txt.match(/Effective Surge Pressure \(ΔP\)([\d.]+)\s*kPa/)?.[1] || '0');
  const dhDef = parseFloat(txt.match(/Equivalent Surge Head \(ΔH\)([\d.]+)\s*m/)?.[1] || '0');
  const expA = Math.sqrt(2.15e9 / 1000) / Math.sqrt(1 + (2.15e9 * 0.2) / (200e9 * 0.008));
  approx(aDef, expA, 'water-hammer elastic wave speed a');
  approx(dpDef, 2 * expA, 'water-hammer direct Joukowsky dP');
  approx(dhDef, (2 * expA) / 9.80665, 'water-hammer surge head dH');
  await page.locator('input[type="text"]').nth(2).fill('2.0');
  txt = await getToolOwnText(page);
  const dpSlow = parseFloat(txt.match(/Effective Surge Pressure \(ΔP\)([\d.]+)\s*kPa/)?.[1] || '0');
  approx(dpSlow, 1000.0, 'water-hammer slow closure Michaud check (2*1000*500*2/2/1000=1000)');
  await page.locator('input[type="text"]').nth(4).fill('0');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('must be > 0'), 'water-hammer wall thickness=0 guard');
  console.log('[PASS] water-hammer-calculator');

  assert.strictEqual(errors.length, 0, `Runtime errors: ${errors.join('; ')}`);
  await browser.close();
})().catch((err) => {
  console.error('[FAIL]', err);
  process.exit(1);
});
