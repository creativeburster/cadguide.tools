/* eslint-disable @typescript-eslint/no-require-imports */
const { chromium } = require('playwright');
const assert = require('assert');

const BASE_URL = 'http://localhost:3000';
const TOL = 0.001;

function assertClose(actual, expected, label) {
  const diff = Math.abs(actual - expected);
  const rel = expected === 0 ? diff : diff / Math.abs(expected);
  assert(rel <= TOL || diff <= 1e-4, `${label}: expected ${expected}, got ${actual}`);
}

async function getToolOwnText(page) {
  return page.evaluate(() => {
    const main = document.querySelector('main');
    if (!main) return '';
    const clone = main.cloneNode(true);
    clone.querySelectorAll('div, section').forEach((el) => {
      const h3 = el.querySelector(':scope > div > div > h3, :scope > div > h3');
      if (h3 && h3.textContent && (h3.textContent.includes('Next Steps') || h3.textContent.includes('Related') || h3.textContent.includes('Companion'))) {
        el.remove();
      }
      if (el.textContent && el.textContent.includes('Explore Full CAD Toolbox') && el.querySelectorAll('a[href^="/toolbox/"]').length >= 2 && el.children.length <= 4) {
        el.remove();
      }
    });
    return clone.textContent || '';
  });
}

