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
    const inp = document.querySelector('input, button');
    if (!inp) return false;
    return Object.keys(inp).some((k) => k.startsWith('__reactProps$'));
  }, { timeout: 30000 });
}

function buildBinaryCubeStl(size = 10) {
  const tris = [
    // bottom z=0
    [0, 0, 0, size, size, 0, size, 0, 0],
    [0, 0, 0, 0, size, 0, size, size, 0],
    // top z=size
    [0, 0, size, size, 0, size, size, size, size],
    [0, 0, size, size, size, size, 0, size, size],
    // front y=0
    [0, 0, 0, size, 0, 0, size, 0, size],
    [0, 0, 0, size, 0, size, 0, 0, size],
    // right x=size
    [size, 0, 0, size, size, 0, size, size, size],
    [size, 0, 0, size, size, size, size, 0, size],
    // back y=size
    [size, size, 0, 0, size, 0, 0, size, size],
    [size, size, 0, 0, size, size, size, size, size],
    // left x=0
    [0, size, 0, 0, 0, 0, 0, 0, size],
    [0, size, 0, 0, 0, size, 0, size, size],
  ];
  const buf = Buffer.alloc(84 + tris.length * 50);
  buf.write('Binary Test Cube 10mm', 0, 'ascii');
  buf.writeUInt32LE(tris.length, 80);
  let off = 84;
  for (const t of tris) {
    buf.writeFloatLE(0, off);
    buf.writeFloatLE(0, off + 4);
    buf.writeFloatLE(0, off + 8);
    off += 12;
    for (let i = 0; i < 9; i++) {
      buf.writeFloatLE(t[i], off);
      off += 4;
    }
    buf.writeUInt16LE(0, off);
    off += 2;
  }
  return buf;
}

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ acceptDownloads: true });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));

  try {
    // 1. step-file-header-parser
    await waitHydrated(page, '/toolbox/step-file-header-parser');
    const stepText1 = await getToolOwnText(page);
    assert(!stepText1.includes('latest standard'), 'step-file-header-parser should not contain unverified latest standard');

    // Load sample
    await page.getByTestId('step-load-sample-btn').click();
    assert.strictEqual((await page.getByTestId('step-schema').textContent()).trim(), 'AUTOMOTIVE_DESIGN');
    assert.strictEqual((await page.getByTestId('step-field-author').textContent()).trim(), 'Alice Chen, Bob Miller');
    assert.strictEqual((await page.getByTestId('step-field-unit').textContent()).trim(), 'Millimeter (mm)');

    // Upload real STEP file
    const customStep = `ISO-10303-21;
HEADER;
FILE_DESCRIPTION(('Gearbox Housing Rev C'),'2;1');
FILE_NAME('gearbox.step','2026-11-19T12:00:00',('Jane Doe'),('Acme Corp'),'OCCT 7.8','CadTool','Approved');
FILE_SCHEMA(('AP242_MANAGED_MODEL_BASED_3D_ENGINEERING'));
ENDSEC;
DATA;
#1=(LENGTH_UNIT()NAMED_UNIT(*)SI_UNIT($,.METRE.));
#2=CARTESIAN_POINT('',(0.,0.,0.));
#3=DIRECTION('',(0.,0.,1.));
ENDSEC;
END-ISO-10303-21;`;
    await page.getByTestId('step-file-input').setInputFiles({
      name: 'gearbox.step',
      mimeType: 'text/plain',
      buffer: Buffer.from(customStep, 'utf-8'),
    });
    await page.getByTestId('step-field-author').waitFor({ state: 'visible' });
    assert.strictEqual((await page.getByTestId('step-field-author').textContent()).trim(), 'Jane Doe');
    assert.strictEqual((await page.getByTestId('step-field-organization').textContent()).trim(), 'Acme Corp');
    assert.strictEqual((await page.getByTestId('step-field-entities').textContent()).trim(), '3');
    assert.strictEqual((await page.getByTestId('step-field-unit').textContent()).trim(), 'Meter (m)');

    const [stepDl] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('step-export-csv-btn').click(),
    ]);
    const stepCsvStream = await stepDl.createReadStream();
    const stepCsvChunks = [];
    for await (const c of stepCsvStream) stepCsvChunks.push(c);
    const stepCsvText = Buffer.concat(stepCsvChunks).toString('utf8');
    assert(stepCsvText.includes('Jane Doe') && /^[\x09\x0A\x0D\x20-\x7E]+$/.test(stepCsvText), 'STEP CSV ASCII check');

    // 2. stl-mesh-checker
    await waitHydrated(page, '/toolbox/stl-mesh-checker');
    await page.getByTestId('stl-load-sample-btn').click();
    assert.strictEqual((await page.getByTestId('stl-stat-triangles').textContent()).trim(), '12');
    assertClose(parseFloat(await page.getByTestId('stl-volume').textContent()), 1000, 'STL Sample volume');
    assertClose(parseFloat(await page.getByTestId('stl-area').textContent()), 600, 'STL Sample area');
    assert((await page.getByTestId('stl-watertight').textContent()).includes('Mesh is Watertight'), 'STL Sample watertight');

    // Test ASCII with uppercase scientific notation 1.0E+01
    const sciAscii = `solid sci_cube
  facet normal 0 0 -1
    outer loop
      vertex 0 0 0
      vertex 1.0E+01 1.0E+01 0
      vertex 1.0E+01 0 0
    endloop
  endfacet
endsolid sci_cube`;
    await page.getByTestId('stl-file-input').setInputFiles({
      name: 'sci-tri.stl',
      mimeType: 'text/plain',
      buffer: Buffer.from(sciAscii, 'utf-8'),
    });
    assert.strictEqual((await page.getByTestId('stl-stat-triangles').textContent()).trim(), '1');
    assertClose(parseFloat(await page.getByTestId('stl-area').textContent()), 50, 'STL Sci ASCII area');
    assert((await page.getByTestId('stl-watertight').textContent()).includes('NOT Watertight'), 'Single triangle open');

    // Test real Binary STL upload (10x10x10 cube)
    await page.getByTestId('stl-file-input').setInputFiles({
      name: 'cube-bin.stl',
      mimeType: 'application/octet-stream',
      buffer: buildBinaryCubeStl(10),
    });
    assert.strictEqual((await page.getByTestId('stl-stat-format').textContent()).trim(), 'Binary');
    assert.strictEqual((await page.getByTestId('stl-stat-triangles').textContent()).trim(), '12');
    assertClose(parseFloat(await page.getByTestId('stl-volume').textContent()), 1000, 'STL Binary volume');
    assertClose(parseFloat(await page.getByTestId('stl-area').textContent()), 600, 'STL Binary area');
    assert((await page.getByTestId('stl-watertight').textContent()).includes('Mesh is Watertight'), 'STL Binary watertight');

    // 3. stopping-sight-distance-calculator
    await waitHydrated(page, '/toolbox/stopping-sight-distance-calculator');
    const ssdBody = await getToolOwnText(page);
    assert(!ssdBody.includes('AASHTO') && !ssdBody.includes('VDI 2230') && !ssdBody.includes('ISO 898-1'), 'No unverified standards on SSD');
    assertClose(parseFloat(await page.getByTestId('ssd-total').textContent()), 128.18, 'SSD default total');
    assertClose(parseFloat(await page.getByTestId('ssd-react').textContent()), 55.56, 'SSD default react');
    assertClose(parseFloat(await page.getByTestId('ssd-brake').textContent()), 72.62, 'SSD default brake');

    await page.getByTestId('ssd-speed').fill('100');
    await page.getByTestId('ssd-reaction').fill('2.0');
    await page.getByTestId('ssd-decel').fill('3.0');
    await page.getByTestId('ssd-grade').fill('5');
    assertClose(parseFloat(await page.getByTestId('ssd-total').textContent()), 166.09, 'SSD modified total');
    assertClose(parseFloat(await page.getByTestId('ssd-brake').textContent()), 110.53, 'SSD modified brake');

    await page.getByTestId('ssd-speed').fill('');
    const ssdEmptyText = await page.getByTestId('ssd-total').textContent();
    assert(!ssdEmptyText.includes('NaN') && ssdEmptyText.trim() === '—', 'SSD empty no NaN');
    await page.getByTestId('ssd-reset-btn').click();
    assertClose(parseFloat(await page.getByTestId('ssd-total').textContent()), 128.18, 'SSD reset');

    // 4. stormwater-detention-calculator
    await waitHydrated(page, '/toolbox/stormwater-detention-calculator');
    assertClose(parseFloat(await page.getByTestId('det-volume').textContent()), 375.0, 'Detention default volume');
    assertClose(parseFloat(await page.getByTestId('det-qpre').textContent()), 0.1042, 'Detention default Qpre');
    assertClose(parseFloat(await page.getByTestId('det-qpost').textContent()), 0.3125, 'Detention default Qpost');

    await page.getByTestId('det-area').fill('4');
    await page.getByTestId('det-cpre').fill('0.3');
    await page.getByTestId('det-cpost').fill('0.8');
    await page.getByTestId('det-intensity').fill('80');
    await page.getByTestId('det-duration').fill('45');
    await page.getByTestId('det-ks').fill('0.9');
    assertClose(parseFloat(await page.getByTestId('det-volume').textContent()), 1080.0, 'Detention modified volume');

    await page.getByTestId('det-cpost').fill('0.2');
    assert((await page.getByTestId('det-volume').textContent()).trim() === '—', 'Detention C_post < C_pre invalid');
    await page.getByTestId('det-reset-btn').click();
    assertClose(parseFloat(await page.getByTestId('det-volume').textContent()), 375.0, 'Detention reset');

    // 5. stormwater-runoff-calculator
    await waitHydrated(page, '/toolbox/stormwater-runoff-calculator');
    assertClose(parseFloat(await page.getByTestId('runoff-q').textContent()), 0.1806, 'Runoff default Q');
    assertClose(parseFloat(await page.getByTestId('runoff-vol').textContent()), 650.0, 'Runoff default V');
    await page.getByTestId('runoff-c').fill('0.8');
    await page.getByTestId('runoff-i').fill('75');
    await page.getByTestId('runoff-a').fill('3');
    await page.getByTestId('runoff-dur').fill('30');
    assertClose(parseFloat(await page.getByTestId('runoff-q').textContent()), 0.5, 'Runoff modified Q');
    assertClose(parseFloat(await page.getByTestId('runoff-vol').textContent()), 900.0, 'Runoff modified V');

    await page.getByTestId('runoff-c').fill('');
    assert((await page.getByTestId('runoff-q').textContent()).trim() === '—', 'Runoff empty no NaN');

    assert.strictEqual(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
    console.log('[PASS] step-file-header-parser');
    console.log('[PASS] stl-mesh-checker');
    console.log('[PASS] stopping-sight-distance-calculator');
    console.log('[PASS] stormwater-detention-calculator');
    console.log('[PASS] stormwater-runoff-calculator');
  } finally {
    await browser.close();
  }
})();
