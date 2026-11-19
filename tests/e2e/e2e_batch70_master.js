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
    // 1. thermal-expansion-calculator
    await waitHydrated(page, '/toolbox/thermal-expansion-calculator');
    assertClose(parseFloat(await page.getByTestId('te-dl').textContent()), 0.6, 'TE default dL');
    assertClose(parseFloat(await page.getByTestId('te-strain').textContent()), 0.0006, 'TE default strain');
    assertClose(parseFloat(await page.getByTestId('te-vol').textContent()), 0.18, 'TE default vol %');
    assertClose(parseFloat(await page.getByTestId('te-sigma').textContent()), 120.0, 'TE default sigma');

    await page.getByTestId('te-preset-al').click();
    await page.getByTestId('te-len').fill('2000');
    await page.getByTestId('te-dt').fill('100');
    // Aluminum alpha=23, E=69: dL = 2000 * 23e-6 * 100 = 4.6 mm, sigma = 69000 * 2.3e-3 = 158.7 MPa
    assertClose(parseFloat(await page.getByTestId('te-dl').textContent()), 4.6, 'TE modified Aluminum dL');
    assertClose(parseFloat(await page.getByTestId('te-sigma').textContent()), 158.7, 'TE modified Aluminum sigma');

    await page.getByTestId('te-len').fill('');
    assert((await page.getByTestId('te-dl').textContent()).trim() === '—', 'TE empty no NaN');
    console.log('[PASS] thermal-expansion-calculator');

    // 2. thermal-expansion-pipe-calculator
    await waitHydrated(page, '/toolbox/thermal-expansion-pipe-calculator');
    assertClose(parseFloat(await page.getByTestId('tep-dl').textContent()), 28.8, 'TEP default dL');
    assertClose(parseFloat(await page.getByTestId('tep-area').textContent()), 2047.82, 'TEP default annular area');
    assertClose(parseFloat(await page.getByTestId('tep-sigma').textContent()), 192.0, 'TEP default sigma');
    assertClose(parseFloat(await page.getByTestId('tep-force').textContent()), 393.18, 'TEP default anchor force');

    // Test PVC preset -> alpha=60 (NOT aluminum 23!)
    await page.getByTestId('tep-preset-pvc').click();
    assertClose(parseFloat(await page.getByTestId('tep-alpha').inputValue()), 60, 'TEP PVC alpha 60');
    assertClose(parseFloat(await page.getByTestId('tep-dl').textContent()), 144.0, 'TEP PVC dL 144mm');

    await page.getByTestId('tep-wall').fill('60'); // invalid 2*t >= OD
    assert((await page.getByTestId('tep-force').textContent()).trim() === '—', 'TEP invalid wall thickness blocked');
    console.log('[PASS] thermal-expansion-pipe-calculator');

    // 3. thermal-stress-calculator
    await waitHydrated(page, '/toolbox/thermal-stress-calculator');
    assertClose(parseFloat(await page.getByTestId('ts-sigma').textContent()), 240.0, 'TS default sigma');
    assertClose(parseFloat(await page.getByTestId('ts-dl').textContent()), 12.0, 'TS default dL');
    assertClose(parseFloat(await page.getByTestId('ts-force').textContent()), 120.0, 'TS default F');

    await page.getByTestId('ts-dt').fill('50');
    await page.getByTestId('ts-area').fill('1000');
    assertClose(parseFloat(await page.getByTestId('ts-sigma').textContent()), 120.0, 'TS modified sigma');
    assertClose(parseFloat(await page.getByTestId('ts-force').textContent()), 120.0, 'TS modified force');

    await page.getByTestId('ts-e').fill('');
    assert((await page.getByTestId('ts-sigma').textContent()).trim() === '—', 'TS empty no NaN');
    console.log('[PASS] thermal-stress-calculator');

    // 4. thread-drill-size-calculator
    await waitHydrated(page, '/toolbox/thread-drill-size-calculator');
    const tdsOwn = await getToolOwnText(page);
    assert(
      !tdsOwn.includes('double the tap cutting torque') &&
      !tdsOwn.includes('less than 5%') &&
      !tdsOwn.includes('75% Thread Myth'),
      'No unverified torque claims on thread-drill-size-calculator'
    );
    assert.strictEqual((await page.getByTestId('tds-bit').textContent()).trim(), '8.5 mm');
    assert(
      (await page.getByTestId('tds-pilot-mm').textContent()).includes('8.5386 mm'),
      'ThreadDrill default 8.5386 mm'
    );
    assertClose(parseFloat(await page.getByTestId('tds-close').textContent()), 10.4, 'ThreadDrill default close');
    assertClose(parseFloat(await page.getByTestId('tds-med').textContent()), 10.8, 'ThreadDrill default med');

    await page.getByTestId('tds-eng-minus').click();
    await page.getByTestId('tds-eng-minus').click(); // 75 -> 65%
    assert.strictEqual(await page.getByTestId('tds-engagement').inputValue(), '65');
    // 10 - (65/76.980036)*1.5 = 8.7334 mm
    assertClose(parseFloat((await page.getByTestId('tds-pilot-mm').textContent()).match(/([\d.]+)\s*mm/)[1]), 8.7334, 'ThreadDrill 65% pilot');

    await page.getByTestId('tds-engagement').fill('');
    await page.getByTestId('tds-invalid-box').waitFor({ state: 'visible' });
    await page.getByTestId('tds-reset-btn').click();
    const [tdsDl] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('tds-export-csv-btn').click(),
    ]);
    const tdsStream = await tdsDl.createReadStream();
    const tdsChunks = [];
    for await (const c of tdsStream) tdsChunks.push(c);
    const tdsCsv = Buffer.concat(tdsChunks).toString('utf8');
    assert(tdsCsv.includes('8.5386') && /^[\x09\x0A\x0D\x20-\x7E]+$/.test(tdsCsv), 'ThreadDrill CSV ASCII check');
    console.log('[PASS] thread-drill-size-calculator');

    // 5. thread-lead-calculator
    await waitHydrated(page, '/toolbox/thread-lead-calculator');
    assertClose(parseFloat(await page.getByTestId('tl-lead').textContent()), 1.75, 'TL default lead');
    assertClose(parseFloat(await page.getByTestId('tl-dp').textContent()), 10.8633, 'TL default d2');
    assertClose(parseFloat(await page.getByTestId('tl-helix').textContent()), 2.9354, 'TL default helix');

    await page.getByTestId('tl-starts').fill('2');
    assertClose(parseFloat(await page.getByTestId('tl-lead').textContent()), 3.5, 'TL 2-start lead');
    assertClose(parseFloat(await page.getByTestId('tl-helix').textContent()), 5.8555, 'TL 2-start helix');

    await page.getByTestId('tl-pitch').fill('');
    assert((await page.getByTestId('tl-lead').textContent()).trim() === '—', 'TL empty no NaN');
    console.log('[PASS] thread-lead-calculator');

    assert.strictEqual(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
  } finally {
    await browser.close();
  }
})();
