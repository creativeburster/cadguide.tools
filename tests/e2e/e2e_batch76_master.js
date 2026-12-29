/* eslint-disable @typescript-eslint/no-require-imports */
const { chromium } = require('playwright');
const assert = require('assert');
const fs = require('fs');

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
    if (main) {
      const el = main.querySelector('input, select, button');
      if (el && Object.keys(el).some((k) => k.startsWith('__reactProps$'))) return true;
    }
    const hyd = document.querySelector('[data-hydrated="true"]');
    return !!hyd;
  }, { timeout: 25000 });
}

async function getToolOwnText(page) {
  return page.evaluate(() => {
    const root = document.querySelector('main') || document.body;
    const clone = root.cloneNode(true);
    clone.querySelectorAll('a[href="/toolbox"]').forEach((a) => {
      const card = a.closest('div.print\\:hidden') || a.closest('div.rounded-3xl');
      if (card) card.remove();
    });
    return clone.textContent || '';
  });
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ acceptDownloads: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

  // 1. water-pipe-sizing-calculator
  await waitHydrated(page, '/toolbox/water-pipe-sizing-calculator');
  let txt = await getToolOwnText(page);
  for (const banned of ['Crane Technical', 'ASME B31.3', 'HI 9.6.1', 'ISO 4413']) {
    assert(!txt.includes(banned), `water-pipe-sizing contains banned standard: ${banned}`);
  }
  const dMinDef = parseFloat(txt.match(/Minimum Inside Diameter \(D_min\)([\d.]+)\s*mm/)?.[1] || '0');
  const hfDef = parseFloat(txt.match(/Darcy Friction Head Loss \(h_f\)([\d.]+)\s*m/)?.[1] || '0');
  const expDmin = Math.sqrt((4 * 0.01) / (Math.PI * 1.5)) * 1000;
  const expHf = 0.02 * (50 / (expDmin / 1000)) * (1.5 * 1.5 / (2 * 9.80665));
  approx(dMinDef, expDmin, 'water-pipe-sizing default D_min');
  approx(hfDef, expHf, 'water-pipe-sizing default hf');
  await page.locator('input[type="text"]').nth(4).fill('100');
  txt = await getToolOwnText(page);
  const v100 = parseFloat(txt.match(/Actual Velocity \(v\)([\d.]+)\s*m\/s/)?.[1] || '0');
  approx(v100, 0.01 / (Math.PI * 0.01 / 4), 'water-pipe-sizing D_eval=100mm v');
  await page.locator('input[type="text"]').nth(1).fill('0');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('must be > 0'), 'water-pipe-sizing v=0 guard');
  console.log('[PASS] water-pipe-sizing-calculator');

  // 2. weir-flow-calculator
  await waitHydrated(page, '/toolbox/weir-flow-calculator');
  txt = await getToolOwnText(page);
  for (const banned of ['WEF Manual', 'Metcalf', 'ASCE/EWRI', 'International Plumbing Code']) {
    assert(!txt.includes(banned), `weir-flow contains banned standard: ${banned}`);
  }
  const qRect = parseFloat(txt.match(/Discharge Flow Rate \(Q\)([\d.]+)\s*L\/s/)?.[1] || '0');
  const expRect = (2 / 3) * 0.62 * 1.0 * Math.sqrt(2 * 9.80665) * Math.pow(0.25, 1.5) * 1000;
  approx(qRect, expRect, 'weir-flow rectangular default Q');
  await page.getByRole('button', { name: /V-Notch/i }).click();
  await page.locator('input[type="text"]').nth(3).fill('0.58');
  txt = await getToolOwnText(page);
  const qV = parseFloat(txt.match(/Discharge Flow Rate \(Q\)([\d.]+)\s*L\/s/)?.[1] || '0');
  const expV = (8 / 15) * 0.58 * Math.tan(Math.PI / 4) * Math.sqrt(2 * 9.80665) * Math.pow(0.25, 2.5) * 1000;
  approx(qV, expV, 'weir-flow V-notch Q');
  await page.locator('input[type="text"]').nth(1).fill('0');
  txt = await getToolOwnText(page);
  assert(!txt.includes('NaN') && txt.includes('must be > 0'), 'weir-flow H=0 guard');
  console.log('[PASS] weir-flow-calculator');

  // 3. web-cad-code-studio
  await waitHydrated(page, '/toolbox/web-cad-code-studio');
  await page.waitForFunction(() => {
    const el = document.querySelector('[data-testid="code-cad-vertex-count"]');
    return el && parseInt(el.textContent || '0', 10) > 0;
  }, { timeout: 25000 });
  txt = await getToolOwnText(page);
  for (const banned of ['ISO 21771', 'ASME B16.5']) {
    assert(!txt.includes(banned), `web-cad-code-studio contains banned standard: ${banned}`);
  }
  assert.strictEqual(await page.locator('input[type="number"], input[type="range"]').count(), 0, 'web-cad-code-studio must have 0 number/range inputs');
  const volInitial = parseFloat((await page.locator('[data-testid="code-cad-volume"]').textContent()) || '0');
  assert(volInitial > 10000, `web-cad-code-studio expected positive solid volume, got ${volInitial}`);
  await page.locator('#code-param-teeth').fill('30');
  await page.waitForTimeout(150);
  const volModified = parseFloat((await page.locator('[data-testid="code-cad-volume"]').textContent()) || '0');
  assert(volModified > volInitial, `web-cad-code-studio teeth 24->30 should increase volume (${volInitial} -> ${volModified})`);
  const [dlStepCode] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('[data-testid="code-export-step-btn"]').click(),
  ]);
  const stepPathCode = await dlStepCode.path();
  const stepTextCode = fs.readFileSync(stepPathCode, 'utf8');
  assert(stepTextCode.includes('ISO-10303-21;') && stepTextCode.includes('FILE_SCHEMA'), 'code-studio STEP header check');
  assert(!/[^\x00-\x7F]/.test(stepTextCode), 'code-studio STEP must be pure ASCII');
  console.log('[PASS] web-cad-code-studio');

  // 4. web-cad-parametric
  await waitHydrated(page, '/toolbox/web-cad-parametric');
  await page.waitForFunction(() => {
    const el = document.querySelector('[data-testid="parametric-volume-mm3"]');
    return el && el.textContent && !el.textContent.includes('—');
  }, { timeout: 25000 });
  txt = await getToolOwnText(page);
  for (const banned of ['AISI 304', 'AISI 1045', 'ISO 2768', 'Grade 5', 'C36000']) {
    assert(!txt.includes(banned), `web-cad-parametric contains banned standard: ${banned}`);
  }
  assert.strictEqual(await page.locator('input[type="number"], input[type="range"]').count(), 0, 'web-cad-parametric must have 0 number/range inputs');
  const pVol = parseFloat(((await page.locator('[data-testid="parametric-volume-mm3"]').textContent()) || '0').replace(/[^0-9.]/g, ''));
  const pArea = parseFloat(((await page.locator('[data-testid="parametric-area-mm2"]').textContent()) || '0').replace(/[^0-9.]/g, ''));
  const pMass = parseFloat(((await page.locator('[data-testid="parametric-mass-grams"]').textContent()) || '0').replace(/[^0-9.]/g, ''));
  approx(pVol, Math.PI * (1600 - 225) * 25, 'parametric default solid volume');
  approx(pArea, 2 * Math.PI * (1600 - 225) + 2 * Math.PI * (40 + 15) * 25, 'parametric default surface area');
  approx(pMass, (Math.PI * (1600 - 225) * 25 / 1000) * 2.7, 'parametric default mass');
  await page.locator('#param-extrude-height').fill('50');
  await page.waitForTimeout(150);
  const pVol50 = parseFloat(((await page.locator('[data-testid="parametric-volume-mm3"]').textContent()) || '0').replace(/[^0-9.]/g, ''));
  approx(pVol50, pVol * 2, 'parametric H 25->50 doubles volume');
  const [dlStepParam] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('[data-testid="export-step-btn"]').click(),
  ]);
  const stepTextParam = fs.readFileSync(await dlStepParam.path(), 'utf8');
  assert(stepTextParam.includes('ISO-10303-21;') && stepTextParam.includes('FILE_SCHEMA'), 'parametric STEP header check');
  assert(!/[^\x00-\x7F]/.test(stepTextParam), 'parametric STEP must be pure ASCII');
  console.log('[PASS] web-cad-parametric');

  // 5. web-cad-sheetmetal-nesting
  await waitHydrated(page, '/toolbox/web-cad-sheetmetal-nesting');
  await page.waitForFunction(() => {
    const el = document.querySelector('[data-testid="unfold-flat-mm"]');
    return el && el.textContent && el.textContent.includes('mm');
  }, { timeout: 25000 });
  txt = await getToolOwnText(page);
  for (const banned of ['DIN 6935', 'ISO 6983', 'ISO 2768', 'RS-274D']) {
    assert(!txt.includes(banned), `web-cad-sheetmetal-nesting contains banned standard: ${banned}`);
  }
  assert.strictEqual(await page.locator('input[type="number"], input[type="range"]').count(), 0, 'web-cad-sheetmetal-nesting must have 0 number/range inputs');
  const ba = parseFloat((await page.locator('[data-testid="unfold-ba-mm"]').textContent()) || '0');
  const ossb = parseFloat((await page.locator('[data-testid="unfold-ossb-mm"]').textContent()) || '0');
  const bd = parseFloat((await page.locator('[data-testid="unfold-bd-mm"]').textContent()) || '0');
  const lflat = parseFloat((await page.locator('[data-testid="unfold-flat-mm"]').textContent()) || '0');
  const expBa = (Math.PI / 2) * (2 + 0.44 * 2);
  const expOssb = 4.0;
  const expBd = 2 * expOssb - expBa;
  approx(ba, expBa, 'sheetmetal BA');
  approx(ossb, expOssb, 'sheetmetal OSSB');
  approx(bd, expBd, 'sheetmetal BD');
  approx(lflat, 60 + 40 - expBd, 'sheetmetal Lflat');
  await page.locator('#sm-leg1').fill('80');
  await page.waitForTimeout(150);
  const lflat80 = parseFloat((await page.locator('[data-testid="unfold-flat-mm"]').textContent()) || '0');
  approx(lflat80, 80 + 40 - expBd, 'sheetmetal Lflat with leg1=80');
  const gcodePreview = (await page.locator('[data-testid="gcode-preview-box"]').textContent()) || '';
  assert(gcodePreview.includes('G21') && gcodePreview.includes('G01'), 'sheetmetal G-code preview check');
  const [dlGcode] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('[data-testid="export-gcode-btn"]').click(),
  ]);
  const gcodeText = fs.readFileSync(await dlGcode.path(), 'utf8');
  assert(gcodeText.includes('G21') && gcodeText.includes('M05'), 'sheetmetal G-code download check');
  assert(!/[^\x00-\x7F]/.test(gcodeText), 'sheetmetal G-code must be pure ASCII');
  console.log('[PASS] web-cad-sheetmetal-nesting');

  assert.strictEqual(errors.length, 0, `Runtime errors: ${errors.join('; ')}`);
  await browser.close();
})().catch((err) => {
  console.error('[FAIL]', err);
  process.exit(1);
});