async function waitHydrated(page, route) {
  await page.goto(`${BASE_URL}${route}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => {
    const inp = document.querySelector('input, select, button');
    if (!inp) return false;
    return Object.keys(inp).some((k) => k.startsWith('__reactProps$'));
  }, { timeout: 30000 });
}

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ acceptDownloads: true });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));

  try {
    // 1. stress-strain-calculator
    await waitHydrated(page, '/toolbox/stress-strain-calculator');
    assertClose(parseFloat(await page.getByTestId('ss-stress').textContent()), 100.0, 'Stress default');
    assertClose(parseFloat(await page.getByTestId('ss-strain').textContent()), 0.0005, 'Strain default');
    assertClose(parseFloat(await page.getByTestId('ss-modulus').textContent()), 200.0, 'Modulus default');
    assertClose(parseFloat(await page.getByTestId('ss-stiffness').textContent()), 100000, 'Stiffness default');

    await page.getByTestId('ss-force').fill('80000');
    await page.getByTestId('ss-area').fill('400');
    await page.getByTestId('ss-length').fill('500');
    await page.getByTestId('ss-elong').fill('0.5');
    assertClose(parseFloat(await page.getByTestId('ss-stress').textContent()), 200.0, 'Stress modified');
    assertClose(parseFloat(await page.getByTestId('ss-strain').textContent()), 0.001, 'Strain modified');
    assertClose(parseFloat(await page.getByTestId('ss-modulus').textContent()), 200.0, 'Modulus modified');

    await page.getByTestId('ss-force').fill('');
    assert((await page.getByTestId('ss-stress').textContent()).trim() === '—', 'Stress empty no NaN');
    await page.getByTestId('ss-reset-btn').click();
    assertClose(parseFloat(await page.getByTestId('ss-stress').textContent()), 100.0, 'Stress reset');
    console.log('[PASS] stress-strain-calculator');

    // 2. sump-pump-sizing-calculator
    await waitHydrated(page, '/toolbox/sump-pump-sizing-calculator');
    const sumpOwn = await getToolOwnText(page);
    assert(!sumpOwn.includes('ASPE'), 'No unverified ASPE on sump pump');
    assertClose(parseFloat(await page.getByTestId('sump-qin').textContent()), 100.0, 'Sump default Qin');
    assertClose(parseFloat(await page.getByTestId('sump-qdesign').textContent()), 150.0, 'Sump default Qdesign');
    assertClose(parseFloat(await page.getByTestId('sump-tdh').textContent()), 7.5, 'Sump default TDH');
    assertClose(parseFloat(await page.getByTestId('sump-hyd-kw').textContent()), 0.1839, 'Sump default Phyd');
    assertClose(parseFloat(await page.getByTestId('sump-shaft-kw').textContent()), 0.283, 'Sump default Pshaft');

    // Verify Drainage Area actually changes output (fixing dead input bug)
    await page.getByTestId('sump-area').fill('400');
    assertClose(parseFloat(await page.getByTestId('sump-qin').textContent()), 200.0, 'Sump doubled area Qin');
    assertClose(parseFloat(await page.getByTestId('sump-shaft-kw').textContent()), 0.566, 'Sump doubled area Pshaft');

    await page.getByTestId('sump-area').fill('');
    assert((await page.getByTestId('sump-shaft-kw').textContent()).trim() === '—', 'Sump empty no NaN');
    await page.getByTestId('sump-reset-btn').click();
    assertClose(parseFloat(await page.getByTestId('sump-shaft-kw').textContent()), 0.283, 'Sump reset');
    console.log('[PASS] sump-pump-sizing-calculator');

    // 3. superelevation-calculator
    await waitHydrated(page, '/toolbox/superelevation-calculator');
    const supOwn = await getToolOwnText(page);
    assert(!supOwn.includes('AASHTO'), 'No unverified AASHTO on superelevation');
    assertClose(parseFloat(await page.getByTestId('sup-epf').textContent()), 0.2014, 'Super default e+f');
    assertClose(parseFloat(await page.getByTestId('sup-rate').textContent()), 8.14, 'Super default e');
    assertClose(parseFloat(await page.getByTestId('sup-dh').textContent()), 0.293, 'Super default dH');
    assertClose(parseFloat(await page.getByTestId('sup-lr').textContent()), 58.63, 'Super default Lr');

    await page.getByTestId('sup-speed').fill('100');
    await page.getByTestId('sup-radius').fill('400');
    await page.getByTestId('sup-friction').fill('0.10');
    await page.getByTestId('sup-width').fill('3.5');
    await page.getByTestId('sup-slope').fill('0.5');
    // (100/3.6)^2 / (9.80665*400) = 0.196715; e = 9.6715%; dH = 0.3385; Lr = 67.70
    assertClose(parseFloat(await page.getByTestId('sup-rate').textContent()), 9.67, 'Super modified e');
    assertClose(parseFloat(await page.getByTestId('sup-lr').textContent()), 67.70, 'Super modified Lr');

    await page.getByTestId('sup-speed').fill('');
    assert((await page.getByTestId('sup-rate').textContent()).trim() === '—', 'Super empty no NaN');
    console.log('[PASS] superelevation-calculator');

    // 4. surface-finish-ra-calculator
    await waitHydrated(page, '/toolbox/surface-finish-ra-calculator');
    assertClose(parseFloat(await page.getByTestId('sf-rt').textContent()), 6.25, 'Finish default Rt');
    assertClose(parseFloat(await page.getByTestId('sf-ra').textContent()), 1.5625, 'Finish default Ra');
    assertClose(parseFloat(await page.getByTestId('sf-hexact').textContent()), 6.2746, 'Finish default h_exact');

    await page.getByTestId('sf-feed').fill('0.1');
    await page.getByTestId('sf-radius').fill('0.4');
    // Rt = (0.01 / 3.2) * 1000 = 3.125; Ra = 0.78125
    assertClose(parseFloat(await page.getByTestId('sf-rt').textContent()), 3.125, 'Finish modified Rt');
    assertClose(parseFloat(await page.getByTestId('sf-ra').textContent()), 0.7813, 'Finish modified Ra');

    await page.getByTestId('sf-feed').fill('1.6'); // >= 2*0.4 invalid arc intersection
    assert((await page.getByTestId('sf-ra').textContent()).trim() === '—', 'Finish invalid arc no NaN');
    await page.getByTestId('sf-reset-btn').click();
    assertClose(parseFloat(await page.getByTestId('sf-rt').textContent()), 6.25, 'Finish reset');
    console.log('[PASS] surface-finish-ra-calculator');

    // 5. surface-hardness-converter
    await waitHydrated(page, '/toolbox/surface-hardness-converter');
    const shOwn = await getToolOwnText(page);
    assert(!shOwn.includes('Knoop'), 'No unimplemented Knoop mentioned');
    // Default 40.5 HRC exact table row -> HB 375, HV 396, HRB 112, Rm 1265
    assertClose(parseFloat(await page.getByTestId('sh-hb').textContent()), 375.0, 'Hardness default HB');
    assertClose(parseFloat(await page.getByTestId('sh-hv').textContent()), 396.0, 'Hardness default HV');
    assertClose(parseFloat(await page.getByTestId('sh-hrb').textContent()), 112.0, 'Hardness default HRB');
    assertClose(parseFloat(await page.getByTestId('sh-rm').textContent()), 1265.0, 'Hardness default Rm');

    // Exact row 32.0 HRC -> HB 302, HV 319, Rm 1020
    await page.getByTestId('sh-value').fill('32.0');
    assertClose(parseFloat(await page.getByTestId('sh-hb').textContent()), 302.0, 'Hardness 32 HRC HB');
    assertClose(parseFloat(await page.getByTestId('sh-rm').textContent()), 1020.0, 'Hardness 32 HRC Rm');

    // Interpolation test: select HB = 300 between 293 (HV 309, HRC 31.0, Rm 990) and 302 (HV 319, HRC 32.0, Rm 1020)
    await page.getByTestId('sh-scale').selectOption('hb');
    await page.getByTestId('sh-value').fill('300');
    assertClose(parseFloat(await page.getByTestId('sh-hv').textContent()), 316.8, 'Hardness HB=300 interp HV');
    assertClose(parseFloat(await page.getByTestId('sh-hrc').textContent()), 31.8, 'Hardness HB=300 interp HRC');
    assertClose(parseFloat(await page.getByTestId('sh-rm').textContent()), 1013.3, 'Hardness HB=300 interp Rm');

    // Out-of-range check
    await page.getByTestId('sh-value').fill('999');
    assert((await page.getByTestId('sh-hb').textContent()).trim() === '—', 'Hardness out-of-range blocked');
    await page.getByTestId('sh-reset-btn').click();
    const [shDl] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('sh-export-csv-btn').click(),
    ]);
    const shStream = await shDl.createReadStream();
    const shChunks = [];
    for await (const c of shStream) shChunks.push(c);
    const shCsv = Buffer.concat(shChunks).toString('utf8');
    assert(shCsv.includes('1265.0') && /^[\x09\x0A\x0D\x20-\x7E]+$/.test(shCsv), 'Hardness CSV ASCII');
    console.log('[PASS] surface-hardness-converter');

    assert.strictEqual(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
  } finally {
    await browser.close();
  }
})();
