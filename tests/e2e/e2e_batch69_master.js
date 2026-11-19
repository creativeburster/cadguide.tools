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
    // 1. surface-roughness-converter
    await waitHydrated(page, '/toolbox/surface-roughness-converter');
    const srOwn = await getToolOwnText(page);
    assert(!srOwn.includes('ISO 1302') && !srOwn.includes('ISO 4287') && !srOwn.includes('DIN 4768'), 'No unverified standards on roughness converter');
    assertClose(parseFloat(await page.getByTestId('sr-ra').textContent()), 1.6, 'Roughness default Ra');
    assertClose(parseFloat(await page.getByTestId('sr-rz').textContent()), 6.4, 'Roughness default Rz');
    assertClose(parseFloat(await page.getByTestId('sr-rt').textContent()), 8.0, 'Roughness default Rt');

    await page.getByTestId('sr-value').fill('3.2');
    await page.getByTestId('sr-rzra').fill('5.0');
    await page.getByTestId('sr-rtrz').fill('1.2');
    assertClose(parseFloat(await page.getByTestId('sr-rz').textContent()), 16.0, 'Roughness modified Rz');
    assertClose(parseFloat(await page.getByTestId('sr-rt').textContent()), 19.2, 'Roughness modified Rt');

    await page.getByTestId('sr-value').fill('');
    assert((await page.getByTestId('sr-ra').textContent()).trim() === '—', 'Roughness empty no NaN');
    await page.getByTestId('sr-reset-btn').click();
    const [srDl] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('sr-export-csv-btn').click(),
    ]);
    const srStream = await srDl.createReadStream();
    const srChunks = [];
    for await (const c of srStream) srChunks.push(c);
    const srCsv = Buffer.concat(srChunks).toString('utf8');
    assert(srCsv.includes('N7') && /^[\x09\x0A\x0D\x20-\x7E]+$/.test(srCsv), 'Roughness CSV ASCII check');
    console.log('[PASS] surface-roughness-converter');

    // 2. surface-roughness-reference (including clipboard reject check)
    await waitHydrated(page, '/toolbox/surface-roughness-reference');
    const refOwn = await getToolOwnText(page);
    assert(!refOwn.includes('ISO 1302') && !refOwn.includes('ISO 4287') && !refOwn.includes('20-50x'), 'No unverified standards or claims on roughness ref');
    assert((await page.getByTestId('srref-row-N7').textContent()).includes('69.3'), 'Reference table N7 RMS 69.3 present');

    // Mock clipboard rejection -> must NOT display 'Copied'
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: () => Promise.reject(new Error('Clipboard denied')) },
      });
    });
    await page.getByTestId('srref-copy-N7').click();
    await page.waitForTimeout(150);
    const btnTextOnReject = await page.getByTestId('srref-copy-N7').textContent();
    assert(!btnTextOnReject.includes('Copied'), `Clipboard reject should not show Copied, got ${btnTextOnReject}`);

    // Mock clipboard success -> shows 'Copied'
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: () => Promise.resolve() },
      });
    });
    await page.getByTestId('srref-copy-N7').click();
    await page.waitForFunction(() => document.querySelector('[data-testid="srref-copy-N7"]')?.textContent?.includes('Copied'));
    await page.getByTestId('srref-search').fill('N12');
    assert((await page.getByTestId('srref-row-N12').textContent()).includes('2000'), 'Search filter N12');
    console.log('[PASS] surface-roughness-reference');

    // 3. survey-stakeout-calculator
    await waitHydrated(page, '/toolbox/survey-stakeout-calculator');
    assertClose(parseFloat(await page.getByTestId('sv-e').textContent()), 570.7107, 'Survey default E');
    assertClose(parseFloat(await page.getByTestId('sv-n').textContent()), 1070.7107, 'Survey default N');
    assertClose(parseFloat(await page.getByTestId('sv-z').textContent()), 100.0, 'Survey default Z');

    // Modify Z0=150, VA=30 -> HD = 86.6025, dZ = 50 -> Z = 200
    await page.getByTestId('sv-z0').fill('150');
    await page.getByTestId('sv-va').fill('30');
    assertClose(parseFloat(await page.getByTestId('sv-hd').textContent()), 86.6025, 'Survey modified HD');
    assertClose(parseFloat(await page.getByTestId('sv-z').textContent()), 200.0, 'Survey modified Z');

    await page.getByTestId('sv-z0').fill('');
    assert((await page.getByTestId('sv-z').textContent()).trim() === '—', 'Survey empty no NaN');
    console.log('[PASS] survey-stakeout-calculator');

    // 4. tap-drill-size-calculator
    await waitHydrated(page, '/toolbox/tap-drill-size-calculator');
    const tdOwn = await getToolOwnText(page);
    assert(!tdOwn.includes('1/percentage'), 'Incorrect UI formula removed from tap drill');
    assertClose(parseFloat(await page.getByTestId('td-drill').textContent()), 8.5386, 'TapDrill default d');
    assertClose(parseFloat(await page.getByTestId('td-dp').textContent()), 9.0257, 'TapDrill default Dp');
    assertClose(parseFloat(await page.getByTestId('td-dmin').textContent()), 8.3762, 'TapDrill default Dmin');

    await page.getByTestId('td-major').fill('12');
    await page.getByTestId('td-pitch').fill('1.75');
    await page.getByTestId('td-pct').fill('65');
    // 12 - (65/76.980036)*1.75 = 10.52234
    assertClose(parseFloat(await page.getByTestId('td-drill').textContent()), 10.5223, 'TapDrill modified d');
    await page.getByTestId('td-major').fill('');
    assert((await page.getByTestId('td-drill').textContent()).trim() === '—', 'TapDrill empty no NaN');
    console.log('[PASS] tap-drill-size-calculator');

    // 5. temperature-unit-converter
    await waitHydrated(page, '/toolbox/temperature-unit-converter');
    assertClose(parseFloat(await page.getByTestId('temp-primary').textContent()), 212.0, 'Temp default 100C -> F');
    assertClose(parseFloat(await page.getByTestId('temp-out-K').textContent()), 373.15, 'Temp default K');
    assertClose(parseFloat(await page.getByTestId('temp-out-R').textContent()), 671.67, 'Temp default R');

    await page.getByTestId('temp-swap-btn').click();
    await page.getByTestId('temp-val').fill('32');
    assertClose(parseFloat(await page.getByTestId('temp-primary').textContent()), 0.0, 'Temp swapped 32F -> C');

    await page.getByTestId('temp-val').fill('-500');
    assert((await page.getByTestId('temp-primary').textContent()).trim() === '—', 'Temp below absolute zero blocked');
    console.log('[PASS] temperature-unit-converter');

    assert.strictEqual(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
  } finally {
    await browser.close();
  }
})();
